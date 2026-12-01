package com.amoura.core.repository;

import com.amoura.core.entity.BaiVietLuotThich;
import com.amoura.core.entity.BaiVietLuotThichId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BaiVietLuotThichRepository extends JpaRepository<BaiVietLuotThich, BaiVietLuotThichId> {
    long countByIdBaiViet(Long idBaiViet);
    boolean existsByIdBaiVietAndIdTaiKhoan(Long idBaiViet, Long idTaiKhoan);
    void deleteByIdBaiVietAndIdTaiKhoan(Long idBaiViet, Long idTaiKhoan);
}
