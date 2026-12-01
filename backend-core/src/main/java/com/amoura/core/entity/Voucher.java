package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "voucher")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Voucher {

    @Id
    @Column(name = "id_vat_pham")
    private Long idVatPham;

    @Column(name = "ma_code", nullable = false, unique = true, length = 100)
    private String maCode;

    @Column(name = "doi_tac", length = 255)
    private String doiTac;

    @Column(name = "so_luong_con_lai", nullable = false)
    private Integer soLuongConLai;
}
