package com.amoura.core.service;

import com.amoura.core.dto.ProfileDtos.*;
import com.amoura.core.dto.QuizDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProfileQuizServiceTest {

    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private HoSoNguoiDungRepository hoSoRepository;
    @Mock private CaiDatTaiKhoanRepository caiDatRepository;
    @Mock private HoSoKycRepository kycRepository;
    @Mock private KetQuaTracNghiemRepository quizResultRepository;
    @Mock private ViXuAoRepository viXuAoRepository;
    @Mock private SoHuuVatPhamRepository soHuuRepository;
    @Mock private VatPhamAoRepository vatPhamAoRepository;
    @Mock private CauHoiTracNghiemRepository questionRepository;

    private ProfileService profileService;
    private QuizService quizService;

    @BeforeEach
    void setUp() {
        profileService = new ProfileService(
                taiKhoanRepository, hoSoRepository, caiDatRepository,
                kycRepository, quizResultRepository, viXuAoRepository,
                soHuuRepository, vatPhamAoRepository,
                new BCryptPasswordEncoder(), new EphemeralStore(null),
                new ContentModerationService()
        );
        quizService = new QuizService(questionRepository, quizResultRepository, new ObjectMapper());
    }

    @Test
    void updateProfileRejectsBannedWordsAndAllowsValidUpdate() {
        UpdateProfileRequest bad = new UpdateProfileRequest();
        bad.setHoTen("User lừa đảo");
        bad.setNgaySinh(LocalDate.of(2000, 1, 1));
        bad.setGioiTinh("FEMALE");
        assertThrows(ApiException.class, () -> profileService.updateMyProfile(2L, bad));

        HoSoNguoiDung profile = HoSoNguoiDung.builder()
                .idTaiKhoan(2L).hoTen("Minh Anh").ngaySinh(LocalDate.of(2001, 5, 12))
                .gioiTinh("FEMALE").trangThaiKyc("VERIFIED").build();
        TaiKhoan acc = TaiKhoan.builder().id(2L).email("minhanh@amoura.vn").vaiTro("USER").build();
        when(hoSoRepository.findById(2L)).thenReturn(Optional.of(profile));
        when(taiKhoanRepository.findById(2L)).thenReturn(Optional.of(acc));
        when(caiDatRepository.findByIdTaiKhoan(2L)).thenReturn(Optional.empty());
        when(quizResultRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(2L)).thenReturn(Optional.empty());
        when(kycRepository.findTopByIdTaiKhoanOrderByNgayGuiDesc(2L)).thenReturn(Optional.empty());
        when(viXuAoRepository.findByIdTaiKhoan(2L)).thenReturn(Optional.empty());
        when(soHuuRepository.findByIdTaiKhoanOrderByNgayMuaDesc(2L)).thenReturn(List.of());

        UpdateProfileRequest good = new UpdateProfileRequest();
        good.setHoTen("Nguyễn Minh Anh");
        good.setNgaySinh(LocalDate.of(2001, 5, 12));
        good.setGioiTinh("FEMALE");
        good.setTieuSu("Thích cà phê sáng và đọc sách.");
        good.setSoThich("Cà phê,Sách");

        ProfileResponse updated = profileService.updateMyProfile(2L, good);
        assertEquals("Nguyễn Minh Anh", updated.getHoTen());
    }

    @Test
    void quizRejectsIncompleteAnswersAndComputesMbtiWhenComplete() {
        List<CauHoiTracNghiem> qs = List.of(
                CauHoiTracNghiem.builder().id(1L).thuTu(1).trucTinhCach("EI").nhom("G").noiDung("Q1")
                        .dapAnJson("[{\"key\":\"A\",\"title\":\"E\",\"subtitle\":\"\",\"trait\":\"E\"},{\"key\":\"B\",\"title\":\"I\",\"subtitle\":\"\",\"trait\":\"I\"}]").build(),
                CauHoiTracNghiem.builder().id(2L).thuTu(2).trucTinhCach("SN").nhom("G").noiDung("Q2")
                        .dapAnJson("[{\"key\":\"A\",\"title\":\"S\",\"subtitle\":\"\",\"trait\":\"S\"},{\"key\":\"B\",\"title\":\"N\",\"subtitle\":\"\",\"trait\":\"N\"}]").build(),
                CauHoiTracNghiem.builder().id(3L).thuTu(3).trucTinhCach("TF").nhom("G").noiDung("Q3")
                        .dapAnJson("[{\"key\":\"A\",\"title\":\"T\",\"subtitle\":\"\",\"trait\":\"T\"},{\"key\":\"B\",\"title\":\"F\",\"subtitle\":\"\",\"trait\":\"F\"}]").build(),
                CauHoiTracNghiem.builder().id(4L).thuTu(4).trucTinhCach("JP").nhom("G").noiDung("Q4")
                        .dapAnJson("[{\"key\":\"A\",\"title\":\"J\",\"subtitle\":\"\",\"trait\":\"J\"},{\"key\":\"B\",\"title\":\"P\",\"subtitle\":\"\",\"trait\":\"P\"}]").build()
        );
        when(questionRepository.findAllByOrderByThuTuAsc()).thenReturn(qs);

        SubmitQuizRequest partial = new SubmitQuizRequest();
        partial.setAnswers(Map.of(1L, "A", 2L, "B"));
        ApiException ex = assertThrows(ApiException.class, () -> quizService.submitQuiz(2L, partial));
        assertEquals("INCOMPLETE_ANSWERS", ex.getCode());

        when(quizResultRepository.save(any(KetQuaTracNghiem.class))).thenAnswer(inv -> {
            KetQuaTracNghiem r = inv.getArgument(0);
            r.setId(10L);
            return r;
        });

        SubmitQuizRequest full = new SubmitQuizRequest();
        full.setAnswers(Map.of(1L, "B", 2L, "B", 3L, "B", 4L, "A"));
        QuizResultResponse res = quizService.submitQuiz(2L, full);
        assertEquals("INFJ", res.getLoaiTinhCach());
        assertTrue(res.getDiemSo() >= 75);
    }
}
