-- V3: Repair any ASCII/ANSI-corrupted Vietnamese seed rows (caused by PowerShell piping)
-- and replace unresolvable cdn.amoura.local / kyc.amoura.local URLs with real /uploads/*.svg assets.

-- 1. Repair HO_SO_NGUOI_DUNG (seeded IDs 1..8)
UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Quản Trị Viên Amoura',
    tieu_su  = 'Tài khoản điều hành và kiểm duyệt hệ thống Amoura.',
    so_thich = 'Công nghệ,Đọc sách'
WHERE id_tai_khoan = 1
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Nguyễn Minh Anh',
    tieu_su  = 'Thích cà phê sáng, chụp ảnh film và đi bộ cuối tuần.',
    so_thich = 'Cà phê,Nhiếp ảnh,Du lịch'
WHERE id_tai_khoan = 2
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Trần Hoàng Nam',
    tieu_su  = 'Kỹ sư phần mềm yêu âm nhạc indie và chạy bộ.',
    so_thich = 'Âm nhạc,Chạy bộ,Lập trình'
WHERE id_tai_khoan = 3
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Lê Thảo Vy',
    tieu_su  = 'Mê mèo, thích nấu ăn và xem phim rạp mỗi tối thứ sáu.',
    so_thich = 'Nấu ăn,Phim ảnh,Thú cưng'
WHERE id_tai_khoan = 4
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Phạm Quốc Bảo',
    tieu_su  = 'Tìm một người cùng chia sẻ những chuyến trekking Đà Lạt.',
    so_thich = 'Trekking,Cắm trại,Bóng đá'
WHERE id_tai_khoan = 5
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Võ Ngọc Linh',
    tieu_su  = 'Designer yêu nghệ thuật, trà sữa ít đường và triển lãm.',
    so_thich = 'Thiết kế,Hội họa,Trà sữa'
WHERE id_tai_khoan = 6
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Đặng Tuấn Anh',
    tieu_su  = 'Thích khám phá quán ăn ngon quanh Sài Gòn.',
    so_thich = 'Ẩm thực,Gym,Xe máy'
WHERE id_tai_khoan = 7
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

UPDATE ho_so_nguoi_dung
SET ho_ten   = 'Tài Khoản Vi Phạm',
    tieu_su  = 'Tài khoản đã bị khóa do vi phạm tiêu chuẩn cộng đồng.',
    so_thich = 'Khác'
WHERE id_tai_khoan = 8
  AND (ho_ten LIKE '%?%' OR tieu_su LIKE '%?%' OR so_thich LIKE '%?%');

-- Fix avatar URLs pointing to unresolvable cdn.amoura.local
UPDATE ho_so_nguoi_dung
SET anh_dai_dien = REPLACE(REPLACE(anh_dai_dien, 'https://cdn.amoura.local/', '/uploads/'), '.jpg', '.svg')
WHERE anh_dai_dien LIKE 'https://cdn.amoura.local/%';

-- 2. Repair HO_SO_KYC URLs & Vietnamese reject reason
UPDATE ho_so_kyc
SET ly_do_tu_choi = 'Ảnh CCCD bị mờ góc, vui lòng chụp lại'
WHERE id = 6 AND ly_do_tu_choi LIKE '%?%';

UPDATE ho_so_kyc
SET anh_cccd   = REPLACE(REPLACE(anh_cccd,   'https://kyc.amoura.local/', '/uploads/kyc/'), '.jpg', '.svg'),
    anh_selfie = REPLACE(REPLACE(anh_selfie, 'https://kyc.amoura.local/', '/uploads/kyc/'), '.jpg', '.svg')
WHERE anh_cccd LIKE 'https://kyc.amoura.local/%' OR anh_selfie LIKE 'https://kyc.amoura.local/%';

-- 3. Repair CHU_DE_PHA_BANG Vietnamese text
UPDATE chu_de_pha_bang SET phan_loai = 'Lãng mạn', noi_dung = 'Nếu được đi bất kỳ đâu vào cuối tuần này cùng nhau, bạn chọn biển hay núi?' WHERE id = 1 AND (phan_loai LIKE '%?%' OR noi_dung LIKE '%?%');
UPDATE chu_de_pha_bang SET phan_loai = 'Hài hước', noi_dung = 'Món ăn kỳ lạ nhất bạn từng thử nhưng lại thấy ngon bất ngờ là gì?' WHERE id = 2 AND (phan_loai LIKE '%?%' OR noi_dung LIKE '%?%');
UPDATE chu_de_pha_bang SET phan_loai = 'Âm nhạc',  noi_dung = 'Bài hát nào bạn có thể nghe lặp lại cả ngày không chán?' WHERE id = 3 AND (phan_loai LIKE '%?%' OR noi_dung LIKE '%?%');
UPDATE chu_de_pha_bang SET phan_loai = 'Du lịch',  noi_dung = 'Kỷ niệm đáng nhớ nhất trong chuyến đi gần đây của bạn là gì?' WHERE id = 4 AND (phan_loai LIKE '%?%' OR noi_dung LIKE '%?%');
UPDATE chu_de_pha_bang SET phan_loai = 'Ẩm thực',  noi_dung = 'Quán cà phê hoặc quán ăn tủ của bạn ở thành phố này nằm ở đâu?' WHERE id = 5 AND (phan_loai LIKE '%?%' OR noi_dung LIKE '%?%');
UPDATE chu_de_pha_bang SET phan_loai = 'Thể thao', noi_dung = 'Bạn thích vận động ngoài trời kiểu chạy bộ hay bộ môn trong nhà hơn?' WHERE id = 6 AND (phan_loai LIKE '%?%' OR noi_dung LIKE '%?%');

-- 4. Repair DIA_DIEM_HEN_HO Vietnamese text & URLs
UPDATE dia_diem_hen_ho SET ten_dia_diem = 'The Workshop Coffee',      dia_chi = '27 Ngô Đức Kế, Bến Nghé, Quận 1, TP.HCM'    WHERE id = 1 AND (ten_dia_diem LIKE '%?%' OR dia_chi LIKE '%?%');
UPDATE dia_diem_hen_ho SET ten_dia_diem = 'Pizza 4P''s Bến Thành',    dia_chi = '8 Thủ Khoa Huân, Bến Thành, Quận 1, TP.HCM' WHERE id = 2 AND (ten_dia_diem LIKE '%?%' OR dia_chi LIKE '%?%');
UPDATE dia_diem_hen_ho SET ten_dia_diem = 'Công viên Bến Bạch Đằng',  dia_chi = 'Tôn Đức Thắng, Bến Nghé, Quận 1, TP.HCM'    WHERE id = 3 AND (ten_dia_diem LIKE '%?%' OR dia_chi LIKE '%?%');
UPDATE dia_diem_hen_ho SET ten_dia_diem = 'L''Usine Lê Lợi',          dia_chi = '70B Lê Lợi, Bến Thành, Quận 1, TP.HCM'      WHERE id = 4 AND (ten_dia_diem LIKE '%?%' OR dia_chi LIKE '%?%');
UPDATE dia_diem_hen_ho SET ten_dia_diem = 'Đài quan sát Landmark 81', dia_chi = '720A Điện Biên Phủ, Bình Thạnh, TP.HCM'     WHERE id = 5 AND (ten_dia_diem LIKE '%?%' OR dia_chi LIKE '%?%');
UPDATE dia_diem_hen_ho SET ten_dia_diem = 'Rạp CGV Vincom Đồng Khởi', dia_chi = '72 Lê Thánh Tôn, Bến Nghé, Quận 1, TP.HCM'  WHERE id = 6 AND (ten_dia_diem LIKE '%?%' OR dia_chi LIKE '%?%');

UPDATE dia_diem_hen_ho
SET hinh_anh = REPLACE(REPLACE(hinh_anh, 'https://cdn.amoura.local/', '/uploads/'), '.jpg', '.svg')
WHERE hinh_anh LIKE 'https://cdn.amoura.local/%';

-- 5. Repair VAT_PHAM Vietnamese text & URLs
UPDATE vat_pham SET ten_vat_pham = 'Voucher Vé xem phim CGV 2D'        WHERE id = 2  AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Voucher ShopeeFood Giảm 40K'       WHERE id = 3  AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Voucher The Coffee House Mua 1 Tặng 1' WHERE id = 4 AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Voucher Pizza 4P''s Giảm 100K'     WHERE id = 6  AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Khung Avatar Hoa Anh Đào'          WHERE id = 7  AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Huy Hiệu Cupid Vàng'               WHERE id = 8  AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Hoa Hồng Pha Lê'                   WHERE id = 9  AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Trái Tim Lấp Lánh'                 WHERE id = 10 AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Gấu Bông Amoura'                   WHERE id = 11 AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Pháo Hoa Đêm Tỏ Tình'              WHERE id = 12 AND ten_vat_pham LIKE '%?%';
UPDATE vat_pham SET ten_vat_pham = 'Cặp Cốc Trà Sữa Đôi'               WHERE id = 13 AND ten_vat_pham LIKE '%?%';

UPDATE vat_pham
SET hinh_anh = REPLACE(REPLACE(hinh_anh, 'https://cdn.amoura.local/', '/uploads/'), '.png', '.svg')
WHERE hinh_anh LIKE 'https://cdn.amoura.local/%';

-- 6. Repair TIN_NHAN Vietnamese text & URLs
UPDATE tin_nhan SET noi_dung = 'Chào Nam, rất vui được tương hợp với bạn!'             WHERE id = 1  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Chào Minh Anh! Cuối tuần này bạn chọn biển hay núi?'   WHERE id = 2  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Mình thích đi biển hơn, còn gợi ý quán cà phê này nè:' WHERE id = 3  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Tặng bạn một bông hoa hồng pha lê làm quen nhé!'       WHERE id = 4  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Tối nay mình đi ăn Pizza 4P''s không?'                 WHERE id = 6  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Tặng bạn gấu bông Amoura nè!'                          WHERE id = 7  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Tin nhắn đã thu hồi'                                   WHERE id = 8  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Món ăn kỳ lạ nhất bạn từng thử là gì?'                 WHERE id = 9  AND noi_dung LIKE '%?%';
UPDATE tin_nhan SET noi_dung = 'Hẹn gặp bạn ở Landmark 81 cuối tuần nhé!'              WHERE id = 10 AND noi_dung LIKE '%?%';

UPDATE tin_nhan
SET noi_dung = REPLACE(REPLACE(noi_dung, 'https://cdn.amoura.local/', '/uploads/'), '.jpg', '.svg')
WHERE noi_dung LIKE 'https://cdn.amoura.local/%';

-- 7. Repair BAI_VIET Vietnamese text & URLs
UPDATE bai_viet SET noi_dung = 'Một buổi sáng bình yên với ly cà phê sữa đá ở Quận 1.'    WHERE id = 1 AND noi_dung LIKE '%?%';
UPDATE bai_viet SET noi_dung = 'Vừa hoàn thành 10km chạy bộ sáng Chủ Nhật cùng hội bạn!'   WHERE id = 2 AND noi_dung LIKE '%?%';
UPDATE bai_viet SET noi_dung = 'Cuối tuần này có ai muốn đi xem phim CGV không nhỉ?'      WHERE id = 3 AND noi_dung LIKE '%?%';
UPDATE bai_viet SET noi_dung = 'Nhật ký chuẩn bị đồ cho chuyến săn mây Đà Lạt tháng sau.' WHERE id = 4 AND noi_dung LIKE '%?%';
UPDATE bai_viet SET noi_dung = 'Triển lãm tranh cuối tuần thật nhiều cảm hứng.'           WHERE id = 5 AND noi_dung LIKE '%?%';
UPDATE bai_viet SET noi_dung = 'Bài viết đã xóa do không còn phù hợp.'                    WHERE id = 6 AND noi_dung LIKE '%?%';

UPDATE bai_viet
SET hinh_anh = REPLACE(REPLACE(hinh_anh, 'https://cdn.amoura.local/', '/uploads/'), '.jpg', '.svg')
WHERE hinh_anh LIKE 'https://cdn.amoura.local/%';

-- 8. Repair BINH_LUAN Vietnamese text
UPDATE binh_luan SET noi_dung = 'Góc quán này đẹp quá bạn ơi!'                 WHERE id = 1 AND noi_dung LIKE '%?%';
UPDATE binh_luan SET noi_dung = 'Hôm nào rủ mình đi uống chung với nhé!'       WHERE id = 2 AND noi_dung LIKE '%?%';
UPDATE binh_luan SET noi_dung = 'Ngưỡng mộ thể lực 10km quá anh Nam ơi.'       WHERE id = 3 AND noi_dung LIKE '%?%';
UPDATE binh_luan SET noi_dung = 'Mình cũng mới tập chạy, xin bí quyết với!'    WHERE id = 4 AND noi_dung LIKE '%?%';
UPDATE binh_luan SET noi_dung = 'Tối thứ 7 mình rảnh nè Vy!'                   WHERE id = 5 AND noi_dung LIKE '%?%';
UPDATE binh_luan SET noi_dung = 'Màu sắc triển lãm nhìn rất chill luôn.'       WHERE id = 6 AND noi_dung LIKE '%?%';
UPDATE binh_luan SET noi_dung = 'Bình luận thử nghiệm trên bài viết cộng đồng.' WHERE id = 7 AND noi_dung LIKE '%?%';

-- 9. Repair BAO_CAO_VI_PHAM Vietnamese text & URLs
UPDATE bao_cao_vi_pham SET ly_do = 'Gửi tin nhắn quảng cáo spam liên tục'       WHERE id = 1 AND ly_do LIKE '%?%';
UPDATE bao_cao_vi_pham SET ly_do = 'Sử dụng hình ảnh giả mạo người nổi tiếng'   WHERE id = 2 AND ly_do LIKE '%?%';
UPDATE bao_cao_vi_pham SET ly_do = 'Nội dung bài viết có ngôn từ thiếu văn minh' WHERE id = 3 AND ly_do LIKE '%?%';
UPDATE bao_cao_vi_pham SET ly_do = 'Bình luận có dấu hiệu quấy rối'             WHERE id = 4 AND ly_do LIKE '%?%';
UPDATE bao_cao_vi_pham SET ly_do = 'Đăng tải liên kết lừa đảo ngoài hệ thống'   WHERE id = 5 AND ly_do LIKE '%?%';
UPDATE bao_cao_vi_pham SET ly_do = 'Hành vi không phù hợp trong cuộc gọi video' WHERE id = 6 AND ly_do LIKE '%?%';

UPDATE bao_cao_vi_pham
SET anh_bang_chung = REPLACE(REPLACE(anh_bang_chung, 'https://cdn.amoura.local/', '/uploads/'), '.jpg', '.svg')
WHERE anh_bang_chung LIKE 'https://cdn.amoura.local/%';
