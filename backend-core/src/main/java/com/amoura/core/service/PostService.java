package com.amoura.core.service;

import com.amoura.core.dto.PostDtos.*;
import com.amoura.core.entity.*;
import com.amoura.core.exception.ApiException;
import com.amoura.core.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.*;

@Service
public class PostService {

    private final BaiVietRepository baiVietRepository;
    private final BinhLuanRepository binhLuanRepository;
    private final BaiVietLuotThichRepository likeRepository;
    private final TuongHopRepository tuongHopRepository;
    private final HoSoNguoiDungRepository hoSoRepository;
    private final KetQuaTracNghiemRepository quizRepository;
    private final ContentModerationService moderationService;

    public PostService(
            BaiVietRepository baiVietRepository,
            BinhLuanRepository binhLuanRepository,
            BaiVietLuotThichRepository likeRepository,
            TuongHopRepository tuongHopRepository,
            HoSoNguoiDungRepository hoSoRepository,
            KetQuaTracNghiemRepository quizRepository,
            ContentModerationService moderationService
    ) {
        this.baiVietRepository = baiVietRepository;
        this.binhLuanRepository = binhLuanRepository;
        this.likeRepository = likeRepository;
        this.tuongHopRepository = tuongHopRepository;
        this.hoSoRepository = hoSoRepository;
        this.quizRepository = quizRepository;
        this.moderationService = moderationService;
    }

    /**
     * UC13 (ActivityDiagram 08_image8.png): Load feed posts ranked by distribution algorithm.
     */
    public List<PostResponseDto> getFeed(Long userId, String tab) {
        List<Long> friendIds = tuongHopRepository.findByUserId(userId).stream()
                .map(m -> m.getIdNguoiDung1().equals(userId) ? m.getIdNguoiDung2() : m.getIdNguoiDung1())
                .toList();
        List<Long> safeFriends = friendIds.isEmpty() ? List.of(-1L) : friendIds;

        List<BaiViet> posts = "mine".equalsIgnoreCase(tab)
                ? baiVietRepository.findByIdTaiKhoanAndTrangThaiNotOrderByNgayDangDesc(userId, "DELETED")
                : baiVietRepository.findFeedPosts(userId, safeFriends);

        if ("friends".equalsIgnoreCase(tab)) {
            Set<Long> fSet = new HashSet<>(friendIds);
            posts = posts.stream().filter(p -> fSet.contains(p.getIdTaiKhoan())).toList();
        }

        List<PostResponseDto> dtos = posts.stream().map(p -> toPostDto(p, userId)).toList();
        if (!"mine".equalsIgnoreCase(tab)) {
            dtos = dtos.stream()
                    .sorted((a, b) -> Double.compare(feedScore(b), feedScore(a)))
                    .toList();
        }
        return dtos;
    }

    /**
     * UC30 (ActivityDiagram 12_image12.png):
     * Step 1: Validate input (content/image format).
     * Step 2: Auto Filter/AI content moderation.
     * Step 3: Save BAI_VIET & distribute to Feed.
     */
    @Transactional
    public PostResponseDto createPost(Long userId, CreatePostRequest req) {
        String text = req.getNoiDung() != null ? req.getNoiDung().trim() : "";
        String image = req.getHinhAnh() != null ? req.getHinhAnh().trim() : "";

        if (text.isEmpty() && image.isEmpty()) {
            throw ApiException.badRequest("EMPTY_POST", "Vui lòng nhập nội dung hoặc đính kèm hình ảnh");
        }
        if (!image.isEmpty()) {
            String low = image.toLowerCase();
            if (!(low.startsWith("http://") || low.startsWith("https://")
                    || low.startsWith("/uploads/") || low.startsWith("/avatars/") || low.startsWith("/images/"))) {
                throw ApiException.badRequest("INVALID_IMAGE_URL", "Định dạng đường dẫn hình ảnh không hợp lệ");
            }
        }

        moderationService.assertCleanContent(text, "Nội dung bài viết");

        String visibility = req.getTrangThai() != null ? req.getTrangThai() : "PUBLIC";
        BaiViet saved = baiVietRepository.save(BaiViet.builder()
                .noiDung(text.isEmpty() ? null : text)
                .hinhAnh(image.isEmpty() ? null : image)
                .trangThai(visibility)
                .ngayDang(LocalDateTime.now())
                .idTaiKhoan(userId)
                .build());

        return toPostDto(saved, userId);
    }

    /**
     * UC13 (ActivityDiagram 08_image8.png): Toggle like & return updated counter.
     */
    @Transactional
    public Map<String, Object> toggleLike(Long userId, Long postId) {
        BaiViet post = baiVietRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound("POST_NOT_FOUND", "Bài viết không tồn tại"));
        if ("DELETED".equals(post.getTrangThai())) {
            throw ApiException.notFound("POST_DELETED", "Bài viết đã bị xóa");
        }

