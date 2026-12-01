package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tin_nhan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TinNhan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "noi_dung", length = 2000)
    private String noiDung;

    @Column(name = "loai_tin_nhan", nullable = false, length = 50)
    private String loaiTinNhan;

    @Column(name = "trang_thai", nullable = false, length = 50)
    private String trangThai;

    @Column(name = "thoi_gian_gui", nullable = false)
    private LocalDateTime thoiGianGui;

    @Column(name = "id_tuong_hop", nullable = false)
    private Long idTuongHop;

    @Column(name = "id_nguoi_gui", nullable = false)
    private Long idNguoiGui;

    @Column(name = "id_chu_de")
    private Long idChuDe;

    @Column(name = "id_dia_diem")
    private Long idDiaDiem;

    @Column(name = "id_qua_tang")
    private Long idQuaTang;
}
