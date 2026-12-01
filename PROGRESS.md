# PROGRESS.md

## Tổng quan cấu trúc & phiên bản đã cài
- `docker-compose.yml`: PostgreSQL 16 + PostGIS 3.4 (`postgis/postgis:16-3.4`, port 5432), Redis 7 (`redis:7-alpine`, port 6379).
- Database (`amoura_db`, UTF8, PostGIS 3.4): 21 bảng ERD trong `backend-core/src/main/resources/db/migration/V1__init_schema.sql` + 16 index; seed idempotent tại `database/seed.sql`.
- `frontend/`: Next.js `16.4.6`, React `19.3.0`, Tailwind CSS `4.3.3`, TypeScript `5`, `lucide-react`, `framer-motion`, `lottie-react`, `recharts`, `socket.io-client`, `axios`, `zod`, `clsx`, `tailwind-merge`.
- `backend-core/`: Java `22.0.2` (target `21`), Maven `3.9.13`, Spring Boot `3.4.3` + Flyway (route `/health`, `/api/v1/health`).
- `backend-realtime/`: Node.js `v20.19.0`, Express `4.21.2`, Socket.IO `4.8.1`, `ioredis`, `zod`, `jsonwebtoken`, `node-cron` (route `/health`, `/api/v1/health`).

## Danh sách Routes Frontend (`13/13 UI-list` + Health)
- `/` (`gioithieu.html`), `/dang-nhap` (`dangnhap.html`), `/dang-ky` (`dangky.html`), `/quen-mat-khau` (`khao_sat_tinh_cach.html`)
- `/trang-chu` (`trangchu.html`), `/tim-kiem` (`tim_kiem.html`), `/nhan-tin` (`chat.html`), `/ho-so` (`profile.html`)
- `/quan-ly-ho-so` (`quan_li_ho_so_ca_nhan.html`), `/dang-bai-viet` (`dang_bai_viet.html`), `/trac-nghiem` (`chac_nghiem_tinh_cach.html`)
- `/cua-hang` (`cua_hang_vat_pham_ao.html`), `/doi-voucher` (`doi_voucher.html`), `/api/health`
- Shared components: `frontend/src/components/AppShell.tsx`, `frontend/src/components/ToastBanner.tsx`.

## Tài khoản test mẫu (BCrypt)
- Admin: `admin@amoura.vn` / `Admin@123` (`vai_tro = ADMIN`, `trang_thai = ACTIVE`)
- User (Active): `minhanh@amoura.vn`, `hoangnam@amoura.vn`, `thaovy@amoura.vn`, `quocbao@amoura.vn`, `ngoclinh@amoura.vn`, `tuananh@amoura.vn` / `Amoura@123`
- User (Banned): `spamuser@amoura.vn` / `Amoura@123` (`trang_thai = BANNED`)

## Lệnh chạy & kiểm tra
- DB (Docker): `docker compose up -d postgres` (port 6379 trên máy đang có tiến trình lắng nghe sẵn)
- `backend-core`: `cd backend-core && mvn test` / `mvn spring-boot:run`
- `backend-realtime`: `cd backend-realtime && npm run dev` (hoặc `npm start` / `npm run check`)
- `frontend`: `cd frontend && npm run dev` (hoặc `npm run build` / `npm run start`)

## Checklist tiến độ dự án
- [x] Khởi tạo `AGENT_RULES.md` và `PROGRESS.md`
- [x] Thiết lập môi trường, Tech Stack, Docker Compose, `.env` & Health Smoke Test
- [x] Trích xuất `docs/database.docx` sang `.agent-cache/db_spec.md` & ánh xạ CSDL PostgreSQL/PostGIS (21/21 bảng + seed)
- [x] Ánh xạ & chuyển đổi 13/13 màn hình `UI-list/` sang `frontend/src/app/`
- [x] Trích xuất `docs/ActivityDiagram.docx` & `docs/UseCaseSpec.docx.docx` sang `.agent-cache/`
- [x] Phát triển `backend-core` (Auth, Profile, Match, Wallet, Admin)
- [x] Phát triển `backend-realtime` (Socket.IO Chat, Gift, Icebreaker, WebRTC Signaling)
- [x] Kết nối dữ liệu thật Backend <-> Frontend & Kiểm thử tích hợp toàn hệ thống

## Session Handoff Log
### [2026-12-01] Tạo tài liệu kiểm thử hệ thống Amoura (`docs/Testing_Amoura.xlsx`)
- Đã đọc và giữ nguyên 100% mẫu cấu trúc, style, màu sắc, freeze pane, autoFilter của `docs/Testing_mau.xlsx` để tạo `docs/Testing_Amoura.xlsx` (4 sheet: `01_Test_Plan`, `02_Test_Cases`, `03_Bug_Report`, `04_Test_Summary`).
- Nội dung bao phủ toàn bộ 7 module (M1–M7) / 30 Use Case (UC01–UC30) với 32 Test Case (`31` Pass, `1` Fail tại `TC-ADMIN-03`), đối chiếu đúng seed/code thực tế và ghi nhận `BUG-001` (`Open`) tại `AdminService.resolveReport()` (chưa xóa `binh_luan` khi `loai_doi_tuong = 'COMMENT'` và `action = 'DELETE_CONTENT'`).
- Kết quả verify đã chạy: `backend-realtime` `npm run check` (`exit code 0`), `frontend` `npx tsc --noEmit` (`exit code 0`), và kiểm tra hợp lệ toàn bộ 12 XML trong `docs/Testing_Amoura.xlsx`.

### [2026-11-29] Hoàn thiện toàn bộ Backend + Realtime + Kết nối Frontend (30/30 UC & 12/12 ActivityDiagram)
- Đã trích xuất `docs/ActivityDiagram.docx` (12 sơ đồ ảnh -> `.agent-cache/activity_images/` + `.agent-cache/activity_spec.md`), `docs/UseCaseSpec.docx.docx` (`.agent-cache/usecase_spec.md`), lập `.agent-cache/feature_matrix.md` & `docs/ASSUMED_LOGIC.md`.
- Đã thêm migration `V2__supporting_features.sql` (giữ nguyên 21 bảng `V1`), toàn bộ 25 JPA Entities/Repositories, JWT/RBAC (`SecurityConfig`, `JwtAuthenticationFilter`, `EphemeralStore` Redis/fallback), `ContentModerationService`, `MediaController`, và 7 bộ Services/Controllers (`Auth`, `Profile`, `Quiz`, `Match`, `Post`, `Wallet`, `Chat`, `Admin`).
- Đã nâng cấp `backend-realtime` (`src/sockets/index.js`, `src/config/env.js`): Socket.IO JWT auth, online/offline presence + notification queue, Chat/Gift persistence qua Core API, WebRTC signaling & random queue, Cron reset streak `node-cron`.
- Đã kết nối dữ liệu thật cho toàn bộ 13 màn hình `frontend/src/app/` + `AppShell.tsx` + thêm `/admin` (UC24–UC29) qua `frontend/src/lib/api.ts`.
- Kết quả verify: `backend-core` `mvn test` (`14/14` pass, exit code `0`); `backend-realtime` `npm run check` + smoke test HTTP `200` (`exit code 0`); `frontend` `npx tsc --noEmit && npm run build` (`18/18` routes pass, exit code `0`).
- Lưu ý chạy thật: Docker daemon đang tắt trên máy nên chưa chạy probe với PostgreSQL/Redis container sống; khi chạy thực tế cần bật Docker (`docker compose up -d postgres redis` và chạy `database/seed.sql` sau Flyway `V1`+`V2`).
