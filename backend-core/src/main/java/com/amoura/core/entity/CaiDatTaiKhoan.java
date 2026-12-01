package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cai_dat_tai_khoan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaiDatTaiKhoan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nhan_thong_bao", nullable = false)
    private Boolean nhanThongBao;

    @Column(name = "an_vi_tri", nullable = false)
    private Boolean anViTri;

    @Column(name = "id_tai_khoan", nullable = false, unique = true)
    private Long idTaiKhoan;
}
