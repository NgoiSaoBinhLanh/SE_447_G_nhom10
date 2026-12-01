package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chu_de_pha_bang")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChuDePhaBang {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "phan_loai", nullable = false, length = 100)
    private String phanLoai;

    @Column(name = "noi_dung", nullable = false, length = 500)
    private String noiDung;
}
