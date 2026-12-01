package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "so_huu_vat_pham")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SoHuuVatPham {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "so_luong", nullable = false)
    private Integer soLuong;

    @Column(name = "ngay_mua", nullable = false)
    private LocalDateTime ngayMua;

    @Column(name = "trang_thai_su_dung", nullable = false, length = 50)
    private String trangThaiSuDung;

    @Column(name = "id_tai_khoan", nullable = false)
    private Long idTaiKhoan;

    @Column(name = "id_vat_pham", nullable = false)
    private Long idVatPham;
}
