-- Amoura Idempotent Seed Data (PostgreSQL 16 + PostGIS 3.4)
-- Covers all 21 tables from docs/database.docx (>= 5 rows per table)
-- Default passwords:
--   ADMIN (admin@amoura.vn): Admin@123
--   USER  (*@amoura.vn):     Amoura@123

BEGIN;

-- 1. TAI_KHOAN (8 rows)
INSERT INTO tai_khoan (id, email, so_dien_thoai, mat_khau_hash, vai_tro, trang_thai, ngay_tao) VALUES
(1, 'admin@amoura.vn',    '0901000001', '$2a$10$5EI.IRUPXrYW/epN.HNeAePtolRbUgasNwjG5Q.hMhGIusvK/.VNG', 'ADMIN', 'ACTIVE', '2026-10-01 08:00:00'),
(2, 'minhanh@amoura.vn',  '0901000002', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'ACTIVE', '2026-10-02 09:15:00'),
(3, 'hoangnam@amoura.vn', '0901000003', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'ACTIVE', '2026-10-03 10:30:00'),
(4, 'thaovy@amoura.vn',   '0901000004', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'ACTIVE', '2026-10-04 11:45:00'),
(5, 'quocbao@amoura.vn',  '0901000005', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'ACTIVE', '2026-10-05 14:20:00'),
(6, 'ngoclinh@amoura.vn', '0901000006', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'ACTIVE', '2026-10-06 16:00:00'),
(7, 'tuananh@amoura.vn',  '0901000007', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'ACTIVE', '2026-10-07 18:10:00'),
(8, 'spamuser@amoura.vn', '0901000008', '$2a$10$vdMwP2qbd2XV8v4t5N7epOWqsjS5d6avJtHx84BOh1tltLrfBEvKq', 'USER',  'BANNED', '2026-10-08 20:00:00')
ON CONFLICT (id) DO NOTHING;

-- 2. CAI_DAT_TAI_KHOAN (8 rows)
INSERT INTO cai_dat_tai_khoan (id, nhan_thong_bao, an_vi_tri, id_tai_khoan) VALUES
(1, TRUE,  TRUE,  1),
(2, TRUE,  FALSE, 2),
(3, TRUE,  FALSE, 3),
(4, TRUE,  FALSE, 4),
(5, FALSE, FALSE, 5),
(6, TRUE,  TRUE,  6),
(7, TRUE,  FALSE, 7),
(8, FALSE, TRUE,  8)
ON CONFLICT (id) DO NOTHING;

-- 3. HO_SO_NGUOI_DUNG (8 rows)
INSERT INTO ho_so_nguoi_dung (id_tai_khoan, ho_ten, ngay_sinh, gioi_tinh, anh_dai_dien, tieu_su, so_thich, trang_thai_kyc, toa_do_lat, toa_do_lng) VALUES
(1, 'Quản Trị Viên Amoura', '1996-01-15', 'OTHER',  '/uploads/avatars/admin.svg',    'Tài khoản điều hành và kiểm duyệt hệ thống Amoura.',         'Công nghệ,Đọc sách',                 'VERIFIED',   10.77688900, 106.70080600),
(2, 'Nguyễn Minh Anh',      '2001-05-12', 'FEMALE', '/uploads/avatars/minhanh.svg',  'Thích cà phê sáng, chụp ảnh film và đi bộ cuối tuần.',       'Cà phê,Nhiếp ảnh,Du lịch',           'VERIFIED',   10.77978500, 106.69901800),
(3, 'Trần Hoàng Nam',       '1999-09-23', 'MALE',   '/uploads/avatars/hoangnam.svg', 'Kỹ sư phần mềm yêu âm nhạc indie và chạy bộ.',               'Âm nhạc,Chạy bộ,Lập trình',          'VERIFIED',   10.78245000, 106.69512000),
(4, 'Lê Thảo Vy',           '2002-02-14', 'FEMALE', '/uploads/avatars/thaovy.svg',   'Mê mèo, thích nấu ăn và xem phim rạp mỗi tối thứ sáu.',      'Nấu ăn,Phim ảnh,Thú cưng',           'VERIFIED',   10.77123000, 106.70456000),
(5, 'Phạm Quốc Bảo',        '2000-11-08', 'MALE',   '/uploads/avatars/quocbao.svg',  'Tìm một người cùng chia sẻ những chuyến trekking Đà Lạt.',   'Trekking,Cắm trại,Bóng đá',          'PENDING',    10.79012000, 106.68890000),
(6, 'Võ Ngọc Linh',         '2001-08-30', 'FEMALE', '/uploads/avatars/ngoclinh.svg', 'Designer yêu nghệ thuật, trà sữa ít đường và triển lãm.',    'Thiết kế,Hội họa,Trà sữa',           'VERIFIED',   10.76890000, 106.68210000),
(7, 'Đặng Tuấn Anh',        '1998-12-05', 'MALE',   '/uploads/avatars/tuananh.svg',  'Thích khám phá quán ăn ngon quanh Sài Gòn.',                 'Ẩm thực,Gym,Xe máy',                 'UNVERIFIED', 10.80120000, 106.71150000),
(8, 'Tài Khoản Vi Phạm',    '1997-04-01', 'MALE',   '/uploads/avatars/default.svg',  'Tài khoản đã bị khóa do vi phạm tiêu chuẩn cộng đồng.',      'Khác',                               'UNVERIFIED', 10.75000000, 106.66000000)
ON CONFLICT (id_tai_khoan) DO NOTHING;

