package com.amoura.core.repository;

import com.amoura.core.entity.BaiViet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BaiVietRepository extends JpaRepository<BaiViet, Long> {

    List<BaiViet> findByIdTaiKhoanAndTrangThaiNotOrderByNgayDangDesc(Long idTaiKhoan, String excludedStatus);

    @Query("""
        SELECT b FROM BaiViet b
        WHERE b.trangThai <> 'DELETED'
          AND (
              b.trangThai = 'PUBLIC'
              OR b.idTaiKhoan = :userId
              OR (b.trangThai = 'FRIENDS' AND b.idTaiKhoan IN :friendIds)
          )
        ORDER BY b.ngayDang DESC
    """)
    List<BaiViet> findFeedPosts(@Param("userId") Long userId, @Param("friendIds") List<Long> friendIds);

    List<BaiViet> findByTrangThaiNotOrderByNgayDangDesc(String excludedStatus);
}
