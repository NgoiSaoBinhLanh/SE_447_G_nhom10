package com.amoura.core.repository;

import com.amoura.core.entity.LuotQuet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LuotQuetRepository extends JpaRepository<LuotQuet, Long> {
    Optional<LuotQuet> findByIdNguoiQuetAndIdNguoiNhan(Long idNguoiQuet, Long idNguoiNhan);
    boolean existsByIdNguoiQuetAndIdNguoiNhanAndIsLikeTrue(Long idNguoiQuet, Long idNguoiNhan);
}
