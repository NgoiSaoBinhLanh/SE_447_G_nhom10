package com.amoura.core.repository;

import com.amoura.core.entity.NhatKyQuanTri;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NhatKyQuanTriRepository extends JpaRepository<NhatKyQuanTri, Long> {
    List<NhatKyQuanTri> findTop50ByOrderByNgayTaoDesc();
}
