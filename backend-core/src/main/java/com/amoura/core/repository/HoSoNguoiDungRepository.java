package com.amoura.core.repository;

import com.amoura.core.entity.HoSoNguoiDung;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HoSoNguoiDungRepository extends JpaRepository<HoSoNguoiDung, Long> {

    @Query("""
        SELECT h FROM HoSoNguoiDung h
        JOIN TaiKhoan t ON t.id = h.idTaiKhoan
        WHERE t.trangThai = 'ACTIVE'
          AND t.vaiTro = 'USER'
          AND h.idTaiKhoan <> :currentUserId
          AND h.idTaiKhoan NOT IN (
              SELECT l.idNguoiNhan FROM LuotQuet l WHERE l.idNguoiQuet = :currentUserId
          )
        ORDER BY h.idTaiKhoan ASC
    """)
    List<HoSoNguoiDung> findDiscoveryCandidates(@Param("currentUserId") Long currentUserId);
}
