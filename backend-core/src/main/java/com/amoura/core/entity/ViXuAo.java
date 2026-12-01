package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "vi_xu_ao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ViXuAo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "so_du_xu", nullable = false)
    private Integer soDuXu;

    @Column(name = "ngay_cap_nhat_cuoi", nullable = false)
    private LocalDateTime ngayCapNhatCuoi;

    @Column(name = "id_tai_khoan", nullable = false, unique = true)
    private Long idTaiKhoan;
}
