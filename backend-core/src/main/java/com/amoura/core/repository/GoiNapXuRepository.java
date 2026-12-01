package com.amoura.core.repository;

import com.amoura.core.entity.GoiNapXu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GoiNapXuRepository extends JpaRepository<GoiNapXu, Long> {
    List<GoiNapXu> findByTrangThaiOrderBySoTienAsc(String trangThai);
    List<GoiNapXu> findAllByOrderBySoTienAsc();
}
