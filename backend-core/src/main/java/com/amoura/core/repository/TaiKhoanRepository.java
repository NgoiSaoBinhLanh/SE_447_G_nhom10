package com.amoura.core.repository;

import com.amoura.core.entity.TaiKhoan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TaiKhoanRepository extends JpaRepository<TaiKhoan, Long> {
    Optional<TaiKhoan> findByEmailIgnoreCase(String email);
    Optional<TaiKhoan> findBySoDienThoai(String soDienThoai);

    @Query("SELECT t FROM TaiKhoan t WHERE LOWER(t.email) = LOWER(:identifier) OR t.soDienThoai = :identifier")
    Optional<TaiKhoan> findByEmailOrPhone(@Param("identifier") String identifier);

    @Query("""
        SELECT t FROM TaiKhoan t
        LEFT JOIN HoSoNguoiDung h ON h.idTaiKhoan = t.id
        WHERE (:status IS NULL OR t.trangThai = :status)
          AND (:keyword IS NULL OR LOWER(t.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(COALESCE(h.hoTen, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
        ORDER BY t.ngayTao DESC
    """)
    Page<TaiKhoan> searchAdminUsers(@Param("status") String status, @Param("keyword") String keyword, Pageable pageable);

    long countByTrangThai(String trangThai);
}
