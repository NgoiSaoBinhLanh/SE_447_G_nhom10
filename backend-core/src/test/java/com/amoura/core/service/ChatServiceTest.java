package com.amoura.core.service;

import com.amoura.core.dto.ChatDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatServiceTest {

    @Mock private TuongHopRepository tuongHopRepository;
    @Mock private TinNhanRepository tinNhanRepository;
    @Mock private ChuDePhaBangRepository chuDeRepository;
    @Mock private DiaDiemHenHoRepository diaDiemRepository;
    @Mock private QuaTangRepository quaTangRepository;
    @Mock private VatPhamRepository vatPhamRepository;
    @Mock private CuocGoiVideoRepository cuocGoiRepository;
    @Mock private WalletService walletService;

    private ChatService chatService;

    @BeforeEach
    void setUp() {
        chatService = new ChatService(
                tuongHopRepository, tinNhanRepository, chuDeRepository,
                diaDiemRepository, quaTangRepository, vatPhamRepository,
                cuocGoiRepository, walletService
        );
    }

    @Test
    void sendMessageUpdatesStreakAndRejectsNonParticipant() {
        TuongHop match = TuongHop.builder()
                .id(1L).idNguoiDung1(2L).idNguoiDung2(3L)
                .soNgayChuoi(4).thoiGianTuongTacCuoi(LocalDateTime.now().minusDays(1))
                .build();
        when(tuongHopRepository.findById(1L)).thenReturn(Optional.of(match));
        when(tinNhanRepository.save(any(TinNhan.class))).thenAnswer(inv -> {
            TinNhan m = inv.getArgument(0);
            m.setId(100L);
            return m;
        });

        SendMessageRequest req = new SendMessageRequest();
        req.setNoiDung("Chào buổi sáng!");
        req.setLoaiTinNhan("TEXT");

        // Non-participant user 99 is forbidden
        assertThrows(ApiException.class, () -> chatService.sendMessage(99L, 1L, req));

        MessageDto dto = chatService.sendMessage(2L, 1L, req);
        assertEquals(100L, dto.getId());
        assertEquals(5, match.getSoNgayChuoi());
    }

    @Test
    void sendGiftDeductsCoinsAndPersistsSystemGiftMessage() {
        TuongHop match = TuongHop.builder().id(1L).idNguoiDung1(2L).idNguoiDung2(3L).soNgayChuoi(0).build();
        VatPham vp = VatPham.builder().id(9L).tenVatPham("Hoa Hồng Pha Lê").giaXu(100).trangThai("ACTIVE").build();
        QuaTang qt = QuaTang.builder().idVatPham(9L).hieuUngDong("lottie/rose_bloom.json").build();
        ViXuAo wallet = ViXuAo.builder().id(2L).idTaiKhoan(2L).soDuXu(400).build();

        when(tuongHopRepository.findById(1L)).thenReturn(Optional.of(match));
        when(vatPhamRepository.findById(9L)).thenReturn(Optional.of(vp));
        when(quaTangRepository.findById(9L)).thenReturn(Optional.of(qt));
        when(walletService.spendCoinsInternal(2L, 100)).thenReturn(wallet);
        when(tinNhanRepository.save(any(TinNhan.class))).thenAnswer(inv -> {
            TinNhan m = inv.getArgument(0);
            m.setId(200L);
            return m;
        });

        SendGiftRequest req = new SendGiftRequest();
        req.setGiftId(9L);
        Map<String, Object> res = chatService.sendGift(2L, 1L, req);
        assertEquals(400, res.get("soDuXu"));
        assertEquals("lottie/rose_bloom.json", res.get("hieuUngDong"));
    }
}
