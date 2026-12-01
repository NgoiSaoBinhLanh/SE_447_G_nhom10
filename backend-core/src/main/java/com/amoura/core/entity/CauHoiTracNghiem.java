package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cau_hoi_trac_nghiem")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CauHoiTracNghiem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "thu_tu", nullable = false, unique = true)
    private Integer thuTu;

    @Column(name = "truc_tinh_cach", nullable = false, length = 50)
    private String trucTinhCach;

    @Column(name = "nhom", nullable = false, length = 120)
    private String nhom;

    @Column(name = "noi_dung", nullable = false, length = 1000)
    private String noiDung;

    @Column(name = "dap_an_json", nullable = false, columnDefinition = "TEXT")
    private String dapAnJson;
}
