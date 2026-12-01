package com.amoura.core.service;

import com.amoura.core.dto.WalletDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WalletStoreServiceTest {

    @Mock private ViXuAoRepository viXuAoRepository;
    @Mock private GiaoDichRepository giaoDichRepository;
    @Mock private GoiNapXuRepository goiNapXuRepository;
    @Mock private VatPhamRepository vatPhamRepository;
    @Mock private VoucherRepository voucherRepository;
    @Mock private VatPhamAoRepository vatPhamAoRepository;
    @Mock private QuaTangRepository quaTangRepository;
    @Mock private SoHuuVatPhamRepository soHuuRepository;

    private WalletService walletService;

    @BeforeEach
    void setUp() {
        walletService = new WalletService(
                viXuAoRepository, giaoDichRepository, goiNapXuRepository,
                vatPhamRepository, voucherRepository, vatPhamAoRepository,
                quaTangRepository, soHuuRepository, "test_webhook_secret"
        );
    }

    @Test
    void redeemVoucherChecksStockFirstThenDeductsCoins() {
        VatPham vp = VatPham.builder().id(1L).tenVatPham("Voucher Highlands").giaXu(250).trangThai("ACTIVE").build();
        Voucher emptyVoucher = Voucher.builder().idVatPham(1L).maCode("HL50").soLuongConLai(0).build();
        when(vatPhamRepository.findById(1L)).thenReturn(Optional.of(vp));
        when(voucherRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(emptyVoucher));

        ApiException outOfStock = assertThrows(ApiException.class, () -> walletService.redeemVoucher(2L, 1L));
        assertEquals("VOUCHER_OUT_OF_STOCK", outOfStock.getCode());

        Voucher available = Voucher.builder().idVatPham(1L).maCode("AMOURA-HL50K").doiTac("Highlands").soLuongConLai(5).build();
        ViXuAo wallet = ViXuAo.builder().id(2L).idTaiKhoan(2L).soDuXu(500).ngayCapNhatCuoi(LocalDateTime.now()).build();
        when(voucherRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(available));
        when(viXuAoRepository.findByIdTaiKhoanForUpdate(2L)).thenReturn(Optional.of(wallet));
        when(soHuuRepository.save(any(SoHuuVatPham.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> res = walletService.redeemVoucher(2L, 1L);
        assertEquals("AMOURA-HL50K", res.get("maCode"));
        assertEquals(250, wallet.getSoDuXu());
        assertEquals(4, available.getSoLuongConLai());
    }

    @Test
    void webhookRejectsBadSignatureAndCreditsOnValidSignature() {
        ViXuAo wallet = ViXuAo.builder().id(2L).idTaiKhoan(2L).soDuXu(100).ngayCapNhatCuoi(LocalDateTime.now()).build();
        GiaoDich pending = GiaoDich.builder()
                .id(10L).maGiaoDich("TXN_TEST_1").soTien(new BigDecimal("100000.00"))
                .soXu(550).loaiGiaoDich("TOP_UP").trangThai("PENDING").idViXuAo(2L).build();
        when(giaoDichRepository.findByMaGiaoDich("TXN_TEST_1")).thenReturn(Optional.of(pending));
        when(viXuAoRepository.findById(2L)).thenReturn(Optional.of(wallet));

        WebhookRequest badSig = new WebhookRequest();
        badSig.setMaGiaoDich("TXN_TEST_1");
        badSig.setStatus("SUCCESS");
        badSig.setSignature("forged_signature");
        assertThrows(ApiException.class, () -> walletService.processWebhook(badSig));

        WebhookRequest goodSig = new WebhookRequest();
        goodSig.setMaGiaoDich("TXN_TEST_1");
        goodSig.setStatus("SUCCESS");
        goodSig.setSignature(walletService.signPayload("TXN_TEST_1", "SUCCESS", 550));
        Map<String, Object> res = walletService.processWebhook(goodSig);
        assertEquals("SUCCESS", res.get("status"));
        assertEquals(650, wallet.getSoDuXu());
    }
}
