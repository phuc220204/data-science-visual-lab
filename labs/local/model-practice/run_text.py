"""Pretrain a tiny offline BERT, then compare fine-tuning with TF-IDF."""

import argparse
import json
from collections import defaultdict
from pathlib import Path

import torch
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.pipeline import make_pipeline
from transformers import (
    BertConfig,
    BertForMaskedLM,
    BertForSequenceClassification,
    BertTokenizerFast,
)

TRAIN = [
    ("unable to sign in", 0),
    ("account reset failed", 0),
    ("password reset help", 0),
    ("sign in after reset", 0),
    ("cannot access account", 0),
    ("locked account access", 0),
    ("account sign in locked", 0),
    ("password problem", 0),
    ("forgot sign in password", 0),
    ("refund on invoice", 1),
    ("refund requested twice", 1),
    ("card charge duplicate", 1),
    ("invoice charge issue", 1),
    ("incorrect payment receipt", 1),
    ("billing card charge", 1),
    ("refund requested for payment", 1),
    ("billing invoice wrong", 1),
    ("payment appears twice", 1),
]
TEST = [
    ("password sign in", 0),
    ("payment refund", 1),
    ("sign in after reset still shows locked account", 0),
    ("the billing card charge appears twice on the receipt", 1),
    ("cannot access account after reset", 0),
    ("duplicate invoice charge", 1),
]


def metrics(labels, predictions, texts):
    groups = defaultdict(lambda: {"rows": 0, "errors": 0})
    for label, predicted, text in zip(labels, predictions, texts, strict=True):
        for key in (f"category_{label}", "short" if len(text.split()) <= 4 else "long"):
            groups[key]["rows"] += 1
            groups[key]["errors"] += int(label != predicted)
    return {
        "macro_f1": f1_score(labels, predictions, average="macro", zero_division=0),
        "slices": dict(groups),
    }


def compare(workdir: Path):
    torch.manual_seed(51)
    torch.set_num_threads(1)
    train_text, train_y = zip(*TRAIN, strict=True)
    test_text, test_y = zip(*TEST, strict=True)
    vocab = ["[PAD]", "[UNK]", "[CLS]", "[SEP]", "[MASK]"] + sorted(
        {word for text in train_text for word in text.split()}
    )
    vocab_path = workdir / "vocab.txt"
    vocab_path.write_text("\n".join(vocab) + "\n", encoding="utf-8")
    tokenizer = BertTokenizerFast(vocab_file=str(vocab_path), do_lower_case=True)
    encode = lambda texts: tokenizer(
        list(texts), padding=True, truncation=True, max_length=12, return_tensors="pt"
    )
    train, test = encode(train_text), encode(test_text)
    assert int(train["input_ids"].max()) < len(vocab)
    config = BertConfig(
        vocab_size=len(vocab),
        hidden_size=24,
        num_hidden_layers=1,
        num_attention_heads=4,
        intermediate_size=32,
        max_position_embeddings=16,
    )

    base = BertForMaskedLM(config)
    optimizer = torch.optim.AdamW(base.parameters(), lr=0.01)
    base.train()
    for step in range(10):
        masked = train["input_ids"].clone()
        labels = torch.full_like(masked, -100)
        col = 1 + step % 2
        labels[:, col] = masked[:, col]
        masked[:, col] = tokenizer.mask_token_id
        optimizer.zero_grad()
        loss = base(
            input_ids=masked, attention_mask=train["attention_mask"], labels=labels
        ).loss
        loss.backward()
        optimizer.step()

    classifier = BertForSequenceClassification(config)
    classifier.bert.load_state_dict(base.bert.state_dict(), strict=False)
    optimizer = torch.optim.AdamW(classifier.parameters(), lr=0.008)
    classifier.train()
    for _ in range(25):
        optimizer.zero_grad()
        loss = classifier(**train, labels=torch.tensor(train_y)).loss
        loss.backward()
        optimizer.step()
    classifier.eval()
    with torch.inference_mode():
        neural_predictions = classifier(**test).logits.argmax(1).tolist()

    baseline = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(random_state=51)
    )
    baseline.fit(train_text, train_y)
    return {
        "tfidf": metrics(test_y, baseline.predict(test_text), test_text),
        "tiny_bert": metrics(test_y, neural_predictions, test_text),
        "train_examples": len(train_y),
        "holdout_examples": len(test_y),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workdir", type=Path)
    args = parser.parse_args()
    args.workdir.mkdir()
    print(json.dumps(compare(args.workdir), indent=2))
