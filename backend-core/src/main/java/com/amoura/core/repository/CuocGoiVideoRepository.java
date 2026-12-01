package com.amoura.core.repository;

import com.amoura.core.entity.CuocGoiVideo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CuocGoiVideoRepository extends JpaRepository<CuocGoiVideo, Long> {
    List<CuocGoiVideo> findByIdTuongHopOrderByThoiGianBatDauDesc(Long idTuongHop);
}
