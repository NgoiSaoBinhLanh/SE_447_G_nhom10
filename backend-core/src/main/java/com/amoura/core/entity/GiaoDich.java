package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "giao_dich")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GiaoDich {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ma_giao_dich", nullable = false, unique = true, length = 100)
    private String maGiaoDich;

    @Column(name = "so_tien", nullable = false, precision = 18, scale = 2)
    private BigDecimal soTien;

    @Column(name = "so_xu", nullable = false)
    private Integer soXu;

    @Column(name = "loai_giao_dich", nullable = false, length = 50)
    private String loaiGiaoDich;

    @Column(name = "trang_thai", nullable = false, length = 50)
    private String trangThai;

    @Column(name = "ngay_giao_dich", nullable = false)
    private LocalDateTime ngayGiaoDich;

    @Column(name = "id_vi_xu_ao", nullable = false)
    private Long idViXuAo;
}