        boolean alreadyLiked = likeRepository.existsByIdBaiVietAndIdTaiKhoan(postId, userId);
        if (alreadyLiked) {
            likeRepository.deleteByIdBaiVietAndIdTaiKhoan(postId, userId);
        } else {
            likeRepository.save(BaiVietLuotThich.builder()
                    .idBaiViet(postId)
                    .idTaiKhoan(userId)
                    .ngayTao(LocalDateTime.now())
                    .build());
        }
        long count = likeRepository.countByIdBaiViet(postId);
        return Map.of(
                "postId", postId,
                "liked", !alreadyLiked,
                "likeCount", count
        );
    }

    /**
     * UC13 (ActivityDiagram 08_image8.png): Check comment content -> reject if violation -> save & return count.
     */
    @Transactional
    public Map<String, Object> addComment(Long userId, Long postId, CreateCommentRequest req) {
        BaiViet post = baiVietRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound("POST_NOT_FOUND", "Bài viết không tồn tại"));
        if ("DELETED".equals(post.getTrangThai())) {
            throw ApiException.notFound("POST_DELETED", "Bài viết đã bị xóa");
        }

        moderationService.assertCleanContent(req.getNoiDung(), "Bình luận");

        BinhLuan saved = binhLuanRepository.save(BinhLuan.builder()
                .idBaiViet(postId)
                .idTaiKhoan(userId)
                .noiDung(req.getNoiDung().trim())
                .thoiGian(LocalDateTime.now())
                .build());

        long commentCount = binhLuanRepository.countByIdBaiViet(postId);
        return Map.of(
                "comment", toCommentDto(saved),
                "commentCount", commentCount
        );
    }

    @Transactional
    public Map<String, Object> deletePost(Long userId, String role, Long postId) {
        BaiViet post = baiVietRepository.findById(postId)
                .orElseThrow(() -> ApiException.notFound("POST_NOT_FOUND", "Bài viết không tồn tại"));
        if (!post.getIdTaiKhoan().equals(userId) && !"ADMIN".equals(role)) {
            throw ApiException.forbidden("FORBIDDEN", "Bạn không có quyền xóa bài viết này");
        }
        post.setTrangThai("DELETED");
        baiVietRepository.save(post);
        return Map.of("deleted", true, "postId", postId);
    }

    private PostResponseDto toPostDto(BaiViet post, Long currentUserId) {
        HoSoNguoiDung author = hoSoRepository.findById(post.getIdTaiKhoan()).orElse(null);
        String mbti = quizRepository.findTopByIdTaiKhoanOrderByNgayThucHienDesc(post.getIdTaiKhoan())
                .map(KetQuaTracNghiem::getLoaiTinhCach).orElse(null);
        List<CommentDto> comments = binhLuanRepository.findByIdBaiVietOrderByThoiGianAsc(post.getId())
                .stream().map(this::toCommentDto).toList();

        return PostResponseDto.builder()
                .id(post.getId())
                .idTaiKhoan(post.getIdTaiKhoan())
                .authorName(author != null ? author.getHoTen() : "Thành viên Amoura")
                .authorAge(author != null ? Period.between(author.getNgaySinh(), LocalDate.now()).getYears() : null)
                .authorAvatar(author != null ? author.getAnhDaiDien() : null)
                .authorKyc(author != null ? author.getTrangThaiKyc() : "UNVERIFIED")
                .authorMbti(mbti)
                .noiDung(post.getNoiDung())
                .hinhAnh(post.getHinhAnh())
                .trangThai(post.getTrangThai())
                .ngayDang(post.getNgayDang())
                .likeCount(likeRepository.countByIdBaiViet(post.getId()))
                .commentCount(comments.size())
                .likedByMe(likeRepository.existsByIdBaiVietAndIdTaiKhoan(post.getId(), currentUserId))
                .comments(comments)
                .build();
    }

    private CommentDto toCommentDto(BinhLuan c) {
        HoSoNguoiDung author = hoSoRepository.findById(c.getIdTaiKhoan()).orElse(null);
        return CommentDto.builder()
                .id(c.getId())
                .idBaiViet(c.getIdBaiViet())
                .idTaiKhoan(c.getIdTaiKhoan())
                .authorName(author != null ? author.getHoTen() : "Thành viên Amoura")
                .authorAvatar(author != null ? author.getAnhDaiDien() : null)
                .noiDung(c.getNoiDung())
                .thoiGian(c.getThoiGian())
                .build();
    }

    private double feedScore(PostResponseDto post) {
        long hoursOld = Math.max(1, Duration.between(post.getNgayDang(), LocalDateTime.now()).toHours());
        return (post.getLikeCount() * 2.0 + post.getCommentCount() * 3.0 + 10.0) / Math.pow(hoursOld + 2.0, 0.7);
    }
}
