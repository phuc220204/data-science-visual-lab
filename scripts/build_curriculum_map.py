"""Build the planning map from audited source; activities are authored proposals."""
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MATRIX = {2, 3, 4, 6, 12, 13, 14, 33, 34, 43, 54, 55, 61, 62, 63, 65, 66, 67, 68, 85, 86, 96, 97, 99}
PARAMETER = {5, 7, 8, 9, 10, 11, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 27, 29, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 58, 64, 79, 80, 81, 82, 83, 94, 95, 98}
PIPELINE = {20, 21, 32, 35, 36, 37, 38, 39, 40, 42, 69, 70, 71, 72, 73, 84, 87, 88, 90, 100}
CODE = {1, 28, 30, 31, 41, 74, 75, 76, 77, 78, 89}
DECISION = {56, 57, 59, 60, 91, 92, 93}
ACTIVITIES = [
    'Tách load/clean/summarize trong virtual file tree, sửa except nuốt lỗi',
    'Đổi shape/axis/mask/broadcast; trace output và phép linalg',
    'Ghép customer/order/product, phát hiện nhân dòng và tổng hợp doanh thu',
    'Gắn business rules vào bảng lỗi, thử giữ/xóa/impute và xem hệ quả',
    'Chọn chart/scale cho biến, sửa baseline và thể hiện uncertainty',
    'Xây JOIN/CTE/window query và kiểm grain/NULL/row count',
    'Thêm outlier, so summary theo segment và sample/population',
    'Lọc sample space, mô phỏng coin/dice và đảo điều kiện Bayes',
    'Lấy nhiều sample, quan sát CI/type I-II/power và chọn test đúng',
    'Biến đổi scatterplot, so Pearson/Spearman và counterexample causal',
    'Chọn randomization unit/metric/stopping rule, so CI/lift và peeking',
    'Lắp feature từ ngày/ratio/missing, kiểm availability và fit scope',
    'Chọn feature trong fold, so stability và validation score',
    'Xoay PCA projection, chọn variance budget và phát hiện fit trước split',
    'Chọn target/unit/split/baseline trước khi mở model',
    'Điều chỉnh coefficient/regularization, đọc residual và MAE/RMSE',
    'Thay decision boundary/threshold, đối chiếu score với nhãn',
    'Gán metrics theo cost/segment, kiểm confusion và PR/ROC',
    'Chia fold theo row/entity/time và xem generalization estimate',
    'Audit lineage, temporal/entity leakage, fit scope và SMOTE trong CV',
    'Nối numeric/categorical branches và persist nguyên pipeline',
    'Chọn search space/budget/CV, khóa test khỏi tuning',
    'Đổi class ratio, resampling/class weight/threshold và đọc PR',
    'Đổi k/eps trên cluster toy, so objective và interpretation',
    'Đổi contamination/cutoff, audit false alarm trên anomaly fixture',
    'So feature effects/importance với correlated features và limitations',
    'Kéo time window/lag, split theo thời gian và thử future leakage',
    'Xây tokenization/TF-IDF/text pipeline và sửa train-test preprocessing',
    'Thay learning rate/batch/model capacity trên training simulation',
    'Di chuyển change giữa working tree/stage/commit và xử lý conflict toy',
    'Điều hướng virtual filesystem và xây command pipeline an toàn',
    'Nối API pagination/retry/rate limit/schema checks trong luồng thu thập',
    'Ghép query parameter với schema và sửa SQL string interpolation',
    'Chia partitions, so shuffle/groupby/join và memory trên bảng toy',
    'Nối artifact/pipeline/version rồi kiểm input-output sau reload',
    'Xây request-validation-predict-response với invalid input/failure',
    'Xếp Dockerfile layers/config/artifacts, phát hiện secret trong image',
    'Liên kết run/params/metrics/artifact và chọn model bằng validation',
    'Nối data/prediction/label signals với drift/performance alerts',
    'Lắp checks/test/build/approval/deploy và chặn failed quality gate',
    'Chọn unit/integration/data test và bắt regression bằng fixture',
    'Nối problem-baseline-split-pipeline-evaluation-error analysis-delivery',
    'Biến đổi vector/matrix, quan sát dot/projection/norm và SVD',
    'Dịch điểm trên loss curve, ước lượng derivative/gradient',
    'Điều chỉnh step size, so convergence/divergence và local minima',
    'Thay distribution, so entropy/cross-entropy/KL với convention rõ',
    'Đổi prior/likelihood, quan sát posterior và uncertainty',
    'Tăng sample/budget, so Monte Carlo estimate với analytical result',
    'Thêm confounder/intervention, phân biệt association và causal effect',
    'Thay calibration bins/map, so reliability diagram/Brier và ranking',
    'Đổi threshold trên validation, tính confusion/cost và khóa test',
    'Điều chỉnh cost FP/FN, chọn operating point theo constraints',
    'Thay noise/sample/model, phân biệt predictive và parameter uncertainty',
    'Lấy random/stratified/group/time samples, audit selection bias',
    'Gắn schema/range/uniqueness rules và trace row vi phạm',
    'Phân vai owner/access/retention và xử lý request dữ liệu có audit',
    'Chọn minimization/consent/de-identification theo tình huống mô phỏng',
    'Thay group thresholds, quan sát fairness metrics và trade-off',
    'Chuyển business pain thành target/unit/success/constraint/baseline',
    'Xây metric numerator/denominator/window và guardrail chống gaming',
    'Đổi cohort/window, đọc retention matrix và tránh cohort mixing',
    'Sắp bước funnel, kiểm denominator/dropoff theo segment',
    'Tạo RFM/segment/CLV assumptions từ transactions và audit leakage',
    'Thay censoring/event, quan sát survival curves và assumptions',
    'Chọn user-item candidates/ranking, split đúng và cold-start fallback',
    'Tạo node/edge/feature, phân biệt graph relation và label leakage',
    'Đổi coordinate/projection/radius và kiểm spatial join/units',
    'Xếp fact/dimension với grain/key, phát hiện double-counting',
    'Nối ETL/ELT và kiểm idempotency/backfill trên data lineage',
    'Tạo DAG dependencies/retry/SLA và xử lý task failure',
    'Nối event-time/window/watermark, so batch và streaming trade-off',
    'Nối offline/online features, audit point-in-time correctness',
    'Gắn seed/data/code/dependency versions để tái lập experiment',
    'Tách config/env khỏi code, sửa hardcoded secret/path',
    'Thêm structured logs/context/level, tránh log sensitive data',
    'Tách module/package/tests/config trong project tree',
    'Refactor function/types/lint issue và kiểm behavior còn đúng',
    'Ghép README/data dictionary/model card/runbook theo người đọc',
    'Lọc error slices, chọn next action theo pattern thay overall score',
    'So dummy/simple baseline với model phức tạp theo cost/metric',
    'Tăng training size, đọc train-validation gap và learning curve',
    'Đổi hyperparameter, đọc validation curve mà không tune test',
    'So interpretability/performance/latency constraints, nêu limitation',
    'Nối tokens/context/model/output, quan sát limitations/cost mô phỏng',
    'Dịch embedding vectors, so cosine/dot/distance đúng normalization',
    'Lập vector index/query/filter và so recall-latency toy',
    'Nối ingest/chunk/embed/retrieve/context/answer với provenance',
    'Tách retrieval/answer evaluation, bắt unsupported claims bằng evidence',
    'Xây prompt gồm task/context/constraints/examples và thử injection',
    'Nối untrusted input/tool boundary/output checks và escalation',
    'Sắp claim-evidence-limitation-action bằng chart đúng scale',
    'Chọn thông điệp/chi tiết theo audience và xử lý uncertainty',
    'Thiết kế problem/baseline/split/metric/risk/delivery trong project brief',
    'Đổi unit/randomization/guardrail và kiểm contamination',
    'Tăng số hypotheses, quan sát false discoveries và correction',
    'Tạo MCAR/MAR/MNAR patterns và so missing handling assumptions',
    'Tăng correlated features, xem coefficient stability/VIF với caveats',
    'Đổi n/effect, so p-value với business impact và CI',
    'Đổi schema/semantic/freshness contract và bắt breaking change',
    'Thiết kế batch churn/online fraud theo SLO/cost/fallback/monitoring',
]


