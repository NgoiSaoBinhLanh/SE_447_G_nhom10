package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "bai_viet")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaiViet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "noi_dung", length = 2000)
    private String noiDung;

    @Column(name = "hinh_anh", length = 500)
    private String hinhAnh;

    @Column(name = "trang_thai", nullable = false, length = 50)
    private String trangThai;

    @Column(name = "ngay_dang", nullable = false)
    private LocalDateTime ngayDang;

    @Column(name = "id_tai_khoan", nullable = false)
    private Long idTaiKhoan;
}
