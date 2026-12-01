package com.amoura.core.repository;

import com.amoura.core.entity.GiaoDich;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface GiaoDichRepository extends JpaRepository<GiaoDich, Long> {
    Optional<GiaoDich> findByMaGiaoDich(String maGiaoDich);
    List<GiaoDich> findByIdViXuAoOrderByNgayGiaoDichDesc(Long idViXuAo);

    @Query("SELECT COALESCE(SUM(g.soTien), 0) FROM GiaoDich g WHERE g.loaiGiaoDich = 'TOP_UP' AND g.trangThai = 'SUCCESS'")
    BigDecimal sumTopUpRevenue();
}
