package com.amoura.core.repository;

import com.amoura.core.entity.BinhLuan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BinhLuanRepository extends JpaRepository<BinhLuan, Long> {
    List<BinhLuan> findByIdBaiVietOrderByThoiGianAsc(Long idBaiViet);
    long countByIdBaiViet(Long idBaiViet);
}
