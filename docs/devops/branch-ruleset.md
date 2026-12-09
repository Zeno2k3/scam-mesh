# Branch ruleset cho `main`

> File cấu hình: [`.github/rulesets/main-protection.json`](../../.github/rulesets/main-protection.json). Owner: DevOps.

## Quy tắc

| Rule | Tác dụng |
|---|---|
| `deletion` | Không ai xóa được `main` |
| `non_fast_forward` | Chặn force-push |
| `required_linear_history` | Không có merge commit, lịch sử thẳng |
| `pull_request` | Mọi thay đổi vào `main` phải qua PR: 1 approval, review cũ bị dismiss khi có push mới, mọi conversation phải resolve, chỉ cho merge kiểu squash/rebase |

Bypass: role **Repository admin**, chỉ ở chế độ `pull_request` (admin vẫn phải mở PR, nhưng được merge khi chưa có approval — tránh kẹt khi team chỉ có một người review). Không ai push thẳng lên `main`.

Chưa bật `required_status_checks` vì repo chưa có CI. Khi có workflow GitHub Actions (lint, `tsc`, test, PII scan — xem risks R05, R09), thêm rule:

```json
{ "type": "required_status_checks",
  "parameters": { "strict_required_status_checks_policy": true,
    "required_status_checks": [ { "context": "<tên job CI>" } ] } }
```

## Áp dụng

**Cách 1 — GitHub UI:** Settings → Rules → Rulesets → New ruleset → *Import a ruleset* → chọn file JSON → Create.

**Cách 2 — gh CLI:**

```bash
gh api -X POST repos/Zeno2k3/scam-mesh/rulesets --input .github/rulesets/main-protection.json
```

Lưu ý: repo private trên gói GitHub Free không hỗ trợ ruleset; cần repo public hoặc gói Pro/Team.
