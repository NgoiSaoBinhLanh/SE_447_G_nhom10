package com.amoura.core.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "bao_cao_vi_pham")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaoCaoViPham {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loai_doi_tuong", nullable = false, length = 50)
    private String loaiDoiTuong;

    @Column(name = "ly_do", nullable = false, length = 1000)
    private String lyDo;

    @Column(name = "anh_bang_chung", length = 500)
    private String anhBangChung;

    @Column(name = "trang_thai", nullable = false, length = 50)
    private String trangThai;

    @Column(name = "ngay_bao_cao", nullable = false)
    private LocalDateTime ngayBaoCao;

    @Column(name = "id_doi_tuong_vi_pham")
    private Long idDoiTuongViPham;

    @Column(name = "id_nguoi_bao_cao", nullable = false)
    private Long idNguoiBaoCao;
}
