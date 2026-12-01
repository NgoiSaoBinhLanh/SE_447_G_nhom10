package com.amoura.core.entity;

import lombok.*;

import java.io.Serializable;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class BaiVietLuotThichId implements Serializable {
    private Long idBaiViet;
    private Long idTaiKhoan;
}
