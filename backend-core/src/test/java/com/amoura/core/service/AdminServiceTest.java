package com.amoura.core.service;

import com.amoura.core.dto.AdminDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import com.amoura.core.security.JwtAuthenticationFilter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private HoSoNguoiDungRepository hoSoRepository;
    @Mock private HoSoKycRepository kycRepository;
    @Mock private BaiVietRepository baiVietRepository;
    @Mock private BaoCaoViPhamRepository reportRepository;
    @Mock private TuongHopRepository tuongHopRepository;
    @Mock private GiaoDichRepository giaoDichRepository;
    @Mock private GoiNapXuRepository goiNapXuRepository;
    @Mock private VatPhamRepository vatPhamRepository;
    @Mock private VoucherRepository voucherRepository;
    @Mock private VatPhamAoRepository vatPhamAoRepository;
    @Mock private NhatKyQuanTriRepository auditRepository;

    private EphemeralStore ephemeralStore;
    private AdminService adminService;

    @BeforeEach
    void setUp() {
        ephemeralStore = new EphemeralStore(null);
        adminService = new AdminService(
                taiKhoanRepository, hoSoRepository, kycRepository,
                baiVietRepository, reportRepository, tuongHopRepository,
                giaoDichRepository, goiNapXuRepository, vatPhamRepository,
                voucherRepository, vatPhamAoRepository, auditRepository, ephemeralStore
        );
    }

    @Test
    void banUserSetsBannedAndRevokesSessionInEphemeralStore() {
        TaiKhoan target = TaiKhoan.builder().id(7L).email("tuananh@amoura.vn").trangThai("ACTIVE").build();
        org.mockito.Mockito.when(taiKhoanRepository.findById(7L)).thenReturn(Optional.of(target));

        BanUserRequest req = new BanUserRequest();
        req.setLyDo("Spam tin nhắn");
        Map<String, Object> res = adminService.banUser(1L, 7L, req);

        assertEquals("BANNED", target.getTrangThai());
        assertEquals("BANNED", res.get("trangThai"));
        assertTrue(ephemeralStore.exists(JwtAuthenticationFilter.USER_BAN_PREFIX + 7L));

        adminService.unbanUser(1L, 7L);
        assertEquals("ACTIVE", target.getTrangThai());
        assertFalse(ephemeralStore.exists(JwtAuthenticationFilter.USER_BAN_PREFIX + 7L));
    }

    @Test
    void reviewKycRequiresReasonOnRejectAndUpdatesProfileVerifiedOnApprove() {
        HoSoKyc kyc = HoSoKyc.builder().id(4L).idTaiKhoan(5L).trangThai("PENDING").build();
        HoSoNguoiDung profile = HoSoNguoiDung.builder().idTaiKhoan(5L).trangThaiKyc("PENDING").build();
        org.mockito.Mockito.when(kycRepository.findById(4L)).thenReturn(Optional.of(kyc));
        org.mockito.Mockito.when(hoSoRepository.findById(5L)).thenReturn(Optional.of(profile));

        KycReviewRequest rejectNoReason = new KycReviewRequest();
        rejectNoReason.setDecision("REJECTED");
        assertThrows(ApiException.class, () -> adminService.reviewKyc(1L, 4L, rejectNoReason));

        KycReviewRequest approve = new KycReviewRequest();
        approve.setDecision("APPROVED");
        adminService.reviewKyc(1L, 4L, approve);
        assertEquals("APPROVED", kyc.getTrangThai());
        assertEquals("VERIFIED", profile.getTrangThaiKyc());
    }
}
