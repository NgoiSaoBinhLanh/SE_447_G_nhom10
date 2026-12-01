package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "dia_diem_hen_ho")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiaDiemHenHo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_dia_diem", nullable = false, length = 255)
    private String tenDiaDiem;

    @Column(name = "dia_chi", nullable = false, length = 500)
    private String diaChi;

    @Column(name = "hinh_anh", length = 500)
    private String hinhAnh;

    @Column(name = "link_map", length = 500)
    private String linkMap;
}
