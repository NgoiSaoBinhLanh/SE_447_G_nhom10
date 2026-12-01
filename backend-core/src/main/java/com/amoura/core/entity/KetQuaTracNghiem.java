package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ket_qua_trac_nghiem")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KetQuaTracNghiem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loai_tinh_cach", nullable = false, length = 50)
    private String loaiTinhCach;

    @Column(name = "diem_so")
    private Integer diemSo;

    @Column(name = "ngay_thuc_hien", nullable = false)
    private LocalDateTime ngayThucHien;

    @Column(name = "id_tai_khoan", nullable = false)
    private Long idTaiKhoan;
}
