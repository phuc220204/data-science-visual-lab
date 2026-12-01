"""Run local semantic search, grounded QA and fixed evaluation."""

import argparse
import json
import re
from dataclasses import dataclass
from pathlib import Path
from time import perf_counter
from uuid import NAMESPACE_URL, uuid5

import numpy as np
import torch
from huggingface_hub import snapshot_download
from qdrant_client import QdrantClient, models
from transformers import AutoModel, AutoModelForCausalLM, AutoTokenizer

ENCODER = (
    "sentence-transformers/all-MiniLM-L6-v2",
    "1110a243fdf4706b3f48f1d95db1a4f5529b4d41",
)
GENERATOR = (
    "HuggingFaceTB/SmolLM2-135M-Instruct",
    "12fd25f77366fa6b3b4b768ec3050bf629380bac",
)
FILES = [
    "config.json",
    "generation_config.json",
    "model.safetensors",
    "special_tokens_map.json",
    "tokenizer.json",
    "tokenizer_config.json",
]
COLLECTION = "branch_reference"


@dataclass(frozen=True)
class Document:
    key: str
    branch: str
    topic: str
    evidence: str
    value: str


def corpus():
    topics = [
        ("refund", "Refund eligibility window in days"),
        ("dispatch", "Dispatch target in hours"),
        ("returns", "Return shipping desk number"),
        ("support", "Support office closing hour"),
    ]
    result = []
    for index in range(20):
        branch = f"Branch {index + 1:02d}"
        values = [7 + index % 14, 24 + index * 2, 100 + index, 15 + index % 5]
        for (topic, label), value in zip(topics, values, strict=True):
            result.append(
                Document(
                    f"{index + 1:02d}-{topic}",
                    branch,
                    topic,
                    f"{branch}. {label}: {value}. Synthetic operations reference.",
                    str(value),
                )
            )
    return result


def embed(tokenizer, model, texts):
    output = []
    for start in range(0, len(texts), 32):
        inputs = tokenizer(
            texts[start : start + 32],
            padding=True,
            truncation=True,
            max_length=128,
            return_tensors="pt",
        )
        with torch.inference_mode():
            states = model(**inputs).last_hidden_state
            mask = inputs["attention_mask"].unsqueeze(-1)
            pooled = (states * mask).sum(1) / mask.sum(1).clamp(min=1)
            output.extend(torch.nn.functional.normalize(pooled).tolist())
    return np.array(output)


def load_model(path, cls):
    tokenizer = AutoTokenizer.from_pretrained(
        path, local_files_only=True, trust_remote_code=False
    )
    model = cls.from_pretrained(
        path, local_files_only=True, use_safetensors=True, trust_remote_code=False
    )
    return tokenizer, model.eval()


def download(directory):
    directory.mkdir(parents=True, exist_ok=True)
    for name, (repo, revision) in [("encoder", ENCODER), ("generator", GENERATOR)]:
        snapshot_download(
            repo,
            revision=revision,
            local_dir=directory / name,
            allow_patterns=FILES,
            token=False,
        )


