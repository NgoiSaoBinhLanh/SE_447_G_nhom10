package com.amoura.core.repository;

import com.amoura.core.entity.HoSoKyc;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HoSoKycRepository extends JpaRepository<HoSoKyc, Long> {
    Optional<HoSoKyc> findTopByIdTaiKhoanOrderByNgayGuiDesc(Long idTaiKhoan);
    List<HoSoKyc> findByTrangThaiOrderByNgayGuiAsc(String trangThai);
    List<HoSoKyc> findAllByOrderByNgayGuiDesc();
    long countByTrangThai(String trangThai);
}
