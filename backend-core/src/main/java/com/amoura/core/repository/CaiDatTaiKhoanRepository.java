package com.amoura.core.repository;

import com.amoura.core.entity.CaiDatTaiKhoan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CaiDatTaiKhoanRepository extends JpaRepository<CaiDatTaiKhoan, Long> {
    Optional<CaiDatTaiKhoan> findByIdTaiKhoan(Long idTaiKhoan);
}
