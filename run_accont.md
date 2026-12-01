# Hướng dẫn chạy hệ thống Amoura & Tài khoản Test

> Thực hiện các lệnh bên dưới từ thư mục gốc của dự án (`SE_447_G_nhom10`).

---

## 1. Lệnh chạy hệ thống

### Bước 1: Khởi động PostgreSQL (PostGIS) & Redis
```powershell
docker compose up -d postgres redis
```
*(Port cấu hình trong `.env`: PostgreSQL `5433`, Redis `6380`.)*

### Bước 2: Chạy `backend-core` (Terminal 1 — cổng `8080`)
```powershell
cd backend-core
mvn spring-boot:run
```

### Bước 3: Nạp dữ liệu mẫu *(chỉ cần chạy khi khởi tạo/reset DB — giữ chuẩn UTF-8 tiếng Việt)*
```powershell
docker cp database/seed.sql amoura_postgres:/tmp/seed.sql
docker exec amoura_postgres psql -U amoura -d amoura_db -f /tmp/seed.sql
```

### Bước 4: Chạy `backend-realtime` (Terminal 2 — cổng `4000`)
```powershell
cd backend-realtime
npm run dev
```

### Bước 5: Chạy `frontend` (Terminal 3 — cổng `3000`)
```powershell
cd frontend
npm run dev
```

---

## 2. Đường dẫn truy cập & Kiểm tra nhanh

| Dịch vụ | URL |
| :--- | :--- |
| **Frontend Web App** | http://localhost:3000 |
| **Đăng nhập** | http://localhost:3000/dang-nhap |
| **Trang Quản trị Admin** | http://localhost:3000/admin |
| **Backend Core Health** | http://localhost:8080/api/v1/health |
| **Backend Realtime Health** | http://localhost:4000/api/v1/health |

---

## 3. Danh sách tài khoản test (`database/seed.sql`)

| ID | Email | Số điện thoại | Mật khẩu | Vai trò | Trạng thái | KYC | Số dư Xu | Ghi chú test |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `admin@amoura.vn` | `0901000001` | `Admin@123` | `ADMIN` | `ACTIVE` | `VERIFIED` | `9999` | Quản trị viên (vào `/admin` duyệt KYC, xử lý Report, Ban/Unban, quản lý Voucher) |
| 2 | `c` | `0901000002` | `Amoura@123` | `USER` | `ACTIVE` | `VERIFIED` | `1200` | User chính, đã Match với `hoangnam` & `quocbao` |
| 3 | `hoangnam@amoura.vn` | `0901000003` | `Amoura@123` | `USER` | `ACTIVE` | `VERIFIED` | `850` | Dùng để test Chat Realtime / Video Call 2 chiều với `minhanh` |
| 4 | `thaovy@amoura.vn` | `0901000004` | `Amoura@123` | `USER` | `ACTIVE` | `VERIFIED` | `500` | Đã Match với `hoangnam` & `tuananh` |
| 5 | `quocbao@amoura.vn` | `0901000005` | `Amoura@123` | `USER` | `ACTIVE` | `PENDING` | `300` | Hồ sơ KYC đang chờ Admin duyệt (`UC25`) |
| 6 | `ngoclinh@amoura.vn` | `0901000006` | `Amoura@123` | `USER` | `ACTIVE` | `VERIFIED` | `1500` | Nhiều Xu để test Mua vật phẩm (`/cua-hang`) & Đổi Voucher (`/doi-voucher`) |
| 7 | `tuananh@amoura.vn` | `0901000007` | `Amoura@123` | `USER` | `ACTIVE` | `UNVERIFIED` | `100` | KYC từng bị từ chối — dùng test nộp lại KYC (`UC06`) |
| 8 | `spamuser@amoura.vn` | `0901000008` | `Amoura@123` | `USER` | `BANNED` | `UNVERIFIED` | `0` | Tài khoản bị khóa — dùng test luồng chặn đăng nhập (`UC02`) |
