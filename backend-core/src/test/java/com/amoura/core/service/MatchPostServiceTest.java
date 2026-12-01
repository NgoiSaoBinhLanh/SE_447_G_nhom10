package com.amoura.core.service;

import com.amoura.core.dto.MatchDtos.*;
import com.amoura.core.dto.PostDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MatchPostServiceTest {

    @Mock private HoSoNguoiDungRepository hoSoRepository;
    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private CaiDatTaiKhoanRepository caiDatRepository;
    @Mock private KetQuaTracNghiemRepository quizRepository;
    @Mock private LuotQuetRepository luotQuetRepository;
    @Mock private TuongHopRepository tuongHopRepository;
    @Mock private BaoCaoViPhamRepository reportRepository;

    @Mock private BaiVietRepository baiVietRepository;
    @Mock private BinhLuanRepository binhLuanRepository;
    @Mock private BaiVietLuotThichRepository likeRepository;

    private MatchService matchService;
    private PostService postService;

    @BeforeEach
    void setUp() {
        matchService = new MatchService(
                hoSoRepository, taiKhoanRepository, caiDatRepository,
                quizRepository, luotQuetRepository, tuongHopRepository, reportRepository
        );
        postService = new PostService(
                baiVietRepository, binhLuanRepository, likeRepository,
                tuongHopRepository, hoSoRepository, quizRepository,
                new ContentModerationService()
        );
    }

    @Test
    void mutualLikeCreatesTuongHopMatch() {
        TaiKhoan targetAcc = TaiKhoan.builder().id(3L).trangThai("ACTIVE").build();
        HoSoNguoiDung targetProfile = HoSoNguoiDung.builder()
                .idTaiKhoan(3L).hoTen("Hoàng Nam").ngaySinh(LocalDate.of(1999, 9, 23))
                .gioiTinh("MALE").trangThaiKyc("VERIFIED").build();
        when(taiKhoanRepository.findById(3L)).thenReturn(Optional.of(targetAcc));
        when(hoSoRepository.findById(3L)).thenReturn(Optional.of(targetProfile));
        when(luotQuetRepository.findByIdNguoiQuetAndIdNguoiNhan(2L, 3L)).thenReturn(Optional.empty());
        when(luotQuetRepository.existsByIdNguoiQuetAndIdNguoiNhanAndIsLikeTrue(3L, 2L)).thenReturn(true);
        when(tuongHopRepository.findByPair(2L, 3L)).thenReturn(Optional.empty());
        when(tuongHopRepository.save(any(TuongHop.class))).thenAnswer(inv -> {
            TuongHop th = inv.getArgument(0);
            th.setId(99L);
            return th;
        });

        SwipeRequest req = new SwipeRequest();
        req.setTargetUserId(3L);
        req.setIsLike(true);
        SwipeResponse res = matchService.swipe(2L, req);

        assertTrue(res.isMatched());
        assertEquals(99L, res.getMatchId());
        assertEquals("It's a Match!", res.getStatusText());
    }

    @Test
    void createPostAndCommentEnforceModerationAndPersist() {
        CreatePostRequest badPost = new CreatePostRequest();
        badPost.setNoiDung("Click bit.ly/scam ngay để nhận quà");
        assertThrows(ApiException.class, () -> postService.createPost(2L, badPost));

        when(baiVietRepository.save(any(BaiViet.class))).thenAnswer(inv -> {
            BaiViet b = inv.getArgument(0);
            b.setId(50L);
            return b;
        });
        when(hoSoRepository.findById(2L)).thenReturn(Optional.of(HoSoNguoiDung.builder()
                .idTaiKhoan(2L).hoTen("Minh Anh").ngaySinh(LocalDate.of(2001, 5, 12))
                .trangThaiKyc("VERIFIED").build()));
        when(binhLuanRepository.findByIdBaiVietOrderByThoiGianAsc(50L)).thenReturn(List.of());
        when(likeRepository.countByIdBaiViet(50L)).thenReturn(0L);

        CreatePostRequest okPost = new CreatePostRequest();
        okPost.setNoiDung("Cà phê sáng cuối tuần thật chill!");
        okPost.setTrangThai("PUBLIC");
        PostResponseDto created = postService.createPost(2L, okPost);
        assertEquals(50L, created.getId());

        BaiViet existing = BaiViet.builder().id(50L).trangThai("PUBLIC").ngayDang(LocalDateTime.now()).build();
        when(baiVietRepository.findById(50L)).thenReturn(Optional.of(existing));

        CreateCommentRequest badComment = new CreateCommentRequest();
        badComment.setNoiDung("Lừa đảo chuyển khoản ngay đi");
        assertThrows(ApiException.class, () -> postService.addComment(3L, 50L, badComment));
    }
}
