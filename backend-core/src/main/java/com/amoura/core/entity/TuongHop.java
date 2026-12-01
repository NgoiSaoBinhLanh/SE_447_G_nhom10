package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tuong_hop")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TuongHop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "id_nguoi_dung_1", nullable = false)
    private Long idNguoiDung1;

    @Column(name = "id_nguoi_dung_2", nullable = false)
    private Long idNguoiDung2;

    @Column(name = "ngay_tuong_hop", nullable = false)
    private LocalDateTime ngayTuongHop;

    @Column(name = "so_ngay_chuoi", nullable = false)
    private Integer soNgayChuoi;

    @Column(name = "thoi_gian_tuong_tac_cuoi")
    private LocalDateTime thoiGianTuongTacCuoi;
}
