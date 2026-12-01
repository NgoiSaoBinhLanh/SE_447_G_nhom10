package com.amoura.core.service;

import com.amoura.core.dto.MatchDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.*;

@Service
public class MatchService {

    private final HoSoNguoiDungRepository hoSoRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final CaiDatTaiKhoanRepository caiDatRepository;
    private final KetQuaTracNghiemRepository quizRepository;
    private final LuotQuetRepository luotQuetRepository;
    private final TuongHopRepository tuongHopRepository;
    private final BaoCaoViPhamRepository reportRepository;

    public MatchService(
            HoSoNguoiDungRepository hoSoRepository,
            TaiKhoanRepository taiKhoanRepository,
            CaiDatTaiKhoanRepository caiDatRepository,
            KetQuaTracNghiemRepository quizRepository,
            LuotQuetRepository luotQuetRepository,
            TuongHopRepository tuongHopRepository,
            BaoCaoViPhamRepository reportRepository
    ) {
        this.hoSoRepository = hoSoRepository;
        this.taiKhoanRepository = taiKhoanRepository;
        this.caiDatRepository = caiDatRepository;
        this.quizRepository = quizRepository;
        this.luotQuetRepository = luotQuetRepository;
        this.tuongHopRepository = tuongHopRepository;
        this.reportRepository = reportRepository;
    }

    /**
     * UC14 (ActivityDiagram 09_image9.png):
     * Load discovery profiles by criteria -> return empty hint if none remain.
     */
    public Map<String, Object> discoverProfiles(
            Long currentUserId,
            String gender,
            Integer minAge,
            Integer maxAge,
            Double maxDistanceKm,
            String keyword
    ) {
        HoSoNguoiDung me = hoSoRepository.findById(currentUserId)
                .orElseThrow(() -> ApiException.notFound("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ cá nhân"));
        String myMbti = quizRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(currentUserId)
                .map(KetQuaTracNghiem::getLoaiTinhCach).orElse(null);
        Set<String> myHobbies = parseHobbySet(me.getSoThich());

        List<HoSoNguoiDung> rawCandidates = hoSoRepository.findDiscoveryCandidates(currentUserId);
        List<CandidateDto> filtered = new ArrayList<>();

        for (HoSoNguoiDung candidate : rawCandidates) {
            int age = Period.between(candidate.getNgaySinh(), LocalDate.now()).getYears();
            if (gender != null && !gender.isBlank() && !"ALL".equalsIgnoreCase(gender)
                    && !candidate.getGioiTinh().equalsIgnoreCase(gender)) {
                continue;
            }
            if (minAge != null && age < minAge) continue;
            if (maxAge != null && age > maxAge) continue;

            if (keyword != null && !keyword.isBlank()) {
                String q = keyword.trim().toLowerCase();
                String haystack = (candidate.getHoTen() + " " + Optional.ofNullable(candidate.getTieuSu()).orElse("")
                        + " " + Optional.ofNullable(candidate.getSoThich()).orElse("")).toLowerCase();
                if (!haystack.contains(q)) continue;
            }

            boolean hideLocation = caiDatRepository.findByIdTaiKhoan(candidate.getIdTaiKhoan())
                    .map(CaiDatTaiKhoan::getAnViTri).orElse(false);

            Double distanceKm = null;
            String distanceLabel = "Vị trí ẩn";
            if (!hideLocation && me.getToaDoLat() != null && me.getToaDoLng() != null
                    && candidate.getToaDoLat() != null && candidate.getToaDoLng() != null) {
                distanceKm = haversineKm(
                        me.getToaDoLat().doubleValue(), me.getToaDoLng().doubleValue(),
                        candidate.getToaDoLat().doubleValue(), candidate.getToaDoLng().doubleValue()
                );
                if (maxDistanceKm != null && distanceKm > maxDistanceKm) {
                    continue;
                }
                distanceLabel = String.format(Locale.US, "%.1f km", distanceKm);
            }

            filtered.add(toCandidateDto(candidate, myMbti, myHobbies, distanceKm, distanceLabel));
        }

        filtered.sort(Comparator.comparingInt(CandidateDto::getMatchScore).reversed());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("candidates", filtered);
        result.put("hasCandidates", !filtered.isEmpty());
        if (filtered.isEmpty()) {
            result.put("emptyMessage", "Đã hết hồ sơ phù hợp với tiêu chí hiện tại. Hãy thử mở rộng khoảng cách hoặc độ tuổi tìm kiếm!");
        }
        return result;
    }