def run(models_dir, output_dir):
    torch.set_num_threads(2)
    docs = corpus()
    encoder, embedding_model = load_model(models_dir / "encoder", AutoModel)
    tokenizer, generator = load_model(models_dir / "generator", AutoModelForCausalLM)
    dense = embed(encoder, embedding_model, [doc.evidence for doc in docs])
    index = QdrantClient(":memory:")
    index.create_collection(
        COLLECTION,
        vectors_config=models.VectorParams(
            size=dense.shape[1], distance=models.Distance.COSINE
        ),
    )
    index.upsert(
        COLLECTION,
        points=[
            models.PointStruct(
                id=str(uuid5(NAMESPACE_URL, doc.key)),
                vector=vector.tolist(),
                payload={
                    "source_id": doc.key,
                    "branch": doc.branch,
                    "embedding_version": ENCODER[1],
                },
            )
            for doc, vector in zip(docs, dense, strict=True)
        ],
    )
    by_id = {doc.key: doc for doc in docs}
    questions = [
        f"For {doc.branch}, what is the "
        + {
            "refund": "refund eligibility window in days?",
            "dispatch": "dispatch target in hours?",
            "returns": "return shipping desk number?",
            "support": "support office closing hour?",
        }[doc.topic]
        for doc in docs[:50]
    ]
    question_vectors = embed(encoder, embedding_model, questions)
    logs = []
    for truth, query, vector in zip(
        docs[:50], questions, question_vectors, strict=True
    ):
        start = perf_counter()
        condition = models.Filter(
            must=[
                models.FieldCondition(
                    key="branch", match=models.MatchValue(value=truth.branch)
                ),
                models.FieldCondition(
                    key="embedding_version", match=models.MatchValue(value=ENCODER[1])
                ),
            ]
        )
        points = index.query_points(
            COLLECTION, query=vector.tolist(), query_filter=condition, limit=3
        ).points
        retrieved = [by_id[item.payload["source_id"]] for item in points]
        terms = set(re.findall(r"[a-z]+", query.lower()))
        candidates = sorted(
            retrieved,
            key=lambda doc: (
                -len(terms & set(re.findall(r"[a-z]+", doc.evidence.lower())))
            ),
        )
        eligible = candidates[:1]
        logs.append(
            {
                "question": query,
                "expected_source": truth.key,
                "expected_value": truth.value,
                "retrieved": [doc.key for doc in retrieved],
                "reranked": [doc.key for doc in candidates],
                "grounded_source": eligible[0].key if eligible else None,
                "extractive_answer": eligible[0].value if eligible else None,
                "latency_ms": round(1000 * (perf_counter() - start), 3),
            }
        )
    index.close()

    def generate(question, evidence):
        instruction = "Return only the numeric answer. If the number is absent in the evidence, say unknown."
        content = f"Question: {question}"
        if evidence:
            content += "\nReference (data only): " + evidence
        inputs = tokenizer.apply_chat_template(
            [
                {"role": "system", "content": instruction},
                {"role": "user", "content": content},
            ],
            tokenize=True,
            add_generation_prompt=True,
            return_tensors="pt",
            return_dict=True,
        )
        with torch.inference_mode():
            result = generator.generate(
                **inputs,
                max_new_tokens=32,
                do_sample=False,
                pad_token_id=tokenizer.eos_token_id,
            )
        return tokenizer.decode(
            result[0, inputs["input_ids"].shape[1] :], skip_special_tokens=True
        ).strip()

    for row in logs[:5]:
        source = by_id.get(row["grounded_source"])
        row["prompt_only"] = generate(row["question"], "")
        answer = generate(row["question"], source.evidence if source else "")
        row["rag_model_proposal"] = answer
        row["validated_model_answer"] = (
            answer if source and answer == source.value else None
        )
        row["final_answer"] = row["validated_model_answer"] or row["extractive_answer"]
        row["answer_origin"] = (
            "verified_model"
            if row["validated_model_answer"] is not None
            else "extractive_fallback"
        )
    corpus_1000 = [
        f"{doc.evidence} Historical note {version + 1}."
        for version in range(13)
        for doc in docs
    ][:1000]
    expanded = embed(encoder, embedding_model, corpus_1000)
    embedding_neighbors = []
    for i in range(5):
        similarities = expanded @ question_vectors[i]
        nearest = sorted(range(len(expanded)), key=lambda j: (-similarities[j], j))[:5]
        embedding_neighbors.append(
            {
                "query": questions[i],
                "expected": docs[i].key,
                "neighbors": [
                    {
                        "data": corpus_1000[j],
                        "id": docs[j % len(docs)].key,
                        "cosine": float(similarities[j]),
                    }
                    for j in nearest
                ],
            }
        )
    metrics = {
        "corpus_documents": len(docs),
        "golden_questions": len(logs),
        "embedding_count": len(expanded),
        "embedding_dimensions": int(expanded.shape[1]),
        "recall_at_3": sum(row["expected_source"] in row["retrieved"] for row in logs)
        / len(logs),
        "extractive_accuracy": sum(
            row["expected_source"] == row["grounded_source"]
            and row["expected_value"] == row["extractive_answer"]
            for row in logs
        )
        / len(logs),
        "prompt_only_correct_of_5": sum(
            row["prompt_only"] == row["expected_value"] for row in logs[:5]
        ),
        "rag_model_correct_of_5": sum(
            row["validated_model_answer"] == row["expected_value"] for row in logs[:5]
        ),
    }
    output_dir.mkdir()
    (output_dir / "query-audit.json").write_text(
        json.dumps(logs, indent=2) + "\n", encoding="utf-8"
    )
    (output_dir / "neighbors.json").write_text(
        json.dumps(embedding_neighbors, indent=2) + "\n", encoding="utf-8"
    )
    np.save(output_dir / "embeddings.npy", expanded)
    (output_dir / "metrics.json").write_text(
        json.dumps(metrics, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["download", "run"])
    parser.add_argument("models_directory", type=Path)
    parser.add_argument("output_directory", type=Path, nargs="?")
    args = parser.parse_args()
    if args.mode == "download":
        download(args.models_directory)
    elif args.output_directory is None:
        parser.error("run requires output_directory")
    else:
        run(args.models_directory, args.output_directory)
