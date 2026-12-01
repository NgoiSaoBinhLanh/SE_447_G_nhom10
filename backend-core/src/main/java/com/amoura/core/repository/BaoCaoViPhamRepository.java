package com.amoura.core.repository;

import com.amoura.core.entity.BaoCaoViPham;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BaoCaoViPhamRepository extends JpaRepository<BaoCaoViPham, Long> {
    List<BaoCaoViPham> findAllByOrderByNgayBaoCaoDesc();
    List<BaoCaoViPham> findByTrangThaiOrderByNgayBaoCaoDesc(String trangThai);
    long countByTrangThai(String trangThai);
}