-- 4. HO_SO_KYC (6 rows)
INSERT INTO ho_so_kyc (id, anh_cccd, anh_selfie, trang_thai, ngay_gui, ly_do_tu_choi, id_tai_khoan) VALUES
(1, '/uploads/kyc/cccd_2.svg', '/uploads/kyc/selfie_2.svg', 'APPROVED', '2026-10-02 10:00:00', NULL,                                   2),
(2, '/uploads/kyc/cccd_3.svg', '/uploads/kyc/selfie_3.svg', 'APPROVED', '2026-10-03 11:00:00', NULL,                                   3),
(3, '/uploads/kyc/cccd_4.svg', '/uploads/kyc/selfie_4.svg', 'APPROVED', '2026-10-04 12:15:00', NULL,                                   4),
(4, '/uploads/kyc/cccd_5.svg', '/uploads/kyc/selfie_5.svg', 'PENDING',  '2026-10-05 15:00:00', NULL,                                   5),
(5, '/uploads/kyc/cccd_6.svg', '/uploads/kyc/selfie_6.svg', 'APPROVED', '2026-10-06 16:45:00', NULL,                                   6),
(6, '/uploads/kyc/cccd_7.svg', '/uploads/kyc/selfie_7.svg', 'REJECTED', '2026-10-07 19:00:00', 'Ảnh CCCD bị mờ góc, vui lòng chụp lại', 7)
ON CONFLICT (id) DO NOTHING;

-- 5. KET_QUA_TRAC_NGHIEM (6 rows)
INSERT INTO ket_qua_trac_nghiem (id, loai_tinh_cach, diem_so, ngay_thuc_hien, id_tai_khoan) VALUES
(1, 'ENFP', 88, '2026-10-02 12:00:00', 2),
(2, 'INTJ', 91, '2026-10-03 13:00:00', 3),
(3, 'INFJ', 85, '2026-10-04 14:30:00', 4),
(4, 'ESTP', 79, '2026-10-05 16:00:00', 5),
(5, 'ISFP', 93, '2026-10-06 17:30:00', 6),
(6, 'ENTP', 82, '2026-10-07 20:15:00', 7)
ON CONFLICT (id) DO NOTHING;

-- 6. CHU_DE_PHA_BANG (6 rows)
INSERT INTO chu_de_pha_bang (id, phan_loai, noi_dung) VALUES
(1, 'Lãng mạn',  'Nếu được đi bất kỳ đâu vào cuối tuần này cùng nhau, bạn chọn biển hay núi?'),
(2, 'Hài hước',  'Món ăn kỳ lạ nhất bạn từng thử nhưng lại thấy ngon bất ngờ là gì?'),
(3, 'Âm nhạc',   'Bài hát nào bạn có thể nghe lặp lại cả ngày không chán?'),
(4, 'Du lịch',   'Kỷ niệm đáng nhớ nhất trong chuyến đi gần đây của bạn là gì?'),
(5, 'Ẩm thực',   'Quán cà phê hoặc quán ăn tủ của bạn ở thành phố này nằm ở đâu?'),
(6, 'Thể thao',  'Bạn thích vận động ngoài trời kiểu chạy bộ hay bộ môn trong nhà hơn?')
ON CONFLICT (id) DO NOTHING;