    /**
     * UC14 (ActivityDiagram 09_image9.png):
     * Save swipe -> check if target already liked current user -> create TUONG_HOP ("It's a Match!") or status "Đã thích".
     */
    @Transactional
    public SwipeResponse swipe(Long currentUserId, SwipeRequest req) {
        if (currentUserId.equals(req.getTargetUserId())) {
            throw ApiException.badRequest("SELF_SWIPE", "Không thể tự quẹt hồ sơ của chính mình");
        }
        TaiKhoan targetAccount = taiKhoanRepository.findById(req.getTargetUserId())
                .orElseThrow(() -> ApiException.notFound("TARGET_NOT_FOUND", "Hồ sơ đối phương không tồn tại"));
        if (!"ACTIVE".equals(targetAccount.getTrangThai())) {
            throw ApiException.badRequest("TARGET_INACTIVE", "Hồ sơ đối phương hiện không khả dụng");
        }
        HoSoNguoiDung targetProfile = hoSoRepository.findById(req.getTargetUserId())
                .orElseThrow(() -> ApiException.notFound("TARGET_NOT_FOUND", "Không tìm thấy hồ sơ"));

        LuotQuet swipeRecord = luotQuetRepository.findByIdNguoiQuetAndIdNguoiNhan(currentUserId, req.getTargetUserId())
                .orElse(LuotQuet.builder()
                        .idNguoiQuet(currentUserId)
                        .idNguoiNhan(req.getTargetUserId())
                        .build());
        swipeRecord.setIsLike(Boolean.TRUE.equals(req.getIsLike()));
        swipeRecord.setThoiGian(LocalDateTime.now());
        luotQuetRepository.save(swipeRecord);

        if (!Boolean.TRUE.equals(req.getIsLike())) {
            return SwipeResponse.builder()
                    .isLike(false)
                    .matched(false)
                    .statusText("Đã bỏ qua")
                    .message("Đã chuyển sang hồ sơ tiếp theo")
                    .build();
        }

        boolean mutual = luotQuetRepository.existsByIdNguoiQuetAndIdNguoiNhanAndIsLikeTrue(
                req.getTargetUserId(), currentUserId
        );
        if (!mutual) {
            return SwipeResponse.builder()
                    .isLike(true)
                    .matched(false)
                    .statusText("Đã thích")
                    .message("Đã gửi lượt thích tới " + targetProfile.getHoTen() + "!")
                    .build();
        }

        Long u1 = Math.min(currentUserId, req.getTargetUserId());
        Long u2 = Math.max(currentUserId, req.getTargetUserId());
        TuongHop match = tuongHopRepository.findByPair(u1, u2)
                .orElseGet(() -> tuongHopRepository.save(TuongHop.builder()
                        .idNguoiDung1(u1)
                        .idNguoiDung2(u2)
                        .ngayTuongHop(LocalDateTime.now())
                        .soNgayChuoi(0)
                        .build()));

        return SwipeResponse.builder()
                .isLike(true)
                .matched(true)
                .matchId(match.getId())
                .statusText("It's a Match!")
                .message("It's a Match! Bạn và " + targetProfile.getHoTen() + " đã tương hợp thành công!")
                .partner(toCandidateDto(targetProfile, null, Set.of(), null, ""))
                .build();
    }

