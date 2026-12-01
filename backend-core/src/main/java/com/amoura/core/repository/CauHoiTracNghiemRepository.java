package com.amoura.core.repository;

import com.amoura.core.entity.CauHoiTracNghiem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CauHoiTracNghiemRepository extends JpaRepository<CauHoiTracNghiem, Long> {
    List<CauHoiTracNghiem> findAllByOrderByThuTuAsc();
}