-- 7. DIA_DIEM_HEN_HO (6 rows)
INSERT INTO dia_diem_hen_ho (id, ten_dia_diem, dia_chi, hinh_anh, link_map) VALUES
(1, 'The Workshop Coffee',      '27 Ngô Đức Kế, Bến Nghé, Quận 1, TP.HCM',       '/uploads/places/workshop.svg',  'https://maps.google.com/?q=10.7745,106.7052'),
(2, 'Pizza 4P''s Bến Thành',    '8 Thủ Khoa Huân, Bến Thành, Quận 1, TP.HCM',    '/uploads/places/pizza4ps.svg',  'https://maps.google.com/?q=10.7731,106.6983'),
(3, 'Công viên Bến Bạch Đằng',  'Tôn Đức Thắng, Bến Nghé, Quận 1, TP.HCM',       '/uploads/places/bachdang.svg',  'https://maps.google.com/?q=10.7738,106.7069'),
(4, 'L''Usine Lê Lợi',          '70B Lê Lợi, Bến Thành, Quận 1, TP.HCM',         '/uploads/places/lusine.svg',    'https://maps.google.com/?q=10.7728,106.7001'),
(5, 'Đài quan sát Landmark 81', '720A Điện Biên Phủ, Bình Thạnh, TP.HCM',        '/uploads/places/landmark.svg',  'https://maps.google.com/?q=10.7950,106.7218'),
(6, 'Rạp CGV Vincom Đồng Khởi', '72 Lê Thánh Tôn, Bến Nghé, Quận 1, TP.HCM',     '/uploads/places/cgv.svg',       'https://maps.google.com/?q=10.7782,106.7019')
ON CONFLICT (id) DO NOTHING;

-- 8. VI_XU_AO (8 rows)
INSERT INTO vi_xu_ao (id, so_du_xu, ngay_cap_nhat_cuoi, id_tai_khoan) VALUES
(1, 9999, '2026-10-15 10:00:00', 1),
(2, 1200, '2026-10-15 11:00:00', 2),
(3, 850,  '2026-10-15 12:00:00', 3),
(4, 500,  '2026-10-15 13:00:00', 4),
(5, 300,  '2026-10-15 14:00:00', 5),
(6, 1500, '2026-10-15 15:00:00', 6),
(7, 100,  '2026-10-15 16:00:00', 7),
(8, 0,    '2026-10-15 17:00:00', 8)
ON CONFLICT (id) DO NOTHING;

-- 9. GIAO_DICH (8 rows)
INSERT INTO giao_dich (id, ma_giao_dich, so_tien, so_xu, loai_giao_dich, trang_thai, ngay_giao_dich, id_vi_xu_ao) VALUES
(1, 'TXN_20261010_0001', 200000.00,  1000, 'TOP_UP', 'SUCCESS', '2026-10-10 09:00:00', 2),
(2, 'TXN_20261010_0002', 500000.00,  2500, 'TOP_UP', 'SUCCESS', '2026-10-10 10:00:00', 3),
(3, 'TXN_20261011_0003',      0.00,  -150, 'SPEND',  'SUCCESS', '2026-10-11 11:30:00', 3),
(4, 'TXN_20261011_0004', 100000.00,   500, 'TOP_UP', 'SUCCESS', '2026-10-11 14:00:00', 4),
(5, 'TXN_20261012_0005', 100000.00,   500, 'TOP_UP', 'PENDING', '2026-10-12 15:20:00', 5),
(6, 'TXN_20261012_0006', 300000.00,  1500, 'TOP_UP', 'SUCCESS', '2026-10-12 16:40:00', 6),
(7, 'TXN_20261013_0007',  50000.00,   250, 'TOP_UP', 'FAILED',  '2026-10-13 18:00:00', 7),
(8, 'TXN_20261014_0008',      0.00,  -200, 'SPEND',  'SUCCESS', '2026-10-14 19:10:00', 2)
ON CONFLICT (id) DO NOTHING;