    /**
     * UC08: List matches & unmatch.
     */
    public List<MatchSummaryDto> getMyMatches(Long userId) {
        List<TuongHop> matches = tuongHopRepository.findByUserId(userId);
        List<MatchSummaryDto> out = new ArrayList<>();
        for (TuongHop m : matches) {
            Long partnerId = m.getIdNguoiDung1().equals(userId) ? m.getIdNguoiDung2() : m.getIdNguoiDung1();
            HoSoNguoiDung partner = hoSoRepository.findById(partnerId).orElse(null);
            if (partner == null) continue;
            String mbti = quizRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(partnerId)
                    .map(KetQuaTracNghiem::getLoaiTinhCach).orElse(null);
            int age = Period.between(partner.getNgaySinh(), LocalDate.now()).getYears();
            out.add(MatchSummaryDto.builder()
                    .matchId(m.getId())
                    .partnerId(partnerId)
                    .partnerName(partner.getHoTen())
                    .partnerAge(age)
                    .partnerAvatar(partner.getAnhDaiDien())
                    .partnerKyc(partner.getTrangThaiKyc())
                    .partnerMbti(mbti)
                    .soNgayChuoi(m.getSoNgayChuoi())
                    .ngayTuongHop(m.getNgayTuongHop())
                    .thoiGianTuongTacCuoi(m.getThoiGianTuongTacCuoi())
                    .build());
        }
        return out;
    }

    @Transactional
    public Map<String, Object> unmatch(Long userId, Long matchId) {
        TuongHop match = tuongHopRepository.findById(matchId)
                .orElseThrow(() -> ApiException.notFound("MATCH_NOT_FOUND", "Không tìm thấy kết nối tương hợp"));
        if (!match.getIdNguoiDung1().equals(userId) && !match.getIdNguoiDung2().equals(userId)) {
            throw ApiException.forbidden("FORBIDDEN", "Bạn không có quyền hủy tương hợp này");
        }
        tuongHopRepository.delete(match);
        return Map.of("unmatched", true, "message", "Đã hủy tương hợp thành công");
    }

    /**
     * UC15: Submit violation report.
     */
    @Transactional
    public BaoCaoViPham submitReport(Long userId, ReportRequest req) {
        return reportRepository.save(BaoCaoViPham.builder()
                .loaiDoiTuong(req.getLoaiDoiTuong())
                .idDoiTuongViPham(req.getIdDoiTuongViPham())
                .lyDo(req.getLyDo().trim())
                .anhBangChung(req.getAnhBangChung())
                .trangThai("PENDING")
                .ngayBaoCao(LocalDateTime.now())
                .idNguoiBaoCao(userId)
                .build());
    }

    private CandidateDto toCandidateDto(
            HoSoNguoiDung h, String myMbti, Set<String> myHobbies, Double distanceKm, String distanceLabel
    ) {
        int age = Period.between(h.getNgaySinh(), LocalDate.now()).getYears();
        String mbti = quizRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(h.getIdTaiKhoan())
                .map(KetQuaTracNghiem::getLoaiTinhCach).orElse(null);
        List<String> hobbies = Arrays.stream(Optional.ofNullable(h.getSoThich()).orElse("").split(","))
                .map(String::trim).filter(s -> !s.isEmpty()).toList();

        int score = 74;
        for (String hb : hobbies) {
            if (myHobbies.contains(hb.toLowerCase())) score += 6;
        }
        if (myMbti != null && mbti != null && myMbti.length() == 4 && mbti.length() == 4) {
            if (myMbti.charAt(1) == mbti.charAt(1)) score += 6;
            if (myMbti.charAt(2) == mbti.charAt(2)) score += 5;
        }
        if ("VERIFIED".equals(h.getTrangThaiKyc())) score += 4;
        score = Math.min(99, score);

        return CandidateDto.builder()
                .id(h.getIdTaiKhoan())
                .hoTen(h.getHoTen())
                .tuoi(age)
                .gioiTinh(h.getGioiTinh())
                .anhDaiDien(h.getAnhDaiDien())
                .tieuSu(h.getTieuSu())
                .soThich(hobbies)
                .trangThaiKyc(h.getTrangThaiKyc())
                .mbti(mbti)
                .matchScore(score)
                .distanceKm(distanceKm)
                .distanceLabel(distanceLabel)
                .build();
    }

    private Set<String> parseHobbySet(String raw) {
        Set<String> set = new HashSet<>();
        if (raw == null) return set;
        for (String part : raw.split(",")) {
            String clean = part.trim().toLowerCase();
            if (!clean.isEmpty()) set.add(clean);
        }
        return set;
    }

    private double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        final double R = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
