# AGENT_RULES.md

## 1. Token Optimization Rules (Bắt buộc tuân thủ)
- CẤM đọc hoặc liệt kê toàn bộ thư mục nặng: `node_modules`, `.git`, `dist`, `build`, `target`, `vendor`, `.next`, lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`), file ảnh/binary.
- CẤM đọc trực tiếp file `.docx` lặp đi lặp lại: Khi cần đọc `.docx`, chạy script nhẹ (Python `python-docx` hoặc Node `mammoth`) trích xuất văn bản + danh sách ảnh nhúng ra file `.md` rút gọn trong `.agent-cache/` **đúng 1 lần duy nhất**; mọi bước sau chỉ đọc từ `.agent-cache/`.
- Chỉ đọc đúng phạm vi dòng cần xem/sửa (`StartLine`–`EndLine`); luôn sửa code bằng diff/patch cục bộ, KHÔNG viết lại toàn bộ file dài nếu chỉ đổi vài dòng.
- Trả lời ngắn gọn: Báo cáo kết quả bằng checklist hoặc bảng trạng thái; bỏ lời chào, tóm tắt lặp lại và giải thích thừa.

## 2. Accuracy & Anti-Hallucination Rules
- Single Source of Truth:
  - Công nghệ & kiến trúc: `cong_nghe.md`
  - Cơ sở dữ liệu (21 bảng ERD): `docs/database.docx` (qua `.agent-cache/`)
  - Giao diện & layout: `UI-list/*.html`
  - Luồng nghiệp vụ: Ưu tiên `docs/ActivityDiagram.docx` trước, sau đó đối chiếu `docs/UseCaseSpec.docx.docx` (qua `.agent-cache/`).
- CẤM tự bịa tên bảng, tên cột, API endpoint, DTO hoặc thư viện ngoài tài liệu.
- Nếu thiếu logic nghiệp vụ buộc phải suy luận, ghi rõ giả định và lý do vào `docs/ASSUMED_LOGIC.md` trước khi code.
- Luôn lập kế hoạch ngắn (3–5 dòng) trước khi tạo hoặc sửa từ 2 file trở lên.

## 3. Coding Standards & Architecture
- Tách biệt rõ 3 tầng: `Router/Controller` -> `Service/Business Logic` -> `Repository/Model`. Không viết logic nghiệp vụ trong Controller hoặc query DB trực tiếp từ Router.
- Validate dữ liệu đầu vào ở cả client (schema/form) và server (DTO/middleware).
- Xử lý lỗi tập trung (global error handler / middleware) với mã lỗi và message nhất quán.
- CẤM hardcode secret, API key, password, connection string; luôn đọc từ biến môi trường (`.env` / `.env.example`).

## 4. Verification Protocol
- Sau mỗi bước hoặc module, BẮT BUỘC chạy lệnh kiểm tra thực tế tương ứng:
  - `frontend`: typecheck / lint / build (`npm run build` hoặc `npx tsc --noEmit`)
  - `backend-core`: compile / test (`mvn test` hoặc `mvn compile`)
  - `backend-realtime`: typecheck / build / smoke test
  - Database: migrate / schema validate
- Chỉ đánh dấu `[x]` hoàn thành khi lệnh kiểm tra trả về exit code `0` không lỗi.

## 5. Session Handoff Protocol
- Khi kết thúc mỗi công việc hoặc phiên chat, cập nhật tối đa **15 dòng** vào mục mới nhất của `PROGRESS.md`:
  - Việc đã hoàn thành & file đã tạo/sửa
  - Cấu trúc thư mục hiện tại (nếu thay đổi)
  - Lệnh build/run/test đã chạy và kết quả
  - Lưu ý / việc cần làm tiếp ở bước sau
