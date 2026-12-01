package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "ho_so_nguoi_dung")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HoSoNguoiDung {

    @Id
    @Column(name = "id_tai_khoan")
    private Long idTaiKhoan;

    @Column(name = "ho_ten", nullable = false, length = 255)
    private String hoTen;

    @Column(name = "ngay_sinh", nullable = false)
    private LocalDate ngaySinh;

    @Column(name = "gioi_tinh", nullable = false, length = 20)
    private String gioiTinh;

    @Column(name = "anh_dai_dien", length = 500)
    private String anhDaiDien;

    @Column(name = "tieu_su", length = 1000)
    private String tieuSu;

    @Column(name = "so_thich", length = 500)
    private String soThich;

    @Column(name = "trang_thai_kyc", nullable = false, length = 50)
    private String trangThaiKyc;

    @Column(name = "toa_do_lat", precision = 10, scale = 8)
    private BigDecimal toaDoLat;

    @Column(name = "toa_do_lng", precision = 11, scale = 8)
    private BigDecimal toaDoLng;
}
