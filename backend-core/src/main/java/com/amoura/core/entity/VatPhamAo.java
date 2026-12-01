package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vat_pham_ao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VatPhamAo {

    @Id
    @Column(name = "id_vat_pham")
    private Long idVatPham;

    @Column(name = "loai_hieu_ung", length = 100)
    private String loaiHieuUng;
}
