"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiClientError,
  apiFetch,
  clearAuthSession,
  DEFAULT_AVATAR_URL,
  getAccessToken,
  getStoredUser,
  resolveMediaUrl,
  updateStoredUser,
  uploadMedia,
  type StoredUser,
} from "@/lib/api";

interface CommentItem {
  id: number;
  idBaiViet: number;
  idTaiKhoan: number;
  authorName: string;
  authorAvatar: string | null;
  noiDung: string;
  thoiGian: string;
}

interface FeedPostItem {
  id: number;
  idTaiKhoan: number;
  authorName: string;
  authorAge: number | null;
  authorAvatar: string | null;
  authorKyc: string;
  authorMbti: string | null;
  noiDung: string | null;
  hinhAnh: string | null;
  trangThai: string;
  ngayDang: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  comments: CommentItem[];
}

interface SuggestionItem {
  id: number;
  hoTen: string;
  tuoi: number;
  anhDaiDien: string | null;
  matchScore: number;
  distanceLabel: string;
  mbti: string | null;
}

export default function TrangChuPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [activeTab, setActiveTab] = useState("Dành cho bạn");
  const [postText, setPostText] = useState("");
  const [postImageUrl, setPostImageUrl] = useState<string | null>(null);
  const [postVisibility, setPostVisibility] = useState<"PUBLIC" | "FRIENDS" | "PRIVATE">("PUBLIC");
  const [feedPosts, setFeedPosts] = useState<FeedPostItem[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [postError, setPostError] = useState<string | null>(null);
  const [likedSuggestions, setLikedSuggestions] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadFeed = useCallback(async (tabLabel: string) => {
    const tabParam =
      tabLabel === "Đang theo dõi" ? "friends" : tabLabel === "Bài của tôi" ? "mine" : "all";
    try {
      const data = await apiFetch<FeedPostItem[]>(`/posts/feed?tab=${tabParam}`);
      setFeedPosts(data);
    } catch {
      // Unauthenticated preview keeps sample cards
    }
  }, []);

  useEffect(() => {
    setCurrentUser(getStoredUser());
    if (getAccessToken()) {
      apiFetch<{
        hoTen?: string;
        anhDaiDien?: string | null;
        trangThaiKyc?: string;
        soDuXu?: number | null;
      }>("/profile/me")
        .then((p) => {
          updateStoredUser({
            ...(p.hoTen ? { hoTen: p.hoTen } : {}),
            anhDaiDien: p.anhDaiDien ?? null,
            ...(p.trangThaiKyc ? { trangThaiKyc: p.trangThaiKyc } : {}),
            ...(typeof p.soDuXu === "number" ? { soDuXu: p.soDuXu } : {}),
          });
          setCurrentUser(getStoredUser());
        })
        .catch(() => {});
    }
    void loadFeed(activeTab);
    apiFetch<{ candidates: SuggestionItem[] }>("/discovery")
      .then((res) => setSuggestions((res.candidates || []).slice(0, 4)))
      .catch(() => {});
  }, [activeTab, loadFeed]);

  const handleImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostError(null);
    try {
      const url = await uploadMedia(file, "posts");
      setPostImageUrl(url);
      showToast("Đã đính kèm ảnh vào bài viết!");
    } catch (err) {
      setPostError(err instanceof ApiClientError ? err.message : "Không thể tải ảnh lên.");
    }
  };

  const handleCreatePost = async () => {
    setPostError(null);
    if (!postText.trim() && !postImageUrl) {
      setPostError("Vui lòng nhập nội dung hoặc chọn ảnh để đăng bài.");
      return;
    }
    try {
      const created = await apiFetch<FeedPostItem>("/posts", {
        method: "POST",
        body: JSON.stringify({
          noiDung: postText.trim() || undefined,
          hinhAnh: postImageUrl || undefined,
          trangThai: postVisibility,
        }),
      });
      setFeedPosts((prev) => [created, ...prev]);
      setPostText("");
      setPostImageUrl(null);
      showToast("Đã chia sẻ khoảnh khắc thành công!");
    } catch (err) {
      setPostError(
        err instanceof ApiClientError ? err.message : "Đăng bài viết thất bại."
      );
    }
  };

  const handleToggleLike = async (postId: number) => {
    try {
      const res = await apiFetch<{ liked: boolean; likeCount: number }>(
        `/posts/${postId}/like`,
        { method: "POST" }
      );
      setFeedPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: res.liked, likeCount: res.likeCount }
            : p
        )
      );
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể thả tim bài viết.");
    }
  };

  const handleSendComment = async (postId: number) => {
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;
    try {
      const res = await apiFetch<{ comment: CommentItem; commentCount: number }>(
        `/posts/${postId}/comments`,
        {
          method: "POST",
          body: JSON.stringify({ noiDung: text }),
        }
      );
      setFeedPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                commentCount: res.commentCount,
                comments: [...p.comments, res.comment],
              }
            : p
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Bình luận vi phạm tiêu chuẩn cộng đồng."
      );
    }
  };

  const handleReportPost = async (postId: number) => {
    try {
      await apiFetch("/reports", {
        method: "POST",
        body: JSON.stringify({
          loaiDoiTuong: "POST",
          idDoiTuongViPham: postId,
          lyDo: "Nội dung bài viết không phù hợp",
        }),
      });
      showToast("Đã gửi báo cáo bài viết tới Quản trị viên!");
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể báo cáo bài viết.");
    }
  };

  const toggleSuggestionLike = async (item: SuggestionItem) => {
    try {
      const res = await apiFetch<{ matched: boolean; message: string }>(
        "/discovery/swipe",
        {
          method: "POST",
          body: JSON.stringify({ targetUserId: item.id, isLike: true }),
        }
      );
      setLikedSuggestions((prev) => ({ ...prev, [item.hoTen]: true }));
      showToast(res.matched ? `It's a Match với ${item.hoTen}!` : res.message);
    } catch {
      setLikedSuggestions((prev) => ({ ...prev, [item.hoTen]: !prev[item.hoTen] }));
      showToast(`Đã gửi rung động tới ${item.hoTen}!`);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    clearAuthSession();
    router.push("/dang-nhap");
  };

  return (
    <div className="bg-surface font-sans text-on-surface antialiased selection:bg-primary-fixed selection:text-primary min-h-screen">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-4 py-2.5 rounded-full bg-primary text-white shadow-xl text-sm font-semibold flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-[18px]">favorite</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2. NAVBAR (hidden on desktop layout as per design) */}
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/30 shadow-[0_2px_16px_rgba(175,34,68,0.04)] hidden">
        <div className="h-20 max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-md">
          <Link className="flex items-center gap-space-sm group" href="/trang-chu">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary via-primary-container to-secondary-container flex items-center justify-center shadow-[0_6px_20px_-2px_rgba(175,34,68,0.35)] transition-transform duration-300 group-hover:scale-105">
              <span
                className="material-symbols-outlined text-on-primary text-[24px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[22px] font-bold tracking-tight text-primary leading-none">
                Amoura
              </span>
              <span className="text-[11px] font-semibold text-on-surface-variant tracking-wider uppercase mt-0.5">
                CupidConnect
              </span>
            </div>
          </Link>
          <nav className="hidden xl:flex items-center gap-1 lg:gap-2">
            <Link
              className="text-primary font-bold text-[14px] px-4 py-2 rounded-full bg-primary/10 transition-colors"
              href="/trang-chu"
            >
              Trang chủ
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[14px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/"
            >
              Giới thiệu
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[14px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/tim-kiem"
            >
              Tính năng
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[14px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/trang-chu"
            >
              Bảng tin tương tác
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[14px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/nhan-tin"
            >
              Video Call
            </Link>
          </nav>
          <div className="flex items-center gap-space-sm sm:gap-space-md">
            <Link
              className="hidden sm:inline-flex items-center justify-center font-semibold text-[14px] text-on-surface px-5 py-2.5 rounded-full bg-surface-container hover:bg-surface-container-high transition-colors"
              href="/dang-nhap"
            >
              Đăng nhập
            </Link>
            <Link
              className="inline-flex items-center justify-center font-semibold text-[14px] text-on-primary px-6 py-2.5 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary shadow-[0_8px_24px_-4px_rgba(175,34,68,0.38)] hover:opacity-95 transition-all duration-200"
              href="/dang-ky"
            >
              Đăng ký
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full bg-surface min-h-[calc(100vh-20rem)] overflow-hidden">
        <div className="flex flex-col w-full">
          <div className="min-h-screen bg-surface flex flex-col lg:flex-row w-full max-w-[1600px] mx-auto">
            {/* ASIDE LEFT: Navigation Sidebar */}
            <aside className="w-full lg:w-72 xl:w-80 shrink-0 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant/30 flex flex-col justify-between p-4 lg:p-6 lg:h-screen lg:sticky lg:top-0 z-30">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <Link className="flex items-center gap-space-sm group" href="/trang-chu">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary via-primary-container to-secondary-container flex items-center justify-center shadow-[0_6px_20px_-2px_rgba(175,34,68,0.35)] transition-transform group-hover:scale-105">
                      <span
                        className="material-symbols-outlined text-on-primary text-[24px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        favorite
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[22px] font-bold tracking-tight text-primary leading-none">
                        Amoura
                      </span>
                      <span className="text-[11px] font-semibold text-on-surface-variant tracking-wider uppercase mt-0.5">
                        CupidConnect
                      </span>
                    </div>
                  </Link>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary uppercase">
                    App
                  </span>
                </div>

                <nav className="flex flex-col gap-1.5">
                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-semibold text-[14px] shadow-sm shadow-primary/20"
                    href="/trang-chu"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        home
                      </span>
                      <span>Trang chủ</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/tim-kiem"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">explore</span>
                      <span>Khám phá hồ sơ</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/tim-kiem"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">favorite_border</span>
                      <span>Danh sách tương hợp</span>
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-primary/10 text-primary">
                      12
                    </span>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/nhan-tin"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
                      <span>Nhắn tin</span>
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-primary text-on-primary">
                      3
                    </span>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/nhan-tin"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">video_camera_front</span>
                      <span>Phòng chờ Video Call</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/dang-bai-viet"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">dynamic_feed</span>
                      <span>Bảng tin khoảnh khắc</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/trac-nghiem"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">psychology</span>
                      <span>Trắc nghiệm tính cách</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/cua-hang"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                      <span>Cửa hàng Vật phẩm</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/doi-voucher"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">toll</span>
                      <span>Ví Xu &amp; Đổi thưởng</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/quan-ly-ho-so"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">settings</span>
                      <span>Cài đặt</span>
                    </div>
                  </Link>
                </nav>
              </div>

              {/* Bottom user profile section */}
              <div className="mt-6 pt-4 border-t border-outline-variant/30 flex flex-col gap-3">
                <Link
                  href="/ho-so"
                  className="p-3 rounded-2xl bg-surface-container flex items-center justify-between hover:bg-surface-container-high transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        alt={currentUser?.hoTen || "Avatar"}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-primary/30"
                        src={resolveMediaUrl(currentUser?.anhDaiDien) || DEFAULT_AVATAR_URL}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR_URL;
                        }}
                      />
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[14px] text-on-surface">
                          {currentUser?.hoTen || "Mai Lan"}
                        </span>
                        <span
                          className="material-symbols-outlined text-primary text-[15px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          verified
                        </span>
                      </div>
                      <span className="text-[11px] text-on-surface-variant">
                        {currentUser?.trangThaiKyc === "VERIFIED" ? "Đã xác thực KYC" : "Thành viên Amoura"}
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                    chevron_right
                  </span>
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    href={currentUser?.vaiTro === "ADMIN" ? "/admin" : "/doi-voucher"}
                    className="flex-1 py-2 px-3 rounded-full bg-primary/10 hover:bg-primary/15 text-primary text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-[16px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      workspace_premium
                    </span>
                    {currentUser?.vaiTro === "ADMIN"
                      ? "Admin Dashboard"
                      : `${(currentUser?.soDuXu ?? 0).toLocaleString("vi-VN")} Xu`}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                    title="Đăng xuất"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* CENTER FEED: Feed & Posts */}
            <section className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 overflow-y-auto max-w-3xl mx-auto w-full">
              <div className="flex flex-col gap-4 mb-6">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h1 className="text-[22px] md:text-[26px] font-bold text-on-surface flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-primary text-[28px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      forum
                    </span>
                    Bảng Tin Khoảnh Khắc
                  </h1>
                  <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-full border border-outline-variant/30 text-[13px] font-semibold">
                    {["Dành cho bạn", "Đang theo dõi", "Bài của tôi"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                          activeTab === tab
                            ? "bg-primary text-on-primary shadow-sm"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Post Creator Box */}
                <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col gap-3.5">
                  {postError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-primary text-xs font-semibold">
                      {postError}
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <img
                      alt={currentUser?.hoTen || "Avatar"}
                      className="w-10 h-10 rounded-full object-cover"
                      src={resolveMediaUrl(currentUser?.anhDaiDien) || DEFAULT_AVATAR_URL}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_AVATAR_URL;
                      }}
                    />
                    <div className="flex-1">
                      <textarea
                        className="w-full bg-surface-container rounded-xl p-3 text-on-surface text-[14px] placeholder-on-surface-variant/70 border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                        placeholder="Chia sẻ khoảnh khắc hoặc tâm tư của bạn hôm nay..."
                        rows={2}
                        value={postText}
                        onChange={(e) => setPostText(e.target.value)}
                      />
                    </div>
                  </div>
                  {postImageUrl && (
                    <div className="relative w-40 h-28 rounded-xl overflow-hidden">
                      <img
                        src={resolveMediaUrl(postImageUrl) || postImageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPostImageUrl(null)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-outline-variant/20">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-[12px] font-semibold transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-primary text-[17px]">
                          image
                        </span>
                        Ảnh
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImagePick}
                          className="hidden"
                        />
                      </label>
                      <select
                        value={postVisibility}
                        onChange={(e) => setPostVisibility(e.target.value as "PUBLIC" | "FRIENDS" | "PRIVATE")}
                        className="px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant text-[12px] font-semibold"
                      >
                        <option value="PUBLIC">Công khai</option>
                        <option value="FRIENDS">Người tương hợp</option>
                        <option value="PRIVATE">Chỉ mình tôi</option>
                      </select>
                      <Link
                        href="/dang-bai-viet"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-[12px] font-semibold transition-colors"
                      >
                        Trình soạn nâng cao
                      </Link>
                    </div>
                    <button
                      onClick={handleCreatePost}
                      className="px-5 py-2 rounded-full font-bold text-[13px] text-on-primary bg-gradient-to-r from-primary via-primary-container to-secondary shadow-md shadow-primary/25 hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      Đăng khoảnh khắc
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Feed Posts from Database */}
              <div className="flex flex-col gap-6">
                {feedPosts.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-surface-container-low border border-outline-variant/30 text-center space-y-2">
                    <p className="text-sm font-semibold text-on-surface">
                      Chưa có bài viết nào hiển thị (hoặc hãy đăng nhập để xem bảng tin trực tiếp).
                    </p>
                    <Link href="/dang-nhap" className="inline-block text-xs font-bold text-primary hover:underline">
                      Đăng nhập ngay →
                    </Link>
                  </div>
                ) : (
                  feedPosts.map((p) => (
                    <article
                      key={p.id}
                      className="p-5 md:p-6 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col gap-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            alt={p.authorName}
                            className="w-11 h-11 rounded-full object-cover"
                            src={resolveMediaUrl(p.authorAvatar) || DEFAULT_AVATAR_URL}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_AVATAR_URL;
                            }}
                          />
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-[15px] text-on-surface">
                                {p.authorName}
                                {p.authorAge ? `, ${p.authorAge}` : ""}
                              </h3>
                              {p.authorKyc === "VERIFIED" && (
                                <span
                                  className="material-symbols-outlined text-primary text-[15px]"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  verified
                                </span>
                              )}
                              {p.authorMbti && (
                                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                                  {p.authorMbti}
                                </span>
                              )}
                            </div>
                            <span className="text-[12px] text-on-surface-variant">
                              {p.trangThai} • {new Date(p.ngayDang).toLocaleString("vi-VN")}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReportPost(p.id)}
                          title="Báo cáo bài viết"
                          className="text-on-surface-variant hover:text-primary cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">flag</span>
                        </button>
                      </div>

                      {p.noiDung && (
                        <p className="text-[14px] text-on-surface leading-relaxed">{p.noiDung}</p>
                      )}

                      {p.hinhAnh && (
                        <div className="rounded-xl overflow-hidden aspect-[16/10] bg-surface-container">
                          <img
                            alt="Khoảnh khắc"
                            className="w-full h-full object-cover"
                            src={resolveMediaUrl(p.hinhAnh) || p.hinhAnh}
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(p.id)}
                            className={`flex items-center gap-1.5 text-[13px] font-semibold transition-opacity cursor-pointer ${
                              p.likedByMe ? "text-primary" : "text-on-surface-variant hover:text-primary"
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-[20px]"
                              style={{ fontVariationSettings: `'FILL' ${p.likedByMe ? 1 : 0}` }}
                            >
                              favorite
                            </span>
                            <span>{p.likeCount} Yêu thích</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenComments((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                            }
                            className="flex items-center gap-1.5 text-on-surface-variant text-[13px] font-semibold hover:text-on-surface transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              chat_bubble_outline
                            </span>
                            <span>{p.commentCount} Bình luận</span>
                          </button>
                        </div>
                        <Link
                          href="/nhan-tin"
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-[12px] font-bold transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">bolt</span>
                          Nhắn tin
                        </Link>
                      </div>

                      {(openComments[p.id] || p.comments.length > 0) && (
                        <div className="pt-2 space-y-2 border-t border-outline-variant/15">
                          {p.comments.map((c) => (
                            <div
                              key={c.id}
                              className="px-3 py-2 rounded-xl bg-surface-container text-xs flex flex-col gap-0.5"
                            >
                              <span className="font-bold text-on-surface">{c.authorName}</span>
                              <span className="text-on-surface-variant">{c.noiDung}</span>
                            </div>
                          ))}
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={commentInputs[p.id] || ""}
                              onChange={(e) =>
                                setCommentInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleSendComment(p.id);
                                }
                              }}
                              placeholder="Viết bình luận văn minh..."
                              className="flex-1 px-3.5 py-2 rounded-full bg-surface-container text-xs outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendComment(p.id)}
                              className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-bold cursor-pointer"
                            >
                              Gửi
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </section>

            {/* ASIDE RIGHT: Suggestions & Online Contacts */}
            <aside className="w-full lg:w-80 xl:w-96 shrink-0 bg-surface-container-low border-t lg:border-t-0 lg:border-l border-outline-variant/30 p-4 lg:p-6 flex flex-col gap-6 lg:h-screen lg:sticky lg:top-0 overflow-y-auto">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-[16px] text-on-surface flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-primary text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      auto_awesome
                    </span>
                    Gợi Ý Tương Hợp
                  </h2>
                  <Link className="text-[12px] font-semibold text-primary hover:underline" href="/tim-kiem">
                    Xem tất cả
                  </Link>
                </div>

                <div className="flex flex-col gap-3">
                  {suggestions.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-2xl bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          alt={s.hoTen}
                          className="w-12 h-12 rounded-xl object-cover shrink-0"
                          src={resolveMediaUrl(s.anhDaiDien) || DEFAULT_AVATAR_URL}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                        <div className="flex flex-col">
                          <span className="font-bold text-[14px] text-on-surface">
                            {s.hoTen}, {s.tuoi}
                          </span>
                          <span className="text-[11px] text-on-surface-variant">
                            {s.distanceLabel} {s.mbti ? `• ${s.mbti}` : ""}
                          </span>
                          <span className="text-[11px] font-bold text-primary mt-0.5">
                            {s.matchScore}% Hòa hợp tần số
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleSuggestionLike(s)}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                          likedSuggestions[s.hoTen]
                            ? "bg-primary text-on-primary"
                            : "bg-primary/10 hover:bg-primary text-primary hover:text-on-primary"
                        }`}
                        title="Thích"
                      >
                        <span
                          className="material-symbols-outlined text-[18px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Online contacts */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-[16px] text-on-surface flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-500 text-[20px]">
                      fiber_manual_record
                    </span>
                    Đang Online Gần Bạn
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[11px] font-bold">
                    18 người
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="p-3 rounded-2xl bg-surface-container flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          alt="Thanh Hằng"
                          className="w-10 h-10 rounded-full object-cover"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDXMkC4redRiOva47akNAXz7k5jSJVGirNSpW8OYAr54yfq0-Ec9sjFgrIuEC5h3XGPI1NrJtqSZBONeqKLvajC2CjKMI7CH54zx07czShXPMjlIVS484bdvPDl3uMcCQkjr1SNvdoscoTihkh2nysa_-Vry0EF2TWHHCO4yfWLdqD0VkIDjaBypmppPuuI4wgUwYZOKcIeTb1rjbiW48PwBCPPPFDRd1KElKyajwCd"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-[13px] text-on-surface">Thanh Hằng, 26</span>
                        <span className="text-[11px] text-on-surface-variant">Cách bạn 2.4 km</span>
                      </div>
                    </div>
                    <Link
                      href="/nhan-tin"
                      className="px-3 py-1.5 rounded-full bg-secondary-container/20 hover:bg-secondary-container/40 text-on-secondary-container text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[14px]">videocam</span>
                      Hẹn gọi
                    </Link>
                  </div>
                </div>
              </div>

              {/* Safe Space banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-primary/10 via-primary-container/10 to-secondary/10 border border-outline-variant/30 flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-primary font-bold text-[13px]">
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  Không Gian An Toàn Amoura
                </div>
                <p className="text-[12px] text-on-surface-variant leading-relaxed">
                  Tất cả thành viên đều được xác thực sinh trắc 3D. Cuộc gọi mã hóa đầu cuối và kiểm duyệt bằng AI thông minh.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

