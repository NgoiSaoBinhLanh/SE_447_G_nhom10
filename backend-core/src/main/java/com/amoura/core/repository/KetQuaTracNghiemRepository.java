package com.amoura.core.repository;

import com.amoura.core.entity.CauHoiTracNghiem;
import com.amoura.core.entity.KetQuaTracNghiem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface KetQuaTracNghiemRepository extends JpaRepository<KetQuaTracNghiem, Long> {
    Optional<KetQuaTracNghiem> findTopByIdTaiKhoanOrderByNgayThucHienDesc(Long idTaiKhoan);
    List<KetQuaTracNghiem> findByIdTaiKhoanOrderByNgayThucHienDesc(Long idTaiKhoan);
}
