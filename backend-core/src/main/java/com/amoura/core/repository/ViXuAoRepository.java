package com.amoura.core.repository;

import com.amoura.core.entity.ViXuAo;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ViXuAoRepository extends JpaRepository<ViXuAo, Long> {
    Optional<ViXuAo> findByIdTaiKhoan(Long idTaiKhoan);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM ViXuAo v WHERE v.idTaiKhoan = :userId")
    Optional<ViXuAo> findByIdTaiKhoanForUpdate(@Param("userId") Long userId);
}
