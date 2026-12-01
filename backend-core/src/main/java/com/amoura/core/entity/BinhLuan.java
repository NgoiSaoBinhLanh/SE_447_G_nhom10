package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "binh_luan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BinhLuan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "noi_dung", nullable = false, length = 1000)
    private String noiDung;

    @Column(name = "thoi_gian", nullable = false)
    private LocalDateTime thoiGian;

    @Column(name = "id_bai_viet", nullable = false)
    private Long idBaiViet;

    @Column(name = "id_tai_khoan", nullable = false)
    private Long idTaiKhoan;
}
