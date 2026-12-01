package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "goi_nap_xu")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoiNapXu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_goi", nullable = false, length = 255)
    private String tenGoi;

    @Column(name = "so_tien", nullable = false, precision = 18, scale = 2)
    private BigDecimal soTien;

    @Column(name = "so_xu", nullable = false)
    private Integer soXu;

    @Column(name = "bonus_xu", nullable = false)
    private Integer bonusXu;

    @Column(name = "trang_thai", nullable = false, length = 50)
    private String trangThai;
}
