package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "luot_quet")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LuotQuet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "is_like", nullable = false)
    private Boolean isLike;

    @Column(name = "thoi_gian", nullable = false)
    private LocalDateTime thoiGian;

    @Column(name = "id_nguoi_quet", nullable = false)
    private Long idNguoiQuet;

    @Column(name = "id_nguoi_nhan", nullable = false)
    private Long idNguoiNhan;
}
