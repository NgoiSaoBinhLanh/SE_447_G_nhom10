"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiClientError,
  apiFetch,
  clearAuthSession,
  DEFAULT_AVATAR_URL,
  getStoredUser,
  resolveMediaUrl,
  updateStoredUser,
  type StoredUser,
} from "@/lib/api";

interface ProfileData {
  idTaiKhoan: number;
  hoTen: string;
  tuoi: number;
  gioiTinh: string;
  anhDaiDien: string | null;
  tieuSu: string | null;
  soThich: string | null;
  trangThaiKyc: string;
  mbti: string | null;
  diemTuongThich: number | null;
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
}

interface MatchRecord {
  matchId: number;
  partnerId: number;
  partnerName: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [targetUserId, setTargetUserId] = useState<number | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [userPosts, setUserPosts] = useState<FeedPostItem[]>([]);
  const [existingMatchId, setExistingMatchId] = useState<number | null>(null);
  const [likedTarget, setLikedTarget] = useState(false);
  const [matchPopup, setMatchPopup] = useState<{ matchId?: number; partnerName: string } | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Hồ sơ giả mạo hoặc spam");
  const [activeTab, setActiveTab] = useState("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    setCurrentUser(stored);

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    const parsedId = idParam ? Number(idParam) : null;
    const viewingTarget =
      parsedId && Number.isFinite(parsedId) && parsedId !== stored?.id ? parsedId : null;
    setTargetUserId(viewingTarget);

    const endpoint = viewingTarget ? `/profile/${viewingTarget}` : "/profile/me";
    apiFetch<ProfileData>(endpoint)
      .then((data) => {
        setProfile(data);
        if (!viewingTarget) {
          updateStoredUser({
            hoTen: data.hoTen,
            anhDaiDien: data.anhDaiDien,
            trangThaiKyc: data.trangThaiKyc,
          });
          setCurrentUser(getStoredUser());
        }
        apiFetch<FeedPostItem[]>(`/posts/feed?tab=${viewingTarget ? "all" : "mine"}`)
          .then((posts) => {
            setUserPosts(posts.filter((p) => p.idTaiKhoan === data.idTaiKhoan));
          })
          .catch(() => {});
      })
      .catch(() => {
        // Keep static preview if unauthenticated
      });

    if (viewingTarget) {
      apiFetch<MatchRecord[]>("/matches")
        .then((matchList) => {
          const found = matchList.find((m) => m.partnerId === viewingTarget);
          setExistingMatchId(found ? found.matchId : null);
        })
        .catch(() => {});
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLikeProfile = async () => {
    if (!profile || !targetUserId) return;
    try {
      const res = await apiFetch<{
        matched: boolean;
        matchId?: number;
        statusText: string;
        message: string;
      }>("/discovery/swipe", {
        method: "POST",
        body: JSON.stringify({ targetUserId: profile.idTaiKhoan, isLike: true }),
      });
      setLikedTarget(true);
      if (res.matched) {
        if (res.matchId) setExistingMatchId(res.matchId);
        setMatchPopup({ matchId: res.matchId, partnerName: profile.hoTen });
      } else {
        showToast(res.message || `Đã thích hồ sơ của ${profile.hoTen}!`);
      }
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể thích hồ sơ.");
    }
  };

  const handleTogglePostLike = async (postId: number) => {
    try {
      const res = await apiFetch<{ liked: boolean; likeCount: number }>(`/posts/${postId}/like`, {
        method: "POST",
      });
      setUserPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likedByMe: res.liked, likeCount: res.likeCount } : p
        )
      );
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Vui lòng đăng nhập để tương tác.");
    }
  };

  const handleSubmitReport = async () => {
    if (!profile) return;
    try {
      await apiFetch("/reports", {
        method: "POST",
        body: JSON.stringify({
          loaiDoiTuong: "USER",
          idDoiTuongViPham: profile.idTaiKhoan,
          lyDo: reportReason,
        }),
      });
      setReportModalOpen(false);
      showToast("Đã gửi báo cáo vi phạm cho quản trị viên.");
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể gửi báo cáo.");
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    clearAuthSession();
    router.push("/dang-nhap");
  };

  const isOwnProfile = !targetUserId;
  const gioiTinhLabel =
    profile?.gioiTinh === "FEMALE"
      ? "Nữ"
      : profile?.gioiTinh === "MALE"
      ? "Nam"
      : "Khác";
  const displayName = profile
    ? `${profile.hoTen}, ${profile.tuoi}`
    : currentUser?.hoTen || "Thành viên Amoura";
  const displayAvatar =
    resolveMediaUrl(profile?.anhDaiDien ?? (isOwnProfile ? currentUser?.anhDaiDien : undefined)) ||
    DEFAULT_AVATAR_URL;
  const hobbyList = (profile?.soThich || "Cà phê,Nhiếp ảnh,Du lịch")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="bg-background font-body-md text-on-surface min-h-screen">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-4 py-2.5 rounded-full bg-primary text-white shadow-xl text-sm font-semibold flex items-center gap-2 animate-bounce">
          <span className="material-symbols-outlined text-[18px]">verified</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* LEFT SIDEBAR */}
      <aside className="fixed left-0 top-0 h-screen w-72 bg-surface-container-low z-50 flex flex-col justify-between p-space-md shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-space-lg">
          <Link href="/trang-chu" className="flex items-center gap-space-sm px-space-sm py-space-xs">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-secondary-container flex items-center justify-center text-white shadow-sm">
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-md text-headline-md font-bold tracking-tight text-primary leading-none">
                Amoura
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                CupidConnect
              </span>
            </div>
          </Link>

          <nav className="flex flex-col gap-1">
            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/trang-chu"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">home</span>
                <span className="font-label-lg text-label-lg">Trang chủ</span>
              </div>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/tim-kiem"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">explore</span>
                <span className="font-label-lg text-label-lg">Khám phá hồ sơ</span>
              </div>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/tim-kiem"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">favorite</span>
                <span className="font-label-lg text-label-lg">Danh sách tương hợp</span>
              </div>
              <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-2 py-0.5 rounded-full">
                12
              </span>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/nhan-tin"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">forum</span>
                <span className="font-label-lg text-label-lg">Nhắn tin</span>
              </div>
              <span className="bg-primary-container text-on-primary font-label-sm text-label-sm px-2 py-0.5 rounded-full">
                3
              </span>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/nhan-tin"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">video_camera_front</span>
                <span className="font-label-lg text-label-lg">Phòng chờ Video Call</span>
              </div>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/trang-chu"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">auto_stories</span>
                <span className="font-label-lg text-label-lg">Bảng tin khoảnh khắc</span>
              </div>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full bg-primary text-on-primary font-label-lg shadow-sm"
              href="/ho-so"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">person</span>
                <span className="font-label-lg text-label-lg">Hồ sơ cá nhân</span>
              </div>
            </Link>

            <Link
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-all"
              href="/quan-ly-ho-so"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">settings</span>
                <span className="font-label-lg text-label-lg">Cài đặt</span>
              </div>
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between">
          <Link href="/trang-chu" className="flex items-center gap-2 text-on-surface-variant hover:text-primary">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            <span className="text-xs font-semibold">Về trang chủ</span>
          </Link>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-error transition-colors cursor-pointer"
            title="Đăng xuất"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </aside>

      {/* TOP HEADER */}
      <div className="pl-72">
        <header className="fixed top-0 left-72 right-0 h-16 bg-surface/80 backdrop-blur-xl z-40 flex items-center justify-between px-gutter shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-1.5 rounded-full w-80">
            <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
              search
            </span>
            <input
              className="bg-transparent border-none outline-none font-body-sm text-body-sm text-on-surface w-full placeholder:text-outline"
              placeholder="Tìm kiếm theo sở thích, tên..."
              type="text"
            />
          </div>
          <div className="flex items-center gap-space-md">
            <button
              onClick={() => showToast("Đã kích hoạt chế độ duyệt web an toàn")}
              className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-secondary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">security</span>
            </button>
            <button
              onClick={() => showToast("Bạn không có thông báo mới")}
              className="relative w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-secondary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"></span>
            </button>
            <Link href="/ho-so" className="flex items-center gap-2 pl-2 cursor-pointer">
              <img
                alt={currentUser?.hoTen || profile?.hoTen || "Avatar"}
                className="w-8 h-8 rounded-full object-cover"
                src={resolveMediaUrl(currentUser?.anhDaiDien) || displayAvatar}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_AVATAR_URL;
                }}
              />
              <span className="font-label-md text-label-md text-on-surface font-semibold hidden md:inline">
                {currentUser?.hoTen || profile?.hoTen || "Tài khoản"}
              </span>
            </Link>
          </div>
        </header>

        {/* MAIN PROFILE CONTENT */}
        <main className="relative pt-16 bg-background min-h-screen">
          <div className="flex flex-col w-full">
            {/* Profile Banner */}
            <div className="w-full px-space-md sm:px-gutter pt-space-md pb-space-sm max-w-7xl mx-auto">
              <div className="relative w-full h-56 sm:h-72 lg:h-80 rounded-xl overflow-hidden shadow-sm bg-surface-container">
                <div
                  className="w-full h-full bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD5gLv79iMJ-NTOEsOaNYHbDADIPBxZNe7XMlVes69ZknmFAwzgrMirAyKdc-fH9Sll0tW1NZCcMj7Nvcw8CDOMAk9nQyQimZpT6ZEsmlEtXAdezmUe1XO1umLcMaA7DztuLq6HOKhwVPDSi-7OoAY9Cwwo3xnkDUByAwTIQG8wFyQRVTtU6_XnR2Uc9CZaTDr5HhTVDZztU8rrQlfj9LGLYcxSe0cy9WKbbBnO')",
                  }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-on-surface/50 via-transparent to-black/20"></div>
                <button
                  onClick={() => showToast("Mở công cụ đổi ảnh bìa cá nhân")}
                  className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest/80 backdrop-blur-md text-on-surface hover:bg-surface-container-lowest shadow-sm transition-all font-label-sm text-label-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-primary">photo_camera</span>
                  <span className="font-semibold">Chỉnh sửa ảnh bìa</span>
                </button>
                <div className="absolute bottom-4 right-4 hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-surface-container-lowest font-label-sm text-label-sm">
                  <span className="material-symbols-outlined text-[15px] text-secondary-fixed">
                    near_me
                  </span>
                  <span>Bán đảo Sơn Trà, Đà Nẵng</span>
                </div>
              </div>

              {/* Profile Intro Card */}
              <div className="relative -mt-16 sm:-mt-20 mx-2 sm:mx-6 bg-surface-container-lowest rounded-xl p-space-md sm:p-space-lg shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
                  <div className="flex flex-col sm:flex-row items-center sm:items-end gap-space-md text-center sm:text-left">
                    <div className="relative -mt-12 sm:-mt-16">
                      <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1 bg-surface-container-lowest shadow-md overflow-hidden flex items-center justify-center">
                        <img
                          className="w-full h-full rounded-full object-cover"
                          src={displayAvatar}
                          alt={displayName}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                      </div>
                      <span
                        className="absolute bottom-2 right-2 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 border-2 border-surface-container-lowest shadow-sm"
                        title="Đang hoạt động"
                      ></span>
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                          {displayName}
                        </h1>
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm shadow-xs"
                          title="Trạng thái xác thực danh tính"
                        >
                          <span className="material-symbols-outlined text-[14px]">verified</span>
                          {profile?.trangThaiKyc === "VERIFIED"
                            ? "Xác thực KYC"
                            : profile?.trangThaiKyc === "PENDING"
                            ? "KYC Chờ duyệt"
                            : "Chưa KYC"}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[14px] text-primary">
                            local_fire_department
                          </span>
                          {profile?.diemTuongThich || 98}% {profile?.mbti ? `• ${profile.mbti}` : "Tỉ lệ hòa hợp"}
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-secondary flex items-center justify-center sm:justify-start gap-1.5">
                        <span className="material-symbols-outlined text-[17px] text-primary">
                          psychology
                        </span>
                        {profile?.mbti ? `MBTI ${profile.mbti}` : "Thành viên Amoura"} • {gioiTinhLabel} •{" "}
                        {profile?.trangThaiKyc === "VERIFIED" ? "Đã xác thực KYC" : "Chưa KYC"}
                      </p>
                      <div className="flex items-center justify-center sm:justify-start gap-space-lg pt-1 text-on-surface">
                        <div className="flex items-baseline gap-1">
                          <span className="font-title-md text-title-md font-bold text-on-surface">
                            {userPosts.length}
                          </span>
                          <span className="font-label-sm text-label-sm text-secondary">
                            Khoảnh khắc
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="font-title-md text-title-md font-bold text-primary">
                            {profile?.diemTuongThich || 90}%
                          </span>
                          <span className="font-label-sm text-label-sm text-secondary">
                            Độ tương thích
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons Cluster */}
                  <div className="flex items-center justify-center sm:justify-end gap-2.5 flex-wrap pt-2 lg:pt-0">
                    {isOwnProfile ? (
                      <>
                        <Link
                          href="/quan-ly-ho-so"
                          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-container transition-colors font-label-lg text-label-lg shadow-xs cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                          Chỉnh sửa trang cá nhân
                        </Link>
                        <Link
                          href="/dang-bai-viet"
                          className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container transition-all font-label-lg text-label-lg shadow-sm"
                        >
                          <span className="material-symbols-outlined text-[18px]">add_circle</span>
                          Đăng khoảnh khắc
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          href="/tim-kiem"
                          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-primary transition-colors font-label-lg text-label-lg shadow-xs"
                        >
                          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                          Quay lại Khám phá
                        </Link>
                        <button
                          type="button"
                          onClick={handleLikeProfile}
                          disabled={likedTarget}
                          className={`flex items-center gap-1.5 px-5 py-2 rounded-full transition-all font-label-lg text-label-lg shadow-sm cursor-pointer ${
                            likedTarget
                              ? "bg-secondary-container text-primary"
                              : "bg-primary text-on-primary hover:bg-primary-container"
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                          <span>{likedTarget ? "Đã thích hồ sơ" : "Thích hồ sơ"}</span>
                        </button>
                        {existingMatchId && (
                          <Link
                            href={`/nhan-tin?matchId=${existingMatchId}`}
                            className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-secondary-container text-primary hover:bg-primary-fixed transition-all font-label-lg text-label-lg shadow-sm"
                          >
                            <span className="material-symbols-outlined text-[18px]">forum</span>
                            Nhắn tin
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => setReportModalOpen(true)}
                          title="Báo cáo vi phạm"
                          className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-rose-50 hover:text-primary transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">flag</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Body: Two Columns */}
            <div className="w-full px-space-md sm:px-gutter py-space-md max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
                {/* LEFT COLUMN: Profile Info */}
                <div className="lg:col-span-5 flex flex-col gap-space-md">
                  {/* Bio Card */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                    <div className="flex items-center justify-between pb-space-xs">
                      <h2 className="font-title-md text-title-md font-bold text-on-surface flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[20px]">
                          format_quote
                        </span>
                        Giới thiệu bản thân
                      </h2>
                      <span
                        onClick={() => showToast("Chỉnh sửa câu giới thiệu")}
                        className="material-symbols-outlined text-[18px] text-outline cursor-pointer hover:text-primary"
                      >
                        edit
                      </span>
                    </div>
                    <p className="font-body-lg text-body-lg text-secondary leading-relaxed pt-1">
                      &quot;{profile?.tieuSu || "Yêu những buổi chiều dạo biển ngắm hoàng hôn, thích đọc sách bên ly trà hoa cúc và tìm kiếm một tâm hồn đồng điệu để cùng chia sẻ những giai điệu acoustic mộc mạc."}&quot;
                    </p>
                    <div className="flex items-center gap-2 pt-3 mt-3 border-t-0 bg-surface-container-low px-3 py-2 rounded-lg">
                      <span className="material-symbols-outlined text-primary text-[18px]">
                        verified_user
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Thành viên Verified Circle từ tháng 3, 2024
                      </span>
                    </div>
                  </div>

                  {/* Harmony & Lifestyle Matrix */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
                    <h2 className="font-title-md text-title-md font-bold text-on-surface flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">
                        psychology_alt
                      </span>
                      Thông tin tương hợp &amp; Đời sống
                    </h2>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-surface-container-low p-2.5 rounded-lg flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0">
                          <span className="font-label-md text-label-md font-bold">♉</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-secondary">
                            Cung hoàng đạo
                          </span>
                          <span className="font-label-md text-label-md font-semibold text-on-surface truncate">
                            Kim Ngưu
                          </span>
                        </div>
                      </div>

                      <div className="bg-surface-container-low p-2.5 rounded-lg flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[18px]">straighten</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-secondary">
                            Chiều cao
                          </span>
                          <span className="font-label-md text-label-md font-semibold text-on-surface truncate">
                            1m65
                          </span>
                        </div>
                      </div>

                      <div className="col-span-2 bg-surface-container-low p-2.5 rounded-lg flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[18px]">school</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-secondary">Học vấn</span>
                          <span className="font-label-md text-label-md font-semibold text-on-surface truncate">
                            Cử nhân Kiến trúc &amp; Mỹ thuật
                          </span>
                        </div>
                      </div>

                      <div className="col-span-2 bg-surface-container-low p-2.5 rounded-lg flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[18px]">local_bar</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-secondary">
                            Lối sống &amp; Thói quen
                          </span>
                          <span className="font-label-md text-label-md font-semibold text-on-surface truncate">
                            Không hút thuốc • Cocktail dịp đặc biệt
                          </span>
                        </div>
                      </div>

                      <div className="col-span-2 bg-surface-container-low p-2.5 rounded-lg flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[18px]">favorite</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-secondary">
                            Ngôn ngữ tình yêu
                          </span>
                          <span className="font-label-md text-label-md font-semibold text-on-surface truncate">
                            Thời gian chất lượng &amp; Lời khẳng định
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-1">
                      <span className="font-label-sm text-label-sm font-semibold text-secondary">
                        Sở thích &amp; Niềm đam mê
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {hobbyList.map((hobby) => (
                          <span
                            key={hobby}
                            className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[14px]">favorite</span> {hobby}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Spotify Widget */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                    <div className="flex items-center justify-between pb-2">
                      <span className="font-label-sm text-label-sm font-semibold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-tertiary-container">
                          graphic_eq
                        </span>
                        Giai điệu tâm hồn
                      </span>
                      <span className="font-label-sm text-label-sm text-primary font-medium">
                        Spotify Sync
                      </span>
                    </div>
                    <div className="p-3 bg-surface-container-low rounded-lg flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 shadow-xs bg-surface-container-highest">
                          <img
                            className="w-full h-full object-cover"
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBeUo-u7Z_6Iv6S16ZT63o6ocYrkDYuS-quMnX5mRC0hmjWWuElArpWEaoFzTf-9O7JiLKoSc5J7vZrTL46ReDrrRagozgI62sivrUQ-UkbXioFxwnxO4fRd26_kVxVeyQe11nV0OIbTJt-0tQRImf_FTlfLXcF8udgjHCBg0-5OI1ulrk1zhdupkygUbFLKFD2kgMY5i8IyL8cwZtNf1-pCpuxTrPWLdlpFsYH"
                            alt="Album cover"
                          />
                          <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                            <span className="material-symbols-outlined text-[20px] text-on-primary">
                              play_arrow
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-md text-label-md font-bold text-on-surface truncate">
                            Until I Found You
                          </span>
                          <span className="font-body-sm text-body-sm text-secondary truncate">
                            Stephen Sanchez • Đang nghe
                          </span>
                        </div>
                      </div>
                      <div className="flex items-end gap-0.5 h-6 shrink-0 text-primary">
                        <div className="w-1 bg-primary rounded-full h-3 animate-pulse"></div>
                        <div className="w-1 bg-primary rounded-full h-6 animate-pulse"></div>
                        <div className="w-1 bg-primary rounded-full h-4 animate-pulse"></div>
                        <div className="w-1 bg-primary rounded-full h-2 animate-pulse"></div>
                        <div className="w-1 bg-primary rounded-full h-5 animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  {/* Featured Photo Gallery */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <h2 className="font-title-md text-title-md font-bold text-on-surface flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[20px]">
                          photo_library
                        </span>
                        Khoảnh khắc nổi bật
                      </h2>
                      <button
                        onClick={() => showToast("Đang mở album 48 ảnh của Mai Lan")}
                        className="font-label-sm text-label-sm text-primary hover:underline font-semibold cursor-pointer"
                      >
                        Xem tất cả (48)
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {[
                        "https://lh3.googleusercontent.com/aida-public/AB6AXuDViOzvz26spcfjJTgAwejQNkSmTKRrfEjwG6VXtgAzjxTJxaIFGezRUUyWRv9l1ygxgJVE2qHGgTzI1dz7GUQdVGzK3pUb7gOBUtpG0cE_rmJSe7Bp_m2_l5cw8590Bp_bTMEkNl3SRJsCAV_-6f8qdpCogNVKzTAXoC5Ps1pdiJrVrC0vJMWCxYK4mZZRCuaIBTgCPpUiLp_zs69R0dKZv-7sozQhATHJwfZW",
                        "https://lh3.googleusercontent.com/aida-public/AB6AXuCvqCSVrLqwntD-Iv6e_aouQmu98SVijQnn7ovMfFc3iI9TqCLpuj2o5n34eWo6xMvDTuOOEF6pbJhpgldjrJGO01o8qzwqAIZLyrcGOJ4vqwKNe0-ecffNmNwyR86-5cJ482yhsu-CMpAfPi6qIY7uQ-nVaqhUOuBNpm7EhQ3Dvgf8uYzXjkZ5oK65lvUlzDU7CKCQO7SjAuqYBIZCiui3Hj2kcP_tzqYJsj13",
                        "https://lh3.googleusercontent.com/aida-public/AB6AXuD2DPhmRXS0aDD9jAm0ggA916AMOtYx1nfv9wfSkaEqkcaSw-wUcXBkOcnK7D4zbVReQ5Pq85Uha_yHMz01qZw8lulbNkgV3SW6WiiglpMvLTjmWQtBkXh3KEpOj2iHfsnU6AI3Oj0bXBJbGuSQvKEmXECcSfKZF5bNedEC7oaiYXM9xvkvV-YFNwDvupFtNYXxNQeZVraPkhpR0Rbpn3vFPS2AqahgxwDfRy79",
                        "https://lh3.googleusercontent.com/aida-public/AB6AXuA7Me4-zV74ED7RRw59vz2FRvjk-1WDNLcx3KbmDOdEa6nDnG7X8dUpseJ_pnnBAlWJCvRdoP3ZWyyWG9MOQy_d_noJfRveW_uVhvDsMjDqRRAhIYRZxXz6lC5C8L0ns3V7IN7rK0QvUGLGqdJaDc7aXhylEx_DqVqWn68Y872aiI8QTUUfvbZISU33wI_N071KbN9mLblPee1Vlv-KfTlwWJRvvZS06tSav-6O",
                        "https://lh3.googleusercontent.com/aida-public/AB6AXuD3zhB_mxupXqXFeJgULeiTy6X8HzYpX1DVZ_HmIDn3sxREa6IWsRdIkBIZDlJTiNvIqriYz40EE9mwzrUpfhehL0pwJLzqhc1HNqKxZC3jw23kw0-_ZCEtHAWcZBjorqxs_tDMqBtDVMFCnpQTlsyqbqEItHMglPvdpIrK6Z54lVSfUWD8BBRzIo9llBINf8OpCfixXCou7EnwsvuG7XQPPde_ZOyXWDyA1RoK",
                        "https://lh3.googleusercontent.com/aida-public/AB6AXuCmUH9-v_UC0NCEOga0NpvLb63049GLboZe1hhuDuRFqKrOkwP2kiMV9Z1Ol8v08aAlPJx4vENGLuye5YLqHwZ6gYPUpRVYAxtG-eOhhzBLPKtm8mSkNezLIYfgeQyM2YB00V4i9-0-dL4PHVzywp7gVJUybH8TigYDj4x4T3d99L0DZ6XkApzMxnzQe64C9DNHPbq9PseSwGudYBNJWtFPbcb6KMAPgjq86fHd",
                      ].map((imgUrl, i) => (
                        <div
                          key={i}
                          onClick={() => showToast(`Đang xem ảnh nổi bật ${i + 1}`)}
                          className="aspect-square rounded-lg overflow-hidden shadow-xs group relative cursor-pointer"
                        >
                          <img
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            src={imgUrl}
                            alt="Featured moment"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Safe Space Trust Card */}
                  <div className="bg-secondary-container/40 rounded-xl p-space-md flex items-start gap-3">
                    <span className="material-symbols-outlined text-primary text-[24px] shrink-0">
                      health_and_safety
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title-md text-title-md font-bold text-on-surface">
                        Không Gian An Toàn Amoura
                      </span>
                      <p className="font-body-sm text-body-sm text-secondary">
                        Hồ sơ của Mai Lan đã được bảo hộ danh tính và kiểm định nhân trắc học 3D. Các cuộc gọi và tin nhắn được mã hoá đầu cuối an toàn.
                      </p>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Moments Feed */}
                <div className="lg:col-span-7 flex flex-col gap-space-md">
                  {/* Post Composer (chỉ hiện khi xem hồ sơ của chính mình) */}
                  {isOwnProfile && (
                    <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          className="w-10 h-10 rounded-full object-cover shrink-0 shadow-xs"
                          src={resolveMediaUrl(currentUser?.anhDaiDien) || displayAvatar}
                          alt={currentUser?.hoTen || "Avatar"}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                        <Link
                          href="/trang-chu"
                          className="flex-1 bg-surface-container-low px-4 py-2.5 rounded-full flex items-center text-outline hover:text-on-surface-variant cursor-pointer transition-colors"
                        >
                          <span className="font-body-md text-body-md">
                            {currentUser?.hoTen || profile?.hoTen || "Bạn"} ơi, bạn đang nghĩ gì hôm nay?...
                          </span>
                        </Link>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t-0 flex-wrap gap-2">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <Link
                            href="/dang-bai-viet"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-secondary hover:bg-surface-container hover:text-primary transition-colors font-label-sm text-label-sm"
                          >
                            <span className="material-symbols-outlined text-[18px] text-primary">
                              image
                            </span>
                            <span>Ảnh</span>
                          </Link>
                          <Link
                            href="/dang-bai-viet"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-secondary hover:bg-surface-container hover:text-primary transition-colors font-label-sm text-label-sm"
                          >
                            <span className="material-symbols-outlined text-[18px] text-primary-container">
                              mood
                            </span>
                            <span>Cảm xúc</span>
                          </Link>
                        </div>
                        <Link
                          href="/dang-bai-viet"
                          className="px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-sm text-label-sm font-semibold transition-all shadow-xs"
                        >
                          Đăng khoảnh khắc
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Filter Tabs */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[
                      { key: "all", label: `Tất cả khoảnh khắc (${userPosts.length})` },
                      { key: "media", label: "Có hình ảnh" },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`px-4 py-2 rounded-full font-label-sm text-label-sm font-semibold shadow-xs shrink-0 cursor-pointer transition-colors ${
                          activeTab === tab.key
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container-lowest text-secondary hover:text-primary hover:bg-secondary-container"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Real User Posts */}
                  {(() => {
                    const shownPosts =
                      activeTab === "media"
                        ? userPosts.filter((p) => Boolean(p.hinhAnh))
                        : userPosts;
                    if (shownPosts.length === 0) {
                      return (
                        <div className="bg-surface-container-lowest rounded-xl p-8 text-center shadow-sm space-y-2">
                          <span className="material-symbols-outlined text-[36px] text-outline">
                            auto_stories
                          </span>
                          <p className="font-title-md text-title-md font-bold text-on-surface">
                            Chưa có khoảnh khắc công khai nào
                          </p>
                          <p className="font-body-sm text-body-sm text-secondary">
                            {isOwnProfile
                              ? "Hãy chia sẻ khoảnh khắc đầu tiên của bạn để thu hút người cùng tần số."
                              : `${profile?.hoTen || "Thành viên này"} chưa đăng tải khoảnh khắc nào.`}
                          </p>
                        </div>
                      );
                    }
                    return shownPosts.map((p) => (
                      <div
                        key={p.id}
                        className="bg-surface-container-lowest rounded-xl p-space-md sm:p-space-lg shadow-sm flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img
                              className="w-11 h-11 rounded-full object-cover"
                              src={resolveMediaUrl(p.authorAvatar) || displayAvatar}
                              alt={p.authorName}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DEFAULT_AVATAR_URL;
                              }}
                            />
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="font-title-md text-title-md font-bold text-on-surface">
                                  {p.authorName}
                                  {p.authorAge ? `, ${p.authorAge}` : ""}
                                </span>
                                {p.authorKyc === "VERIFIED" && (
                                  <span className="material-symbols-outlined text-primary text-[16px]">
                                    verified
                                  </span>
                                )}
                              </div>
                              <span className="font-body-sm text-body-sm text-secondary">
                                {new Date(p.ngayDang).toLocaleDateString("vi-VN")} • {p.trangThai}
                              </span>
                            </div>
                          </div>
                        </div>

                        {p.noiDung && (
                          <p className="font-body-lg text-body-lg text-on-surface leading-relaxed">
                            {p.noiDung}
                          </p>
                        )}

                        {p.hinhAnh && (
                          <div className="relative w-full rounded-lg overflow-hidden bg-surface-container max-h-[460px] shadow-xs">
                            <img
                              className="w-full h-full object-cover"
                              src={resolveMediaUrl(p.hinhAnh) || p.hinhAnh}
                              alt="Khoảnh khắc"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = DEFAULT_AVATAR_URL;
                              }}
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 flex-wrap gap-2">
                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              onClick={() => handleTogglePostLike(p.id)}
                              className="flex items-center gap-1.5 text-primary hover:opacity-85 font-label-md text-label-md cursor-pointer"
                            >
                              <span
                                className="material-symbols-outlined text-[20px] text-primary"
                                style={{ fontVariationSettings: `'FILL' ${p.likedByMe ? 1 : 0}` }}
                              >
                                favorite
                              </span>
                              <span>{p.likeCount} Yêu thích</span>
                            </button>
                            <span className="flex items-center gap-1.5 text-secondary font-label-md text-label-md">
                              <span className="material-symbols-outlined text-[20px]">
                                chat_bubble_outline
                              </span>
                              <span>{p.commentCount} Bình luận</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* It's a Match! Modal */}
      {matchPopup && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-sm w-full p-7 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-primary to-secondary text-white flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-[34px]">favorite</span>
            </div>
            <h3 className="text-2xl font-extrabold text-primary">It&apos;s a Match!</h3>
            <p className="text-sm text-on-surface-variant">
              Bạn và <strong>{matchPopup.partnerName}</strong> đã thích nhau! Hãy gửi lời chào mở đầu ngay.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href={matchPopup.matchId ? `/nhan-tin?matchId=${matchPopup.matchId}` : "/nhan-tin"}
                className="w-full py-2.5 rounded-full bg-primary text-on-primary text-sm font-bold"
              >
                Nhắn tin ngay
              </Link>
              <button
                type="button"
                onClick={() => setMatchPopup(null)}
                className="w-full py-2 rounded-full bg-surface-container text-xs font-semibold cursor-pointer"
              >
                Tiếp tục xem hồ sơ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportModalOpen && profile && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-on-surface">
              Báo cáo vi phạm: {profile.hoTen}
            </h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-surface-container-low text-xs font-medium"
            >
              <option value="Hồ sơ giả mạo hoặc spam">Hồ sơ giả mạo hoặc spam</option>
              <option value="Hình ảnh không phù hợp">Hình ảnh không phù hợp</option>
              <option value="Quấy rối hoặc ngôn từ xúc phạm">Quấy rối hoặc ngôn từ xúc phạm</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-container text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSubmitReport}
                className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Gửi báo cáo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

