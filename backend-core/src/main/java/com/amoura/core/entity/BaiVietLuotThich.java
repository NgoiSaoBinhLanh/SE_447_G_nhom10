package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "bai_viet_luot_thich")
@IdClass(BaiVietLuotThichId.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaiVietLuotThich {

    @Id
    @Column(name = "id_bai_viet")
    private Long idBaiViet;

    @Id
    @Column(name = "id_tai_khoan")
    private Long idTaiKhoan;

    @Column(name = "ngay_tao", nullable = false)
    private LocalDateTime ngayTao;
}
