package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "qua_tang")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuaTang {

    @Id
    @Column(name = "id_vat_pham")
    private Long idVatPham;

    @Column(name = "hieu_ung_dong", length = 255)
    private String hieuUngDong;
}
