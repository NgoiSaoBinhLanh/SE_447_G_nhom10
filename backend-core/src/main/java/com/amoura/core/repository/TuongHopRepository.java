package com.amoura.core.repository;

import com.amoura.core.entity.TuongHop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TuongHopRepository extends JpaRepository<TuongHop, Long> {

    @Query("""
        SELECT t FROM TuongHop t
        WHERE t.idNguoiDung1 = :userId OR t.idNguoiDung2 = :userId
        ORDER BY COALESCE(t.thoiGianTuongTacCuoi, t.ngayTuongHop) DESC
    """)
    List<TuongHop> findByUserId(@Param("userId") Long userId);

    @Query("""
        SELECT t FROM TuongHop t
        WHERE (t.idNguoiDung1 = :u1 AND t.idNguoiDung2 = :u2)
           OR (t.idNguoiDung1 = :u2 AND t.idNguoiDung2 = :u1)
    """)
    Optional<TuongHop> findByPair(@Param("u1") Long u1, @Param("u2") Long u2);
}