-- 10. VAT_PHAM (13 rows: 1..6 Voucher, 7..8 Virtual Border/Badge, 9..13 Gift)
INSERT INTO vat_pham (id, ten_vat_pham, gia_xu, hinh_anh, trang_thai) VALUES
(1,  'Voucher Highlands Coffee 50K',      250, '/uploads/items/v_highlands.svg',  'ACTIVE'),
(2,  'Voucher Vé xem phim CGV 2D',        450, '/uploads/items/v_cgv.svg',        'ACTIVE'),
(3,  'Voucher ShopeeFood Giảm 40K',       200, '/uploads/items/v_shopeefood.svg', 'ACTIVE'),
(4,  'Voucher The Coffee House Mua 1 Tặng 1', 300, '/uploads/items/v_tch.svg',    'ACTIVE'),
(5,  'Voucher Katinat Size L',            220, '/uploads/items/v_katinat.svg',    'ACTIVE'),
(6,  'Voucher Pizza 4P''s Giảm 100K',     600, '/uploads/items/v_4ps.svg',        'INACTIVE'),
(7,  'Khung Avatar Hoa Anh Đào',          150, '/uploads/items/border_sakura.svg','ACTIVE'),
(8,  'Huy Hiệu Cupid Vàng',               200, '/uploads/items/badge_cupid.svg',  'ACTIVE'),
(9,  'Hoa Hồng Pha Lê',                   100, '/uploads/items/gift_rose.svg',    'ACTIVE'),
(10, 'Trái Tim Lấp Lánh',                 150, '/uploads/items/gift_heart.svg',   'ACTIVE'),
(11, 'Gấu Bông Amoura',                   300, '/uploads/items/gift_bear.svg',    'ACTIVE'),
(12, 'Pháo Hoa Đêm Tỏ Tình',              500, '/uploads/items/gift_firework.svg','ACTIVE'),
(13, 'Cặp Cốc Trà Sữa Đôi',               120, '/uploads/items/gift_milktea.svg', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 11. VOUCHER (6 rows)
INSERT INTO voucher (id_vat_pham, ma_code, doi_tac, so_luong_con_lai) VALUES
(1, 'AMOURA-HL50K',   'Highlands Coffee',  50),
(2, 'AMOURA-CGV2D',   'CGV Cinemas',       30),
(3, 'AMOURA-SF40K',   'ShopeeFood',        80),
(4, 'AMOURA-TCHB1G1', 'The Coffee House',  40),
(5, 'AMOURA-KTN2026', 'Katinat Saigon',    60),
(6, 'AMOURA-4PS100K', 'Pizza 4P''s',        0)
ON CONFLICT (id_vat_pham) DO NOTHING;

-- 12. VAT_PHAM_AO (7 rows: 7..13)
INSERT INTO vat_pham_ao (id_vat_pham, loai_hieu_ung) VALUES
(7,  'BORDER'),
(8,  'BADGE'),
(9,  'GIFT'),
(10, 'GIFT'),
(11, 'GIFT'),
(12, 'GIFT'),
(13, 'GIFT')
ON CONFLICT (id_vat_pham) DO NOTHING;

-- 13. QUA_TANG (5 rows: 9..13)
INSERT INTO qua_tang (id_vat_pham, hieu_ung_dong) VALUES
(9,  'lottie/rose_bloom.json'),
(10, 'lottie/sparkling_heart.json'),
(11, 'lottie/amoura_teddy.json'),
(12, 'lottie/confession_fireworks.json'),
(13, 'lottie/milktea_cheers.json')
ON CONFLICT (id_vat_pham) DO NOTHING;

-- 14. TUONG_HOP (6 rows)
INSERT INTO tuong_hop (id, id_nguoi_dung_1, id_nguoi_dung_2, ngay_tuong_hop, so_ngay_chuoi, thoi_gian_tuong_tac_cuoi) VALUES
(1, 2, 3, '2026-10-10 20:00:00', 12, '2026-10-22 21:30:00'),
(2, 2, 5, '2026-10-12 18:30:00',  4, '2026-10-16 19:45:00'),
(3, 3, 4, '2026-10-13 09:15:00',  7, '2026-10-20 22:10:00'),
(4, 4, 7, '2026-10-14 14:00:00',  1, '2026-10-15 10:00:00'),
(5, 5, 6, '2026-10-15 21:00:00',  0, NULL),
(6, 6, 7, '2026-10-16 11:20:00',  3, '2026-10-19 16:05:00')
ON CONFLICT (id) DO NOTHING;

-- 15. LUOT_QUET (8 rows)
INSERT INTO luot_quet (id, is_like, thoi_gian, id_nguoi_quet, id_nguoi_nhan) VALUES
(1, TRUE,  '2026-10-10 19:50:00', 2, 3),
(2, TRUE,  '2026-10-10 20:00:00', 3, 2),
(3, FALSE, '2026-10-11 08:30:00', 2, 7),
(4, TRUE,  '2026-10-12 18:00:00', 2, 5),
(5, TRUE,  '2026-10-12 18:30:00', 5, 2),
(6, TRUE,  '2026-10-13 09:00:00', 3, 4),
(7, TRUE,  '2026-10-13 09:15:00', 4, 3),
(8, FALSE, '2026-10-14 15:00:00', 6, 8)
ON CONFLICT (id) DO NOTHING;

-- 16. CUOC_GOI_VIDEO (6 rows)
INSERT INTO cuoc_goi_video (id, thoi_gian_bat_dau, thoi_gian_ket_thuc, trang_thai, id_tuong_hop) VALUES
(1, '2026-10-15 21:00:00', '2026-10-15 21:25:00', 'COMPLETED', 1),
(2, '2026-10-16 20:00:00', NULL,                  'MISSED',    1),
(3, '2026-10-17 19:30:00', '2026-10-17 19:45:00', 'COMPLETED', 2),
(4, '2026-10-18 22:00:00', NULL,                  'REJECTED',  3),
(5, '2026-10-19 20:15:00', '2026-10-19 20:40:00', 'COMPLETED', 3),
(6, '2026-10-20 21:10:00', NULL,                  'ONGOING',   6)
ON CONFLICT (id) DO NOTHING;

-- 17. TIN_NHAN (10 rows)
INSERT INTO tin_nhan (id, noi_dung, loai_tin_nhan, trang_thai, thoi_gian_gui, id_tuong_hop, id_nguoi_gui, id_chu_de, id_dia_diem, id_qua_tang) VALUES
(1,  'Chào Nam, rất vui được tương hợp với bạn!',                   'TEXT',        'READ',      '2026-10-10 20:05:00', 1, 2, NULL, NULL, NULL),
(2,  'Chào Minh Anh! Cuối tuần này bạn chọn biển hay núi?',         'ICEBREAKER',  'READ',      '2026-10-10 20:07:00', 1, 3, 1,    NULL, NULL),
(3,  'Mình thích đi biển hơn, còn gợi ý quán cà phê này nè:',       'DATE_PLACE',  'READ',      '2026-10-10 20:10:00', 1, 2, NULL, 1,    NULL),
(4,  'Tặng bạn một bông hoa hồng pha lê làm quen nhé!',             'SYSTEM_GIFT', 'READ',      '2026-10-10 20:12:00', 1, 3, NULL, NULL, 9),
(5,  '/uploads/chat/coffee_photo.svg',                                'IMAGE',       'DELIVERED', '2026-10-16 19:45:00', 2, 2, NULL, NULL, NULL),
(6,  'Tối nay mình đi ăn Pizza 4P''s không?',                       'DATE_PLACE',  'READ',      '2026-10-18 18:00:00', 3, 3, NULL, 2,    NULL),
(7,  'Tặng bạn gấu bông Amoura nè!',                                'SYSTEM_GIFT', 'READ',      '2026-10-18 18:05:00', 3, 4, NULL, NULL, 11),
(8,  'Tin nhắn đã thu hồi',                                         'TEXT',        'REVOKED',   '2026-10-15 10:00:00', 4, 7, NULL, NULL, NULL),
(9,  'Món ăn kỳ lạ nhất bạn từng thử là gì?',                       'ICEBREAKER',  'SENT',      '2026-10-19 16:05:00', 6, 6, 2,    NULL, NULL),
(10, 'Hẹn gặp bạn ở Landmark 81 cuối tuần nhé!',                    'DATE_PLACE',  'DELIVERED', '2026-10-22 21:30:00', 1, 3, NULL, 5,    NULL)
ON CONFLICT (id) DO NOTHING;

-- 18. SO_HUU_VAT_PHAM (7 rows)
INSERT INTO so_huu_vat_pham (id, so_luong, ngay_mua, trang_thai_su_dung, id_tai_khoan, id_vat_pham) VALUES
(1, 1, '2026-10-10 10:30:00', 'IN_USE',       2, 7),
(2, 2, '2026-10-10 11:00:00', 'CONSUMED',     3, 9),
(3, 1, '2026-10-11 14:30:00', 'IN_INVENTORY', 2, 1),
(4, 1, '2026-10-12 16:00:00', 'IN_USE',       4, 8),
(5, 1, '2026-10-13 09:00:00', 'CONSUMED',     4, 11),
(6, 1, '2026-10-14 18:00:00', 'EXPIRED',      6, 3),
(7, 3, '2026-10-15 12:00:00', 'IN_INVENTORY', 6, 10)
ON CONFLICT (id) DO NOTHING;

-- 19. BAI_VIET (6 rows)
INSERT INTO bai_viet (id, noi_dung, hinh_anh, trang_thai, ngay_dang, id_tai_khoan) VALUES
(1, 'Một buổi sáng bình yên với ly cà phê sữa đá ở Quận 1.',        '/uploads/posts/p1.svg', 'PUBLIC',  '2026-10-11 08:30:00', 2),
(2, 'Vừa hoàn thành 10km chạy bộ sáng Chủ Nhật cùng hội bạn!',       '/uploads/posts/p2.svg', 'PUBLIC',  '2026-10-12 07:15:00', 3),
(3, 'Cuối tuần này có ai muốn đi xem phim CGV không nhỉ?',          NULL,                    'FRIENDS', '2026-10-13 19:00:00', 4),
(4, 'Nhật ký chuẩn bị đồ cho chuyến săn mây Đà Lạt tháng sau.',     '/uploads/posts/p4.svg', 'PRIVATE', '2026-10-14 21:00:00', 5),
(5, 'Triển lãm tranh cuối tuần thật nhiều cảm hứng.',               '/uploads/posts/p5.svg', 'PUBLIC',  '2026-10-15 16:30:00', 6),
(6, 'Bài viết đã xóa do không còn phù hợp.',                        NULL,                    'DELETED', '2026-10-16 10:00:00', 7)
ON CONFLICT (id) DO NOTHING;

-- 20. BINH_LUAN (7 rows)
INSERT INTO binh_luan (id, noi_dung, thoi_gian, id_bai_viet, id_tai_khoan) VALUES
(1, 'Góc quán này đẹp quá bạn ơi!',                 '2026-10-11 09:00:00', 1, 3),
(2, 'Hôm nào rủ mình đi uống chung với nhé!',       '2026-10-11 09:15:00', 1, 4),
(3, 'Ngưỡng mộ thể lực 10km quá anh Nam ơi.',       '2026-10-12 08:00:00', 2, 2),
(4, 'Mình cũng mới tập chạy, xin bí quyết với!',    '2026-10-12 08:45:00', 2, 6),
(5, 'Tối thứ 7 mình rảnh nè Vy!',                   '2026-10-13 19:20:00', 3, 3),
(6, 'Màu sắc triển lãm nhìn rất chill luôn.',       '2026-10-15 17:00:00', 5, 2),
(7, 'Bình luận thử nghiệm trên bài viết cộng đồng.', '2026-10-15 18:10:00', 5, 7)
ON CONFLICT (id) DO NOTHING;

-- 21. BAO_CAO_VI_PHAM (6 rows)
INSERT INTO bao_cao_vi_pham (id, loai_doi_tuong, ly_do, anh_bang_chung, trang_thai, ngay_bao_cao, id_doi_tuong_vi_pham, id_nguoi_bao_cao) VALUES
(1, 'USER',    'Gửi tin nhắn quảng cáo spam liên tục',        '/uploads/reports/r1.svg', 'RESOLVED', '2026-10-14 15:30:00', 8, 6),
(2, 'USER',    'Sử dụng hình ảnh giả mạo người nổi tiếng',    '/uploads/reports/r2.svg', 'REVIEWED', '2026-10-15 10:00:00', 8, 2),
(3, 'POST',    'Nội dung bài viết có ngôn từ thiếu văn minh', NULL,                      'REJECTED', '2026-10-16 11:20:00', 6, 3),
(4, 'COMMENT', 'Bình luận có dấu hiệu quấy rối',              '/uploads/reports/r4.svg', 'PENDING',  '2026-10-17 14:05:00', 7, 4),
(5, 'POST',    'Đăng tải liên kết lừa đảo ngoài hệ thống',    '/uploads/reports/r5.svg', 'PENDING',  '2026-10-18 16:40:00', 6, 5),
(6, 'USER',    'Hành vi không phù hợp trong cuộc gọi video',  NULL,                      'REVIEWED', '2026-10-19 20:15:00', 7, 4)
ON CONFLICT (id) DO NOTHING;

-- Sync PostgreSQL IDENTITY sequences so subsequent inserts start cleanly after seeded IDs
SELECT setval(pg_get_serial_sequence('tai_khoan', 'id'),           COALESCE((SELECT MAX(id) FROM tai_khoan), 1), true);
SELECT setval(pg_get_serial_sequence('cai_dat_tai_khoan', 'id'),   COALESCE((SELECT MAX(id) FROM cai_dat_tai_khoan), 1), true);
SELECT setval(pg_get_serial_sequence('ho_so_kyc', 'id'),           COALESCE((SELECT MAX(id) FROM ho_so_kyc), 1), true);
SELECT setval(pg_get_serial_sequence('ket_qua_trac_nghiem', 'id'), COALESCE((SELECT MAX(id) FROM ket_qua_trac_nghiem), 1), true);
SELECT setval(pg_get_serial_sequence('tuong_hop', 'id'),           COALESCE((SELECT MAX(id) FROM tuong_hop), 1), true);
SELECT setval(pg_get_serial_sequence('luot_quet', 'id'),           COALESCE((SELECT MAX(id) FROM luot_quet), 1), true);
SELECT setval(pg_get_serial_sequence('cuoc_goi_video', 'id'),      COALESCE((SELECT MAX(id) FROM cuoc_goi_video), 1), true);
SELECT setval(pg_get_serial_sequence('chu_de_pha_bang', 'id'),     COALESCE((SELECT MAX(id) FROM chu_de_pha_bang), 1), true);
SELECT setval(pg_get_serial_sequence('dia_diem_hen_ho', 'id'),     COALESCE((SELECT MAX(id) FROM dia_diem_hen_ho), 1), true);
SELECT setval(pg_get_serial_sequence('vi_xu_ao', 'id'),            COALESCE((SELECT MAX(id) FROM vi_xu_ao), 1), true);
SELECT setval(pg_get_serial_sequence('giao_dich', 'id'),           COALESCE((SELECT MAX(id) FROM giao_dich), 1), true);
SELECT setval(pg_get_serial_sequence('vat_pham', 'id'),            COALESCE((SELECT MAX(id) FROM vat_pham), 1), true);
SELECT setval(pg_get_serial_sequence('tin_nhan', 'id'),            COALESCE((SELECT MAX(id) FROM tin_nhan), 1), true);
SELECT setval(pg_get_serial_sequence('so_huu_vat_pham', 'id'),     COALESCE((SELECT MAX(id) FROM so_huu_vat_pham), 1), true);
SELECT setval(pg_get_serial_sequence('bai_viet', 'id'),            COALESCE((SELECT MAX(id) FROM bai_viet), 1), true);
SELECT setval(pg_get_serial_sequence('binh_luan', 'id'),           COALESCE((SELECT MAX(id) FROM binh_luan), 1), true);
SELECT setval(pg_get_serial_sequence('bao_cao_vi_pham', 'id'),     COALESCE((SELECT MAX(id) FROM bao_cao_vi_pham), 1), true);

COMMIT;
