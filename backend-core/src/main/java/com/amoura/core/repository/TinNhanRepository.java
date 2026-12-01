package com.amoura.core.repository;

import com.amoura.core.entity.TinNhan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TinNhanRepository extends JpaRepository<TinNhan, Long> {
    List<TinNhan> findByIdTuongHopOrderByThoiGianGuiAsc(Long idTuongHop);
    List<TinNhan> findByIdTuongHopAndIdNguoiGuiNotAndTrangThaiNot(Long idTuongHop, Long idNguoiGui, String trangThai);
}
