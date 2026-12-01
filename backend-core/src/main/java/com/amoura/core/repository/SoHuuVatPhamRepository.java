package com.amoura.core.repository;

import com.amoura.core.entity.SoHuuVatPham;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SoHuuVatPhamRepository extends JpaRepository<SoHuuVatPham, Long> {
    List<SoHuuVatPham> findByIdTaiKhoanOrderByNgayMuaDesc(Long idTaiKhoan);
    Optional<SoHuuVatPham> findByIdTaiKhoanAndIdVatPham(Long idTaiKhoan, Long idVatPham);
}