def main():
    groups = [MATRIX, PARAMETER, PIPELINE, CODE, DECISION]
    assert len(ACTIVITIES) == 100
    assert sum(map(len, groups)) == 100
    assert set.union(*groups) == set(range(1, 101))
    source = json.loads((ROOT / 'raw_docs/curriculum.source.json').read_text(encoding='utf-8'))
    names = ['MATRIX_SHAPER', 'PARAMETER_SIMULATOR', 'PIPELINE_ARCHITECT', 'CODE_REFACTOR_LAB', 'DECISION_SCENARIO']
    records = []
    lines = [
        '# Bản đồ curriculum 100 chủ đề', '',
        'Tên, ID, block và priority bên dưới lấy trực tiếp từ Word. **Engine và hoạt động là đề xuất thiết kế**, không phải nội dung nguyên văn. Mỗi hàng là blueprint, chưa phải lesson playable/published.', '',
        'Nguồn đã kiểm: 100 topic / 9 khối / 600 phần; 41 Bắt buộc, 33 Nên biết, 26 Nâng cao. Tất cả lesson production hiện **planned**. Không có prerequisite cứng nào đã được công bố; author/reviewer phải xây DAG trước khi khóa assessment.', '',
        'Mốc: M1 topic 07; M2 thêm 02, 03, 20, 51; M3 đủ 01–11; sau đó ưu tiên 41 core trên toàn 9 khối. Mẫu số tiến độ toàn curriculum luôn 100, core luôn 41.', '',
        'Mỗi topic vẫn phải qua bốn pillar. Một hoạt động gợi ý dưới đây không đủ để tự hoàn thành source DONE; xem LEARNING_DESIGN và CONTENT_PIPELINE.', '',
    ]
    for block in source['blocks']:
        topics = [t for t in source['topics'] if t['blockId'] == block['id']]
        counts = Counter(t['priority'] for t in topics)
        lines += [f"## {block['title']}", '',
                  f"{len(topics)} topic; " + ', '.join(f'{k}: {counts[k]}' for k in ['Bắt buộc', 'Nên biết', 'Nâng cao']) + '.', '',
                  '| Mã / chủ đề | Ưu tiên nguồn | Engine đề xuất | Hoạt động đề xuất | Anchor |',
                  '|---|---|---|---|---|']
        for topic in topics:
            number = topic['id']
            engine = next(name for group, name in zip(groups, names) if number in group)
            activity = ACTIVITIES[number - 1]
            anchor = topic['sourceAnchor']['paragraph']
            lines.append(f"| {topic['code']}. {topic['title']} | {topic['priority']} | {engine} | {activity} | p{anchor:04d} |")
            records.append({'topicId': number, 'engine': engine, 'activity': activity, 'status': 'planned'})
        lines.append('')
    lines += ['## Trước khi thay mapping', '',
              'Đọc sáu source sections của đúng topic, kiểm engine có biểu diễn được practice/DONE; đổi mapping có rationale trong decision record, không đổi source title/priority. Bảng sinh bằng `scripts/build_curriculum_map.py`; sửa đề xuất trong script rồi tạo lại để JSON/Markdown nhất quán.', '']
    (ROOT / 'docs/CURRICULUM_MAP.md').write_text('\n'.join(lines), encoding='utf-8')
    (ROOT / 'docs/curriculum.plan.json').write_text(json.dumps({
        'schemaVersion': 1, 'sourceSha256': source['sourceSha256'],
        'note': 'Authored design proposals, not published lessons', 'topics': records
    }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('Generated planning map: 100 topics, 5 engines, all planned.')


if __name__ == '__main__':
    main()
