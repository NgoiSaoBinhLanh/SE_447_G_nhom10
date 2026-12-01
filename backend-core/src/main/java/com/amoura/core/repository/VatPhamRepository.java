package com.amoura.core.repository;

import com.amoura.core.entity.VatPham;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VatPhamRepository extends JpaRepository<VatPham, Long> {
    List<VatPham> findByTrangThaiOrderByIdAsc(String trangThai);
}
