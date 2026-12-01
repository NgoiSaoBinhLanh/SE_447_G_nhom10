package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vat_pham")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VatPham {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ten_vat_pham", nullable = false, length = 255)
    private String tenVatPham;

    @Column(name = "gia_xu", nullable = false)
    private Integer giaXu;

    @Column(name = "hinh_anh", length = 500)
    private String hinhAnh;

    @Column(name = "trang_thai", nullable = false, length = 50)
    private String trangThai;
}
