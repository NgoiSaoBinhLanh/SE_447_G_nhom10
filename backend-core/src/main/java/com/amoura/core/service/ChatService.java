package com.amoura.core.service;

import com.amoura.core.dto.ChatDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ChatService {

    private final TuongHopRepository tuongHopRepository;
    private final TinNhanRepository tinNhanRepository;
    private final ChuDePhaBangRepository chuDeRepository;
    private final DiaDiemHenHoRepository diaDiemRepository;
    private final QuaTangRepository quaTangRepository;
    private final VatPhamRepository vatPhamRepository;
    private final CuocGoiVideoRepository cuocGoiRepository;
    private final WalletService walletService;

    public ChatService(
            TuongHopRepository tuongHopRepository,
            TinNhanRepository tinNhanRepository,
            ChuDePhaBangRepository chuDeRepository,
            DiaDiemHenHoRepository diaDiemRepository,
            QuaTangRepository quaTangRepository,
            VatPhamRepository vatPhamRepository,
            CuocGoiVideoRepository cuocGoiRepository,
            WalletService walletService
    ) {
        this.tuongHopRepository = tuongHopRepository;
        this.tinNhanRepository = tinNhanRepository;
        this.chuDeRepository = chuDeRepository;
        this.diaDiemRepository = diaDiemRepository;
        this.quaTangRepository = quaTangRepository;
        this.vatPhamRepository = vatPhamRepository;
        this.cuocGoiRepository = cuocGoiRepository;
        this.walletService = walletService;
    }

    /**
     * UC16 (ActivityDiagram 10_image10.png): Load chat history & mark partner messages as READ.
     */
    @Transactional
    public List<MessageDto> getMessages(Long userId, Long matchId) {
        TuongHop match = assertMatchParticipant(userId, matchId);
        List<TinNhan> unread = tinNhanRepository.findByIdTuongHopAndIdNguoiGuiNotAndTrangThaiNot(match.getId(), userId, "READ");
        for (TinNhan m : unread) {
            if (!"REVOKED".equals(m.getTrangThai())) {
                m.setTrangThai("READ");
                tinNhanRepository.save(m);
            }
        }
        return tinNhanRepository.findByIdTuongHopOrderByThoiGianGuiAsc(match.getId())
                .stream()
                .map(m -> toMessageDto(m, match.getSoNgayChuoi()))
                .toList();
    }

    /**
     * UC16 + UC09: Save message to DB and update daily streak counter.
     */
    @Transactional
    public MessageDto sendMessage(Long userId, Long matchId, SendMessageRequest req) {
        TuongHop match = assertMatchParticipant(userId, matchId);
        String text = req.getNoiDung() != null ? req.getNoiDung().trim() : "";
        if ("TEXT".equals(req.getLoaiTinNhan()) && text.isEmpty()) {
            throw ApiException.badRequest("EMPTY_MESSAGE", "Nội dung tin nhắn không được để trống");
        }

        if ("ICEBREAKER".equals(req.getLoaiTinNhan()) && req.getIdChuDe() != null && text.isEmpty()) {
            text = chuDeRepository.findById(req.getIdChuDe())
                    .map(ChuDePhaBang::getNoiDung)
                    .orElse("Chủ đề phá băng");
        }
        if ("DATE_PLACE".equals(req.getLoaiTinNhan()) && req.getIdDiaDiem() != null && text.isEmpty()) {
            text = diaDiemRepository.findById(req.getIdDiaDiem())
                    .map(d -> "Gợi ý hẹn hò: " + d.getTenDiaDiem() + " — " + d.getDiaChi())
                    .orElse("Gợi ý địa điểm hẹn hò");
        }

        LocalDateTime now = LocalDateTime.now();
        TinNhan saved = tinNhanRepository.save(TinNhan.builder()
                .idTuongHop(match.getId())
                .idNguoiGui(userId)
                .noiDung(text)
                .loaiTinNhan(req.getLoaiTinNhan())
                .trangThai("SENT")
                .thoiGianGui(now)
                .idChuDe(req.getIdChuDe())
                .idDiaDiem(req.getIdDiaDiem())
                .idQuaTang(req.getIdQuaTang())
                .build());

        updateStreak(match, now);
        return toMessageDto(saved, match.getSoNgayChuoi());
    }

    @Transactional
    public MessageDto updateMessageStatus(Long userId, Long messageId, UpdateMessageStatusRequest req) {
        TinNhan msg = tinNhanRepository.findById(messageId)
                .orElseThrow(() -> ApiException.notFound("MESSAGE_NOT_FOUND", "Không tìm thấy tin nhắn"));
        TuongHop match = assertMatchParticipant(userId, msg.getIdTuongHop());

        if ("REVOKED".equals(req.getTrangThai()) && !msg.getIdNguoiGui().equals(userId)) {
            throw ApiException.forbidden("FORBIDDEN", "Chỉ người gửi mới có thể thu hồi tin nhắn");
        }
        if ("REVOKED".equals(req.getTrangThai())) {
            msg.setNoiDung("Tin nhắn đã thu hồi");
        }
        msg.setTrangThai(req.getTrangThai());
        TinNhan saved = tinNhanRepository.save(msg);
        return toMessageDto(saved, match.getSoNgayChuoi());
    }

    /**
     * UC19: Icebreaker topics.
     */
    public List<ChuDePhaBang> getIcebreakers() {
        return chuDeRepository.findAll();
    }

    /**
     * UC17: Date place suggestions.
     */
    public List<DiaDiemHenHo> getDatePlaces() {
        return diaDiemRepository.findAll();
    }

    /**
     * UC18: Gift catalog & Send gift inside chat/video call atomically.
     */
    public List<GiftCatalogDto> getGiftCatalog() {
        List<GiftCatalogDto> out = new ArrayList<>();
        for (QuaTang qt : quaTangRepository.findAll()) {
            VatPham vp = vatPhamRepository.findById(qt.getIdVatPham()).orElse(null);
            if (vp == null || !"ACTIVE".equals(vp.getTrangThai())) continue;
            out.add(GiftCatalogDto.builder()
                    .id(vp.getId())
                    .tenVatPham(vp.getTenVatPham())
                    .giaXu(vp.getGiaXu())
                    .hinhAnh(vp.getHinhAnh())
                    .hieuUngDong(qt.getHieuUngDong())
                    .build());
        }
        return out;
    }

    @Transactional
    public Map<String, Object> sendGift(Long userId, Long matchId, SendGiftRequest req) {
        TuongHop match = assertMatchParticipant(userId, matchId);
        VatPham vp = vatPhamRepository.findById(req.getGiftId())
                .orElseThrow(() -> ApiException.notFound("GIFT_NOT_FOUND", "Không tìm thấy quà tặng"));
        QuaTang gift = quaTangRepository.findById(req.getGiftId())
                .orElseThrow(() -> ApiException.notFound("GIFT_NOT_FOUND", "Vật phẩm không phải quà tặng"));

        ViXuAo wallet = walletService.spendCoinsInternal(userId, vp.getGiaXu());

        String text = (req.getNoiDung() != null && !req.getNoiDung().isBlank())
                ? req.getNoiDung().trim()
                : "Đã tặng bạn món quà " + vp.getTenVatPham() + "!";

        LocalDateTime now = LocalDateTime.now();
        TinNhan saved = tinNhanRepository.save(TinNhan.builder()
                .idTuongHop(match.getId())
                .idNguoiGui(userId)
                .noiDung(text)
                .loaiTinNhan("SYSTEM_GIFT")
                .trangThai("SENT")
                .thoiGianGui(now)
                .idQuaTang(gift.getIdVatPham())
                .build());

        updateStreak(match, now);
        MessageDto msgDto = toMessageDto(saved, match.getSoNgayChuoi());

        return Map.of(
                "message", msgDto,
                "soDuXu", wallet.getSoDuXu(),
                "giftName", vp.getTenVatPham(),
                "hieuUngDong", Optional.ofNullable(gift.getHieuUngDong()).orElse("lottie/heart.json")
        );
    }

    /**
     * UC20: Video Call lifecycle.
     */
    @Transactional
    public CuocGoiVideo startCall(Long userId, StartCallRequest req) {
        assertMatchParticipant(userId, req.getIdTuongHop());
        return cuocGoiRepository.save(CuocGoiVideo.builder()
                .idTuongHop(req.getIdTuongHop())
                .thoiGianBatDau(LocalDateTime.now())
                .trangThai("ONGOING")
                .build());
    }

    @Transactional
    public CuocGoiVideo updateCall(Long userId, Long callId, UpdateCallRequest req) {
        CuocGoiVideo call = cuocGoiRepository.findById(callId)
                .orElseThrow(() -> ApiException.notFound("CALL_NOT_FOUND", "Không tìm thấy cuộc gọi"));
        assertMatchParticipant(userId, call.getIdTuongHop());
        call.setTrangThai(req.getTrangThai());
        call.setThoiGianKetThuc(LocalDateTime.now());
        return cuocGoiRepository.save(call);
    }

    /**
     * UC09: Reconcile expired streaks (> 48 hours without interaction).
     */
    @Transactional
    public Map<String, Object> reconcileStreaks() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(48);
        int resetCount = 0;
        for (TuongHop match : tuongHopRepository.findAll()) {
            if (match.getSoNgayChuoi() > 0) {
                LocalDateTime last = match.getThoiGianTuongTacCuoi() != null
                        ? match.getThoiGianTuongTacCuoi()
                        : match.getNgayTuongHop();
                if (last.isBefore(cutoff)) {
                    match.setSoNgayChuoi(0);
                    tuongHopRepository.save(match);
                    resetCount++;
                }
            }
        }
        return Map.of("resetStreaks", resetCount, "checkedAt", LocalDateTime.now().toString());
    }

    private void updateStreak(TuongHop match, LocalDateTime now) {
        LocalDate today = now.toLocalDate();
        LocalDate lastDate = match.getThoiGianTuongTacCuoi() != null
                ? match.getThoiGianTuongTacCuoi().toLocalDate()
                : null;
        if (lastDate == null) {
            match.setSoNgayChuoi(1);
        } else if (lastDate.equals(today.minusDays(1))) {
            match.setSoNgayChuoi(match.getSoNgayChuoi() + 1);
        } else if (lastDate.isBefore(today.minusDays(1))) {
            match.setSoNgayChuoi(1);
        }
        match.setThoiGianTuongTacCuoi(now);
        tuongHopRepository.save(match);
    }

    private TuongHop assertMatchParticipant(Long userId, Long matchId) {
        TuongHop match = tuongHopRepository.findById(matchId)
                .orElseThrow(() -> ApiException.notFound("MATCH_NOT_FOUND", "Không tìm thấy cuộc hội thoại"));
        if (!match.getIdNguoiDung1().equals(userId) && !match.getIdNguoiDung2().equals(userId)) {
            throw ApiException.forbidden("FORBIDDEN", "Bạn không thuộc cặp tương hợp này");
        }
        return match;
    }

    private MessageDto toMessageDto(TinNhan m, Integer streak) {
        String anim = null;
        if (m.getIdQuaTang() != null) {
            anim = quaTangRepository.findById(m.getIdQuaTang())
                    .map(QuaTang::getHieuUngDong).orElse(null);
        }
        return MessageDto.builder()
                .id(m.getId())
                .idTuongHop(m.getIdTuongHop())
                .idNguoiGui(m.getIdNguoiGui())
                .noiDung(m.getNoiDung())
                .loaiTinNhan(m.getLoaiTinNhan())
                .trangThai(m.getTrangThai())
                .thoiGianGui(m.getThoiGianGui())
                .idChuDe(m.getIdChuDe())
                .idDiaDiem(m.getIdDiaDiem())
                .idQuaTang(m.getIdQuaTang())
                .hieuUngDong(anim)
                .soNgayChuoi(streak)
                .build();
    }
}
