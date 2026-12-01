"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ApiClientError,
  apiFetch,
  clearAuthSession,
  CORE_ORIGIN,
  DEFAULT_AVATAR_URL,
  getAccessToken,
  getStoredUser,
  resolveMediaUrl,
  updateStoredUser,
  type StoredUser,
} from "@/lib/api";

interface Candidate {
  id: number | string;
  name: string;
  age: number;
  matchScore: number;
  role: string;
  location: string;
  distance: string;
  intent: string;
  bio: string;
  work: string;
  education: string;
  loveLanguage: string;
  mbti: string;
  tags: string[];
  image: string;
  photoCount: number;
  kyc?: string;
}

interface MatchItem {
  matchId: number;
  partnerId: number;
  partnerName: string;
  partnerAge: number;
  partnerAvatar: string | null;
  partnerKyc: string;
  partnerMbti: string | null;
  soNgayChuoi: number;
  ngayTuongHop: string;
}

const TIM_KIEM_THEME_STYLE = {
  "--color-primary": "#97163c",
  "--color-primary-container": "#b83253",
  "--color-secondary": "#6e595f",
  "--color-secondary-container": "#f8dbe2",
  "--color-secondary-fixed": "#f8dbe2",
  "--color-on-secondary-fixed": "#27171c",
  "--color-tertiary": "#005a34",
  "--color-tertiary-container": "#007545",
  "--color-tertiary-fixed": "#7afbb1",
  "--color-tertiary-fixed-dim": "#5cde97",
  "--color-on-tertiary-fixed": "#002110",
  "--color-on-tertiary-fixed-variant": "#00522f",
  "--color-surface": "#fcf8f7",
  "--color-surface-container-low": "#f7f3f2",
  "--color-surface-container": "#f1edec",
  "--color-surface-container-high": "#ebe7e6",
  "--color-surface-container-highest": "#e5e2e1",
  "--color-on-surface": "#1c1b1b",
  "--color-on-surface-variant": "#584144",
  "--color-outline": "#8b7073",
  "--color-outline-variant": "#dfbfc2",
} as CSSProperties;

const FALLBACK_CANDIDATES: Candidate[] = [
  {
    id: "minh-thu",
    name: "Minh Thư",
    age: 25,
    matchScore: 98,
    role: "Thiết kế nội thất",
    location: "Hải Châu, Đà Nẵng",
    distance: "Cách bạn 3.5 km",
    intent: "Hẹn hò nghiêm túc",
    bio: "“Mình yêu những buổi sáng chậm rãi bên tách trà hoa, tìm cảm hứng từ kiến trúc cổ và những bản nhạc Indie dịu dàng. Mong tìm được một người cùng tần số để chia sẻ những cuộc trò chuyện sâu sắc.”",
    work: "Thiết kế nội thất",
    education: "Đã xác minh KYC 3D",
    loveLanguage: "Quality Time",
    mbti: "ENFJ-T • Quality Time",
    tags: ["#IndiePop", "#ĐọcSách", "#TràHoa", "#MèoCưng", "#TriểnLãm"],
    image: `${CORE_ORIGIN}/uploads/avatars/minhanh.svg`,
    photoCount: 5,
    kyc: "VERIFIED",
  },
  {
    id: "hoang-nam",
    name: "Hoàng Nam",
    age: 27,
    matchScore: 96,
    role: "Kiến trúc sư",
    location: "Sơn Trà, Đà Nẵng",
    distance: "Cách bạn 4.1 km",
    intent: "Kết nối chân thành",
    bio: "“Đam mê nghệ thuật kết cấu, chạy bộ ven biển mỗi sáng và những góc phố bình dị cuối tuần.”",
    work: "Kiến trúc sư",
    education: "Đã xác minh KYC 3D",
    loveLanguage: "Chia sẻ & Đồng hành",
    mbti: "INTJ • Chia sẻ",
    tags: ["#KiếnTrúc", "#ĐàNẵng", "#ChạyBộ"],
    image: `${CORE_ORIGIN}/uploads/avatars/hoangnam.svg`,
    photoCount: 4,
    kyc: "VERIFIED",
  },
  {
    id: "thanh-hang",
    name: "Thanh Hằng",
    age: 26,
    matchScore: 95,
    role: "Biên tập viên",
    location: "Thanh Khê, Đà Nẵng",
    distance: "Cách bạn 2.8 km",
    intent: "Tìm bạn tri kỷ lâu dài",
    bio: "“Yêu sách, cà phê trứng và những rung cảm chân thành trong từng câu chuyện đời thường.”",
    work: "Biên tập viên",
    education: "Đã xác minh KYC 3D",
    loveLanguage: "Những cuộc trò chuyện sâu sắc",
    mbti: "INFJ • Tinh tế",
    tags: ["#VănHọc", "#TràChiều", "#Podcast"],
    image: `${CORE_ORIGIN}/uploads/avatars/thaovy.svg`,
    photoCount: 4,
    kyc: "VERIFIED",
  },
  {
    id: "khanh-vy",
    name: "Khánh Vy",
    age: 24,
    matchScore: 92,
    role: "Nhiếp ảnh gia",
    location: "Quận 1, TP.HCM",
    distance: "Cách bạn 5.0 km",
    intent: "Hẹn hò nghiêm túc",
    bio: "“Lưu giữ những khoảnh khắc dịu dàng bằng máy ảnh film và yêu những buổi chiều acoustic.”",
    work: "Nhiếp ảnh gia",
    education: "Đã xác minh KYC 3D",
    loveLanguage: "Thời gian chất lượng",
    mbti: "ISFP • Nghệ thuật",
    tags: ["#NhiếpẢnh", "#Acoustic", "#CàPhê"],
    image: `${CORE_ORIGIN}/uploads/avatars/ngoclinh.svg`,
    photoCount: 5,
    kyc: "VERIFIED",
  },
];

const QUICK_TAGS = ["#ThiếtKế", "#NhiếpẢnh", "#ÂmNhạc", "#CàPhê", "#ĐọcSách"];

export default function TimKiemPage() {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>(FALLBACK_CANDIDATES);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [activeTab, setActiveTab] = useState<"discover" | "matches">("discover");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"card" | "grid">("card");

  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [maxDistanceKm, setMaxDistanceKm] = useState<string>("");
  const [kycOnly, setKycOnly] = useState(false);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);

  const [matchPopup, setMatchPopup] = useState<{ matchId?: number; partnerName: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSubtitle, setToastSubtitle] = useState<string | null>(null);

  const filterRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((title: string, subtitle?: string) => {
    setToastMessage(title);
    setToastSubtitle(subtitle || null);
    setTimeout(() => {
      setToastMessage(null);
      setToastSubtitle(null);
    }, 3200);
  }, []);

  const loadDiscovery = useCallback(async (kw?: string, gender?: string, dist?: string) => {
    const params = new URLSearchParams();
    if (kw?.trim()) params.set("keyword", kw.trim());
    if (gender && gender !== "ALL") params.set("gender", gender);
    if (dist && Number(dist) > 0) params.set("maxDistanceKm", dist);
    try {
      const res = await apiFetch<{
        candidates: Array<{
          id: number;
          hoTen: string;
          tuoi: number;
          gioiTinh: string;
          anhDaiDien: string | null;
          tieuSu: string | null;
          soThich: string[];
          trangThaiKyc: string;
          mbti: string | null;
          matchScore: number;
          distanceLabel: string;
        }>;
        hasCandidates: boolean;
        emptyMessage?: string;
      }>(`/discovery?${params.toString()}`);

      const mapped: Candidate[] = res.candidates.map((c) => ({
        id: c.id,
        name: c.hoTen,
        age: c.tuoi,
        matchScore: c.matchScore,
        role: c.mbti ? `Thành viên ${c.mbti}` : "Thành viên Amoura",
        location: "TP.HCM",
        distance: c.distanceLabel || "Gần bạn",
        intent: "Hẹn hò nghiêm túc",
        bio: c.tieuSu || "Đang tìm kiếm một kết nối chân thành trên Amoura.",
        work: c.mbti ? `MBTI ${c.mbti}` : "Thành viên Amoura",
        education: c.trangThaiKyc === "VERIFIED" ? "Đã xác minh KYC 3D" : "Chưa KYC",
        loveLanguage: "Thời gian chất lượng",
        mbti: c.mbti ? `${c.mbti} • Quality Time` : "Đang cập nhật",
        tags:
          c.soThich.length > 0
            ? c.soThich.map((t) => (t.startsWith("#") ? t : `#${t}`))
            : ["#Amoura"],
        image: resolveMediaUrl(c.anhDaiDien) || DEFAULT_AVATAR_URL,
        photoCount: 3,
        kyc: c.trangThaiKyc,
      }));
      setCandidates(mapped);
      setCurrentIndex(0);
      setEmptyMessage(mapped.length === 0 ? res.emptyMessage || "Đã hết hồ sơ phù hợp." : null);
    } catch {
      // Keep fallback cards in unauthenticated preview mode
    }
  }, []);

  const loadMatches = useCallback(async () => {
    try {
      const data = await apiFetch<MatchItem[]>("/matches");
      setMatches(data);
    } catch {
      // Ignore if unauthenticated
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
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "matches") {
      setActiveTab("matches");
    }
    void loadDiscovery("", "ALL", "");
    void loadMatches();
  }, [loadDiscovery, loadMatches]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const visibleCandidates = useMemo(() => {
    const list = kycOnly
      ? candidates.filter((c) => c.kyc === "VERIFIED")
      : candidates;
    return list;
  }, [candidates, kycOnly]);

  const safeIndex =
    visibleCandidates.length > 0
      ? Math.min(currentIndex, visibleCandidates.length - 1)
      : 0;
  const candidate = visibleCandidates[safeIndex] || null;
  const prevPeekCandidate =
    visibleCandidates.length > 1
      ? visibleCandidates[(safeIndex - 1 + visibleCandidates.length) % visibleCandidates.length]
      : null;
  const nextPeekCandidate =
    visibleCandidates.length > 1
      ? visibleCandidates[(safeIndex + 1) % visibleCandidates.length]
      : null;

  const upcomingQueue = useMemo(() => {
    if (visibleCandidates.length <= 1) return [];
    const items: Array<{ item: Candidate; deckIdx: number }> = [];
    for (let offset = 1; offset <= Math.min(3, visibleCandidates.length - 1); offset++) {
      const idx = (safeIndex + offset) % visibleCandidates.length;
      items.push({ item: visibleCandidates[idx], deckIdx: idx });
    }
    return items;
  }, [visibleCandidates, safeIndex]);

  const handlePrevSlide = () => {
    if (visibleCandidates.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + visibleCandidates.length) % visibleCandidates.length);
  };

  const handleNextSlide = () => {
    if (visibleCandidates.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % visibleCandidates.length);
  };

  const getProfileDetailHref = (id: number | string) =>
    typeof id === "number" ? `/ho-so?id=${id}` : "/ho-so";

  const handleLikeCandidate = async (target: Candidate) => {
    if (typeof target.id === "number") {
      try {
        const res = await apiFetch<{
          matched: boolean;
          matchId?: number;
          statusText: string;
          message: string;
        }>("/discovery/swipe", {
          method: "POST",
          body: JSON.stringify({ targetUserId: target.id, isLike: true }),
        });
        if (res.matched) {
          setMatchPopup({ matchId: res.matchId, partnerName: target.name });
          void loadMatches();
        } else {
          showToast(res.statusText, res.message);
        }
        const remaining = candidates.filter((c) => c.id !== target.id);
        setCandidates(remaining);
        setCurrentIndex(0);
        if (remaining.length === 0) {
          setEmptyMessage("Bạn đã xem hết hồ sơ phù hợp. Hãy mở rộng tiêu chí tìm kiếm!");
        }
        return;
      } catch (err) {
        showToast("Thông báo", err instanceof ApiClientError ? err.message : "Thao tác thất bại");
        return;
      }
    }
    showToast(`Đã thích ${target.name}!`);
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, visibleCandidates.length));
  };

  const handleUnmatch = async (matchId: number) => {
    try {
      await apiFetch(`/matches/${matchId}`, { method: "DELETE" });
      setMatches((prev) => prev.filter((m) => m.matchId !== matchId));
      showToast("Đã hủy tương hợp", "Kết nối đã được gỡ khỏi danh sách.");
    } catch (err) {
      showToast("Lỗi", err instanceof ApiClientError ? err.message : "Không thể hủy tương hợp");
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // ignore network error during logout
    } finally {
      window.dispatchEvent(new CustomEvent("amoura:disconnect-socket"));
      clearAuthSession();
      router.push("/dang-nhap");
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setGenderFilter("ALL");
    setMaxDistanceKm("");
    setKycOnly(false);
    void loadDiscovery("", "ALL", "");
    showToast("Đã đặt lại bộ lọc tìm kiếm");
  };

  const userAvatarSrc = resolveMediaUrl(currentUser?.anhDaiDien) || DEFAULT_AVATAR_URL;
  const userName = currentUser?.hoTen || "Thành viên Amoura";
  const userBalance = currentUser?.soDuXu ?? 0;

  return (
    <div
      style={TIM_KIEM_THEME_STYLE}
      className="bg-surface font-body-md text-body-md text-on-surface antialiased min-h-screen"
    >
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/35 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* 1. LEFT SIDEBAR CỐ ĐỊNH CHUẨN AMOURA CUPIDCONNECT */}
      <aside
        className={`fixed left-0 top-0 h-screen w-72 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between py-space-lg px-space-md transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col gap-space-md overflow-y-auto">
          {/* Logo Amoura CupidConnect */}
          <Link href="/trang-chu" className="flex items-center gap-space-sm px-space-sm py-space-xs">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#C81E4A] to-[#FF6B6B] flex items-center justify-center text-on-primary shadow-[0_4px_12px_rgba(184,50,83,0.25)]">
              <span
                className="material-symbols-outlined text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-headline-md text-headline-md font-extrabold tracking-tight text-on-surface leading-tight">
                  Amoura
                </span>
                <span className="text-[9px] font-bold tracking-wider bg-rose-100 text-primary px-1.5 py-0.5 rounded-full uppercase">
                  APP
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-secondary font-semibold tracking-widest uppercase">
                CupidConnect
              </span>
            </div>
          </Link>

          {/* Navigation Vertical Menu */}
          <nav className="flex flex-col gap-1 mt-space-sm">
            <Link
              href="/trang-chu"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">home</span>
                <span>Trang chủ</span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => {
                setActiveTab("discover");
                setMobileOpen(false);
              }}
              aria-current={activeTab === "discover" && pathname === "/tim-kiem" ? "page" : undefined}
              className={
                activeTab === "discover"
                  ? "flex items-center justify-between px-space-md py-space-sm rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold shadow-[0_4px_16px_rgba(151,22,60,0.25)] font-label-lg text-label-lg transition-all cursor-pointer text-left"
                  : "flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all cursor-pointer text-left"
              }
            >
              <div className="flex items-center gap-space-sm">
                <span
                  className="material-symbols-outlined text-[20px]"
                  style={activeTab === "discover" ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  explore
                </span>
                <span>Khám phá hồ sơ</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("matches");
                setMobileOpen(false);
              }}
              className={
                activeTab === "matches"
                  ? "flex items-center justify-between px-space-md py-space-sm rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold shadow-[0_4px_16px_rgba(151,22,60,0.25)] font-label-lg text-label-lg transition-all cursor-pointer text-left"
                  : "flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all cursor-pointer text-left"
              }
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">favorite_border</span>
                <span>Danh sách tương hợp</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-bold">
                {matches.length}
              </span>
            </button>

            <Link
              href="/nhan-tin"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">chat_bubble_outline</span>
                <span>Nhắn tin</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-bold">
                {matches.length > 0 ? matches.length : 0}
              </span>
            </Link>

            <Link
              href="/nhan-tin?mode=video"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">videocam</span>
                <span>Phòng chờ Video Call</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse"></span>
            </Link>

            <Link
              href="/dang-bai-viet"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">auto_stories</span>
                <span>Bảng tin khoảnh khắc</span>
              </div>
            </Link>

            <Link
              href="/trac-nghiem"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">psychology</span>
                <span>Trắc nghiệm tính cách</span>
              </div>
            </Link>

            <Link
              href="/cua-hang"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                <span>Cửa hàng Vật phẩm</span>
              </div>
              <span className="material-symbols-outlined text-[18px]">stars</span>
            </Link>

            <Link
              href="/doi-voucher"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">toll</span>
                <span>Ví Xu &amp; Đổi thưởng</span>
              </div>
            </Link>

            <Link
              href="/quan-ly-ho-so"
              className="flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px]">settings</span>
                <span>Cài đặt</span>
              </div>
            </Link>

            {currentUser?.vaiTro === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center justify-between px-space-md py-space-sm rounded-full text-primary bg-secondary-container/40 hover:bg-secondary-container font-label-lg text-label-lg transition-all"
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                  <span>Quản trị Admin</span>
                </div>
              </Link>
            )}
          </nav>
        </div>

        {/* Mini Profile góc dưới Sidebar */}
        <div className="flex flex-col gap-space-sm pt-space-sm">
          <Link
            href="/ho-so"
            className="p-space-sm bg-surface-container-low rounded-lg flex items-center justify-between shadow-[0_2px_8px_rgba(184,50,83,0.04)] hover:bg-surface-container transition-colors"
          >
            <div className="flex items-center gap-space-sm min-w-0">
              <div className="relative shrink-0">
                <img
                  alt={userName}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-fixed"
                  src={userAvatarSrc}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR_URL;
                  }}
                />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-tertiary rounded-full flex items-center justify-center text-on-tertiary shadow-sm">
                  <span className="material-symbols-outlined text-[10px]">verified</span>
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-lg text-label-lg text-on-surface font-semibold truncate max-w-[115px]">
                  {userName}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold inline-flex items-center gap-0.5 w-fit">
                  <span className="material-symbols-outlined text-[10px]">verified_user</span>
                  {currentUser?.trangThaiKyc === "VERIFIED"
                    ? "Đã xác thực KYC"
                    : currentUser?.trangThaiKyc === "PENDING"
                    ? "KYC Chờ duyệt"
                    : "Chưa KYC"}
                </span>
              </div>
            </div>
            <span className="px-space-sm py-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center gap-1 shadow-sm shrink-0">
              <span className="material-symbols-outlined text-[12px]">workspace_premium</span>
              {currentUser?.vaiTro === "ADMIN" ? "ADMIN" : "USER"}
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 px-space-md rounded-full bg-surface-container hover:bg-rose-50 text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* 2. KHU VỰC NỘI DUNG CHÍNH */}
      <div className="lg:pl-72 flex flex-col min-h-screen">
        {/* Top Header Bar tinh gọn của dashboard */}
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="h-16 w-full px-4 lg:px-space-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-space-md">
              <button
                type="button"
                aria-label="Mở menu điều hướng"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">menu</span>
              </button>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[20px]">
                  search
                </span>
                <input
                  className="w-48 sm:w-80 h-10 pl-10 pr-space-md rounded-full bg-surface-container text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-none transition-all"
                  placeholder="Tìm kiếm hồ sơ, sở thích..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setActiveTab("discover");
                      void loadDiscovery(searchQuery, genderFilter, maxDistanceKm);
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex items-center gap-space-sm sm:gap-space-md">
              <Link
                href="/doi-voucher"
                className="flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-secondary-container text-primary font-label-md text-label-md hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]">monetization_on</span>
                <span className="font-bold">{userBalance.toLocaleString("vi-VN")} Xu</span>
              </Link>
              <button
                aria-label="Thông báo"
                onClick={() => showToast("Thông báo ghép đôi", `Bạn hiện có ${matches.length} kết nối tương hợp.`)}
                className="relative w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error"></span>
              </button>
              <Link
                aria-label="Tin nhắn"
                href="/nhan-tin"
                className="relative w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center justify-center font-bold">
                  {matches.length}
                </span>
              </Link>
              <Link href="/ho-so" className="flex items-center gap-space-sm pl-space-xs">
                <div className="relative">
                  <img
                    alt={userName}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/40"
                    src={userAvatarSrc}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_AVATAR_URL;
                    }}
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-tertiary-fixed ring-2 ring-surface-container-lowest"></span>
                </div>
                <span className="hidden sm:inline font-label-lg text-label-lg text-on-surface font-semibold max-w-[130px] truncate">
                  {userName}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content View */}
        <main className="relative pt-16 bg-surface min-h-screen flex-1">
          <div className="flex flex-col w-full max-w-[1360px] mx-auto px-4 sm:px-space-xl py-space-md pb-space-xl gap-space-lg relative">
            {/* Ambient Glow Decorators */}
            <div className="absolute -top-12 left-1/4 w-96 h-96 bg-primary-fixed/25 rounded-full blur-3xl pointer-events-none -z-10"></div>
            <div className="absolute top-1/2 -right-16 w-80 h-80 bg-secondary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10"></div>

            {/* 2. SUB-TOOLBAR WITH FILTER DROPDOWN BOX & DECK CONTROLS */}
            <section className="w-full flex flex-col gap-space-sm relative z-30">
              <div className="flex flex-wrap items-center justify-between gap-space-md bg-surface-container-lowest p-space-sm px-space-md rounded-2xl shadow-[0_2px_12px_rgba(184,50,83,0.04)] border border-outline-variant/30">
                {/* Trái: Badge tần số & Nút Dropdown mở Bộ lọc */}
                <div className="flex flex-wrap items-center gap-space-md">
                  <span className="inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-secondary-container text-primary font-label-md text-label-md font-semibold">
                    <span
                      className="material-symbols-outlined text-[16px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      auto_awesome
                    </span>
                    Khám phá tần số trực quan
                  </span>

                  {/* Nút Bấm Thả Xuống (Dropdown Button) Bộ Lọc */}
                  <div className="relative" ref={filterRef}>
                    <button
                      onClick={() => setFilterOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-2 px-space-md py-1.5 rounded-full hover:bg-secondary-container/80 text-on-surface font-label-md text-label-md font-semibold border transition-all shadow-sm group cursor-pointer ${
                        filterOpen
                          ? "bg-secondary-container border-primary/50"
                          : "bg-surface-container-low border-outline-variant/40"
                      }`}
                      type="button"
                    >
                      <span className="material-symbols-outlined text-primary text-[18px]">tune</span>
                      <span>Bộ lọc hồ sơ ({visibleCandidates.length} kết quả)</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                      <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary text-[18px] transition-transform">
                        {filterOpen ? "expand_less" : "expand_more"}
                      </span>
                    </button>

                    {/* DROPDOWN BOX / POPOVER PANEL */}
                    {filterOpen && (
                      <div className="absolute left-0 top-full mt-2 w-[420px] max-w-[90vw] bg-surface-container-lowest rounded-2xl shadow-[0_16px_40px_rgba(151,22,60,0.18)] border border-outline-variant/40 p-space-lg flex flex-col gap-space-md z-50 backdrop-blur-xl">
                        {/* Header Dropdown Box */}
                        <div className="flex items-center justify-between pb-2 border-b border-surface-container">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary text-[20px]">filter_alt</span>
                            <h3 className="font-title-md text-title-md text-on-surface font-bold">
                              Bộ lọc hồ sơ tìm kiếm
                            </h3>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={handleResetFilters}
                              className="font-label-sm text-label-sm text-primary hover:underline font-semibold cursor-pointer"
                              type="button"
                            >
                              Xóa lọc
                            </button>
                            <button
                              aria-label="Đóng bộ lọc"
                              onClick={() => setFilterOpen(false)}
                              className="w-7 h-7 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[16px]">close</span>
                            </button>
                          </div>
                        </div>

                        {/* Search Input */}
                        <div className="bg-surface-container-low rounded-full p-1 pl-space-md flex items-center justify-between gap-space-sm border border-transparent focus-within:border-primary/40 focus-within:bg-surface-container-lowest transition-all">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                              search
                            </span>
                            <input
                              className="w-full bg-transparent outline-none font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant"
                              placeholder="Nhập tên, sở thích, MBTI..."
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  setActiveTab("discover");
                                  void loadDiscovery(searchQuery, genderFilter, maxDistanceKm);
                                  setFilterOpen(false);
                                }
                              }}
                            />
                          </div>
                          <button
                            aria-label="Tìm kiếm"
                            onClick={() => {
                              setActiveTab("discover");
                              void loadDiscovery(searchQuery, genderFilter, maxDistanceKm);
                              setFilterOpen(false);
                            }}
                            className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary flex items-center justify-center shrink-0 shadow-sm hover:opacity-95 cursor-pointer"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                          </button>
                        </div>

                        {/* Gợi ý từ khóa hashtags */}
                        <div className="flex flex-col gap-1.5">
                          <span className="font-label-sm text-label-sm text-secondary font-semibold uppercase tracking-wider">
                            Gợi ý tìm kiếm phổ biến
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {QUICK_TAGS.map((tag) => {
                              const kw = tag.replace("#", "");
                              const isSelected = searchQuery.toLowerCase() === kw.toLowerCase();
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => {
                                    setSearchQuery(kw);
                                    setActiveTab("discover");
                                    void loadDiscovery(kw, genderFilter, maxDistanceKm);
                                  }}
                                  className={
                                    isSelected
                                      ? "px-2.5 py-1 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-sm text-label-sm shadow-xs font-semibold cursor-pointer"
                                      : "px-2.5 py-1 rounded-full bg-surface-container-low hover:bg-secondary-container hover:text-primary text-on-surface-variant font-label-sm text-label-sm transition-colors cursor-pointer"
                                  }
                                >
                                  {tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Cặp thông số Giới tính & Khoảng cách */}
                        <div className="grid grid-cols-2 gap-space-sm">
                          <div className="bg-surface-container-low/70 rounded-xl p-space-sm flex flex-col gap-1">
                            <span className="font-label-sm text-label-sm text-secondary">Giới tính</span>
                            <select
                              value={genderFilter}
                              onChange={(e) => setGenderFilter(e.target.value)}
                              className="bg-transparent font-label-md text-label-md text-on-surface font-bold outline-none cursor-pointer"
                            >
                              <option value="ALL">Mọi giới tính</option>
                              <option value="FEMALE">Nữ</option>
                              <option value="MALE">Nam</option>
                              <option value="OTHER">Khác</option>
                            </select>
                          </div>
                          <div className="bg-surface-container-low/70 rounded-xl p-space-sm flex flex-col gap-1">
                            <span className="font-label-sm text-label-sm text-secondary">Khoảng cách</span>
                            <select
                              value={maxDistanceKm}
                              onChange={(e) => setMaxDistanceKm(e.target.value)}
                              className="bg-transparent font-label-md text-label-md text-on-surface font-bold outline-none cursor-pointer"
                            >
                              <option value="">Mọi khoảng cách</option>
                              <option value="5">&lt; 5 km</option>
                              <option value="15">&lt; 15 km</option>
                              <option value="50">&lt; 50 km</option>
                            </select>
                          </div>
                        </div>

                        {/* Checkbox KYC */}
                        <label className="flex items-center gap-space-sm p-space-sm rounded-xl bg-surface-container-low/50 cursor-pointer select-none border border-outline-variant/20">
                          <input
                            type="checkbox"
                            checked={kycOnly}
                            onChange={(e) => setKycOnly(e.target.checked)}
                            className="sr-only"
                          />
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 shadow-xs transition-colors ${
                              kycOnly
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container text-transparent border border-outline-variant"
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px] font-bold">check</span>
                          </span>
                          <div className="flex flex-col">
                            <span className="font-body-sm text-body-sm text-on-surface font-semibold">
                              Chỉ hiện hồ sơ đã xác minh KYC 3D
                            </span>
                            <span className="text-[11px] text-secondary">
                              Bỏ qua tài khoản ẩn danh, tăng độ an toàn
                            </span>
                          </div>
                        </label>

                        {/* Footer Dropdown Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-surface-container">
                          <span className="font-body-sm text-body-sm text-secondary">
                            {visibleCandidates.length} hồ sơ sẵn sàng
                          </span>
                          <button
                            onClick={() => {
                              setActiveTab("discover");
                              void loadDiscovery(searchQuery, genderFilter, maxDistanceKm);
                              setFilterOpen(false);
                              showToast("Đã áp dụng bộ lọc tìm kiếm");
                            }}
                            className="px-space-md py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md text-label-md font-bold shadow-md hover:opacity-95 transition-all cursor-pointer"
                            type="button"
                          >
                            Áp dụng bộ lọc
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="hidden xl:inline text-body-sm text-secondary">
                    Tìm thấy{" "}
                    <span className="font-label-md text-label-md font-bold text-primary">
                      {visibleCandidates.length} hồ sơ
                    </span>{" "}
                    tương thích phù hợp
                  </p>
                </div>

                {/* Phải: Bộ điều khiển lướt thẻ & Chế độ xem */}
                <div className="flex flex-wrap items-center gap-space-sm">
                  {/* Quick Navigation Counter & Buttons */}
                  {activeTab === "discover" && (
                    <div className="flex items-center bg-surface-container-low px-space-sm py-1 rounded-full border border-outline-variant/30 gap-space-xs">
                      <button
                        aria-label="Hồ sơ trước"
                        onClick={handlePrevSlide}
                        className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center cursor-pointer"
                        title="Vuốt lại hồ sơ trước"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                      </button>
                      <div className="px-space-xs flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-primary text-[16px]">
                          view_carousel
                        </span>
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Hồ sơ {visibleCandidates.length > 0 ? safeIndex + 1 : 0}
                        </span>
                        <span className="font-body-sm text-body-sm text-secondary">
                          / {visibleCandidates.length}
                        </span>
                      </div>
                      <button
                        aria-label="Hồ sơ tiếp theo"
                        onClick={handleNextSlide}
                        className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center cursor-pointer"
                        title="Lướt hồ sơ tiếp theo"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                      </button>
                    </div>
                  )}

                  {/* View Switcher */}
                  <div
                    aria-label="Chế độ xem"
                    className="bg-surface-container-low p-1 rounded-full flex items-center gap-1 border border-outline-variant/30"
                    role="tablist"
                  >
                    <button
                      onClick={() => {
                        setActiveTab("discover");
                        setViewMode("card");
                      }}
                      className={
                        activeTab === "discover" && viewMode === "card"
                          ? "px-space-md py-1.5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                          : "px-space-md py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label-md text-label-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      }
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px]">view_carousel</span>
                      <span className="hidden sm:inline">Dạng thẻ lướt (Carousel Deck)</span>
                      <span className="sm:hidden">Thẻ lướt</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("discover");
                        setViewMode("grid");
                      }}
                      className={
                        activeTab === "discover" && viewMode === "grid"
                          ? "px-space-md py-1.5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                          : "px-space-md py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label-md text-label-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      }
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px]">grid_view</span>
                      <span>Dạng lưới</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("matches")}
                      className={
                        activeTab === "matches"
                          ? "px-space-md py-1.5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md text-label-md font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                          : "px-space-md py-1.5 rounded-full text-on-surface-variant hover:text-on-surface font-label-md text-label-md font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      }
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[16px]">favorite</span>
                      <span>Tương hợp ({matches.length})</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* MAIN CONTENT STAGE */}
            {activeTab === "matches" ? (
              <section className="bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/30 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                      Danh sách Tương hợp ({matches.length})
                    </h2>
                    <p className="font-body-sm text-body-sm text-secondary">
                      Những kết nối đã thích nhau hai chiều trên Amoura
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("discover")}
                    className="px-4 py-2 rounded-full bg-secondary-container text-primary font-label-md font-bold cursor-pointer"
                  >
                    Quay lại Khám phá
                  </button>
                </div>

                {matches.length === 0 ? (
                  <div className="p-10 text-center bg-surface-container-low rounded-2xl space-y-3">
                    <p className="text-body-md text-on-surface-variant">
                      Bạn chưa tương hợp với ai, hãy tiếp tục khám phá hồ sơ!
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("discover")}
                      className="px-5 py-2.5 rounded-full bg-primary text-on-primary text-xs font-bold cursor-pointer"
                    >
                      Khám phá ngay
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {matches.map((m) => (
                      <div
                        key={m.matchId}
                        className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveMediaUrl(m.partnerAvatar) || DEFAULT_AVATAR_URL}
                            alt={m.partnerName}
                            className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/20"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_AVATAR_URL;
                            }}
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-on-surface truncate">
                              {m.partnerName}, {m.partnerAge}
                            </p>
                            <p className="text-xs text-primary font-semibold">
                              🔥 {m.soNgayChuoi} ngày chuỗi • {m.partnerMbti || "Amoura"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <Link
                            href={`/nhan-tin?matchId=${m.matchId}`}
                            className="flex-1 py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs font-bold text-center"
                          >
                            Nhắn tin
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleUnmatch(m.matchId)}
                            className="px-3.5 py-2 rounded-full bg-surface-container-lowest hover:bg-rose-50 text-xs font-semibold text-on-surface-variant hover:text-primary border border-outline-variant/30 cursor-pointer"
                          >
                            Hủy Match
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : visibleCandidates.length === 0 || !candidate ? (
              <section className="bg-surface-container-lowest rounded-3xl p-10 text-center space-y-4 border border-outline-variant/30 shadow-sm max-w-xl mx-auto my-8">
                <div className="w-16 h-16 mx-auto rounded-full bg-secondary-container text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[32px]">travel_explore</span>
                </div>
                <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                  Đã xem hết hồ sơ phù hợp
                </h2>
                <p className="font-body-md text-body-md text-secondary">
                  {emptyMessage || "Bạn đã duyệt hết hồ sơ phù hợp với tiêu chí hiện tại."}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md font-bold shadow-md cursor-pointer"
                >
                  Mở rộng tiêu chí tìm kiếm
                </button>
              </section>
            ) : viewMode === "grid" ? (
              <section className="flex flex-col gap-space-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {visibleCandidates.map((item, idx) => (
                    <article
                      key={item.id}
                      className="rounded-3xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm overflow-hidden flex flex-col group"
                    >
                      <div
                        className="relative h-72 cursor-pointer overflow-hidden"
                        onClick={() => {
                          setCurrentIndex(idx);
                          setViewMode("card");
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/90 via-transparent to-black/20" />
                        <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-sm font-bold shadow">
                          {item.matchScore}% tương hợp
                        </span>
                        <div className="absolute bottom-3 left-4 right-4 text-white">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-headline-md text-headline-md font-bold">
                              {item.name}, {item.age}
                            </h3>
                            {item.kyc === "VERIFIED" && (
                              <span
                                className="material-symbols-outlined text-tertiary-fixed text-[18px]"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                              >
                                verified
                              </span>
                            )}
                          </div>
                          <p className="text-xs opacity-90">
                            {item.distance} • {item.mbti}
                          </p>
                        </div>
                      </div>
                      <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                        <p className="font-body-sm text-body-sm text-secondary line-clamp-2 italic">
                          {item.bio}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-[11px] font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t border-outline-variant/20">
                          <Link
                            href={getProfileDetailHref(item.id)}
                            className="flex-1 py-2 rounded-full bg-surface-container hover:bg-secondary-container text-xs font-semibold text-on-surface-variant hover:text-primary text-center transition-colors"
                          >
                            Xem chi tiết hồ sơ
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleLikeCandidate(item)}
                            className="flex-1 py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs font-bold cursor-pointer flex items-center justify-center gap-1 shadow-sm hover:opacity-95"
                          >
                            <span
                              className="material-symbols-outlined text-[16px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              favorite
                            </span>
                            Thích
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ) : (
              /* 3. KHÔNG GIAN BỘ THẺ LƯỚT HỒ SƠ RỘNG RÃI (EXPANDED CAROUSEL DECK STAGE) */
              <section className="w-full flex flex-col items-center justify-center relative my-space-xs">
                <div className="relative w-full flex items-center justify-center overflow-visible py-4">
                  {/* PREVIOUS CARD (Peeking on left, 3D rotated & scaled down) */}
                  {prevPeekCandidate && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:block absolute left-4 xl:left-12 w-[340px] xl:w-[380px] h-[640px] rounded-3xl bg-surface-container-lowest/85 border border-outline-variant/30 shadow-[0_8px_24px_rgba(0,0,0,0.06)] opacity-70 scale-[0.88] -rotate-3 transition-all duration-300 pointer-events-none select-none z-0 overflow-hidden blur-[0.4px]"
                    >
                      <div className="relative w-full h-[360px]">
                        <img
                          className="w-full h-full object-cover"
                          alt={prevPeekCandidate.name}
                          src={prevPeekCandidate.image}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-transparent to-black/30"></div>
                        <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/40 text-white font-label-sm text-label-sm flex items-center gap-1">
                          ← Đã xem
                        </div>
                        <div className="absolute bottom-4 left-5 right-4 text-white">
                          <p className="font-headline-md text-headline-md font-bold leading-tight">
                            {prevPeekCandidate.name}, {prevPeekCandidate.age}
                          </p>
                          <p className="font-body-sm text-body-sm opacity-90">
                            {prevPeekCandidate.role} • {prevPeekCandidate.matchScore}% tương hợp
                          </p>
                        </div>
                      </div>
                      <div className="p-space-md bg-surface-container-low/60 h-full flex flex-col gap-2">
                        <p className="font-body-sm text-body-sm text-secondary italic line-clamp-3">
                          {prevPeekCandidate.bio}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {prevPeekCandidate.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-full bg-surface text-secondary text-[11px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* NEXT CARD (Peeking on right, 3D rotated & scaled down) */}
                  {nextPeekCandidate && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:block absolute right-4 xl:right-12 w-[340px] xl:w-[380px] h-[640px] rounded-3xl bg-surface-container-lowest/85 border border-outline-variant/30 shadow-[0_8px_24px_rgba(0,0,0,0.06)] opacity-70 scale-[0.88] rotate-3 transition-all duration-300 pointer-events-none select-none z-0 overflow-hidden blur-[0.4px]"
                    >
                      <div className="relative w-full h-[360px]">
                        <img
                          className="w-full h-full object-cover"
                          alt={nextPeekCandidate.name}
                          src={nextPeekCandidate.image}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-transparent to-black/30"></div>
                        <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/40 text-white font-label-sm text-label-sm flex items-center gap-1">
                          Tiếp theo →
                        </div>
                        <div className="absolute bottom-4 left-5 right-4 text-white">
                          <p className="font-headline-md text-headline-md font-bold leading-tight">
                            {nextPeekCandidate.name}, {nextPeekCandidate.age}
                          </p>
                          <p className="font-body-sm text-body-sm opacity-90">
                            {nextPeekCandidate.role} • {nextPeekCandidate.matchScore}% tương hợp
                          </p>
                        </div>
                      </div>
                      <div className="p-space-md bg-surface-container-low/60 h-full flex flex-col gap-2">
                        <p className="font-body-sm text-body-sm text-secondary italic line-clamp-3">
                          {nextPeekCandidate.bio}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {nextPeekCandidate.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-full bg-surface text-secondary text-[11px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* MŨI TÊN ĐIỀU HƯỚNG TRÒN LỚN NỔI (Floating Swipe Buttons) */}
                  <button
                    aria-label="Xem hồ sơ trước"
                    onClick={handlePrevSlide}
                    className="absolute left-1 md:left-6 lg:left-14 xl:left-24 top-1/2 -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 rounded-full bg-surface-container-lowest/95 backdrop-blur-md text-primary shadow-[0_8px_26px_rgba(151,22,60,0.22)] border border-outline-variant/40 flex items-center justify-center hover:scale-110 hover:bg-secondary-container transition-all cursor-pointer group"
                    title="Xem hồ sơ trước (Rewind)"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[28px] group-hover:-translate-x-0.5 transition-transform font-bold">
                      arrow_back
                    </span>
                  </button>
                  <button
                    aria-label="Lướt xem hồ sơ tiếp theo"
                    onClick={handleNextSlide}
                    className="absolute right-1 md:right-6 lg:right-14 xl:right-24 top-1/2 -translate-y-1/2 z-30 w-12 h-12 md:w-14 md:h-14 rounded-full bg-surface-container-lowest/95 backdrop-blur-md text-primary shadow-[0_8px_26px_rgba(151,22,60,0.22)] border border-outline-variant/40 flex items-center justify-center hover:scale-110 hover:bg-secondary-container transition-all cursor-pointer group"
                    title="Lướt hồ sơ tiếp theo"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[28px] group-hover:translate-x-0.5 transition-transform font-bold">
                      arrow_forward
                    </span>
                  </button>

                  {/* ACTIVE CENTER PROFILE CARD */}
                  <article className="relative z-10 w-full max-w-[680px] bg-surface-container-lowest rounded-3xl shadow-[0_16px_48px_rgba(151,22,60,0.12)] border border-outline-variant/40 overflow-hidden flex flex-col transition-all duration-300">
                    {/* Ảnh Chân Dung Lớn (Nhấn để mở trang chi tiết hồ sơ) */}
                    <Link
                      href={getProfileDetailHref(candidate.id)}
                      className="relative w-full h-[470px] select-none block group/photo"
                    >
                      <img
                        className="w-full h-full object-cover select-none group-hover/photo:scale-[1.02] transition-transform duration-500"
                        alt={`${candidate.name}, ${candidate.age}`}
                        src={candidate.image}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR_URL;
                        }}
                      />

                      {/* Huy hiệu nổi phía trên */}
                      <div className="absolute top-space-md inset-x-space-md flex items-center justify-between gap-space-sm pointer-events-none z-20">
                        <span className="px-space-md py-1 rounded-full bg-inverse-surface/65 backdrop-blur-md text-inverse-on-surface font-label-md text-label-md flex items-center gap-1.5 shadow-sm">
                          <span className="material-symbols-outlined text-[15px]">photo_library</span>
                          1 / {candidate.photoCount} Ảnh
                        </span>
                        <span className="px-space-md py-1.5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-lg text-label-lg shadow-md flex items-center gap-1.5 font-bold">
                          <span
                            className="material-symbols-outlined text-[18px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                          {candidate.matchScore}% Tần số tương hợp
                        </span>
                        <span className="px-space-md py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-primary font-label-sm text-label-sm font-bold shadow-sm flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">person</span>
                          Xem chi tiết
                        </span>
                      </div>

                      {/* Thước vạch ảnh trên đỉnh */}
                      <div className="absolute inset-x-space-md top-2 flex items-center gap-1.5 z-20">
                        <div className="h-1 flex-1 rounded-full bg-white shadow-sm"></div>
                        <div className="h-1 flex-1 rounded-full bg-white/45 backdrop-blur-sm"></div>
                        <div className="h-1 flex-1 rounded-full bg-white/45 backdrop-blur-sm"></div>
                        <div className="h-1 flex-1 rounded-full bg-white/45 backdrop-blur-sm"></div>
                        <div className="h-1 flex-1 rounded-full bg-white/45 backdrop-blur-sm"></div>
                      </div>

                      {/* Overlay mượt với Tên, KYC & Vị trí */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-inverse-surface/95 via-inverse-surface/50 to-transparent p-space-lg pt-space-xl flex flex-col gap-space-xs z-10">
                        <div className="flex flex-wrap items-center gap-space-sm">
                          <h1 className="font-headline-xl text-headline-xl text-on-primary font-extrabold tracking-tight">
                            {candidate.name}, {candidate.age}
                          </h1>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-lowest text-primary font-label-sm text-label-sm font-bold shadow-sm">
                            <span
                              className="material-symbols-outlined text-[14px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              verified
                            </span>
                            {candidate.kyc === "VERIFIED"
                              ? "Đã xác minh KYC 3D"
                              : candidate.kyc === "PENDING"
                              ? "KYC Chờ duyệt"
                              : "Thành viên mới"}
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                            Đang trực tuyến
                          </span>
                        </div>
                        <p className="font-body-md text-body-md text-on-primary/95 flex items-center gap-1 mt-0.5">
                          <span className="material-symbols-outlined text-[18px] text-primary-fixed">
                            location_on
                          </span>
                          <span>
                            {candidate.location} • {candidate.distance} • {candidate.intent}
                          </span>
                        </p>
                      </div>
                    </Link>

                    {/* Thân thẻ hồ sơ */}
                    <div className="p-space-lg flex flex-col gap-space-md bg-surface-container-lowest">
                      {/* Trích dẫn lối sống */}
                      <div className="flex flex-col gap-1 bg-surface-container-low/50 p-space-md rounded-2xl border border-outline-variant/20">
                        <div className="flex items-center gap-1.5 text-primary">
                          <span className="material-symbols-outlined text-[18px]">format_quote</span>
                          <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
                            TÂM TÌNH &amp; LỐI SỐNG
                          </span>
                        </div>
                        <p className="font-body-lg text-body-lg text-on-surface italic leading-relaxed">
                          {candidate.bio}
                        </p>
                      </div>

                      {/* 2 Hộp Thông Tin Song Song */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <div className="bg-secondary-container/40 rounded-2xl p-space-md flex flex-col gap-1 border border-outline-variant/20">
                          <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-bold flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">palette</span>
                            Nghề nghiệp &amp; Hồ sơ
                          </span>
                          <span className="font-title-md text-title-md text-on-surface font-bold">
                            {candidate.work}
                          </span>
                        </div>
                        <div className="bg-secondary-container/40 rounded-2xl p-space-md flex flex-col gap-1 border border-outline-variant/20">
                          <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-bold flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">psychology</span>
                            MBTI &amp; Tình yêu
                          </span>
                          <span className="font-title-md text-title-md text-on-surface font-bold">
                            {candidate.mbti}
                          </span>
                        </div>
                      </div>

                      {/* Hashtag sở thích */}
                      <div className="flex flex-wrap items-center gap-2">
                        {candidate.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-space-md py-1.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-md text-label-md border border-outline-variant/20 font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Chỉ giữ 2 nút hành động chính trên thẻ: Xem chi tiết hồ sơ & Thích */}
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-space-sm border-t border-outline-variant/20">
                        <Link
                          href={getProfileDetailHref(candidate.id)}
                          className="w-full sm:w-auto flex-1 py-3.5 px-space-lg rounded-full bg-surface-container-low hover:bg-secondary-container text-on-surface hover:text-primary border border-outline-variant/40 font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                        >
                          <span className="material-symbols-outlined text-[20px]">account_circle</span>
                          <span>Xem chi tiết hồ sơ</span>
                        </Link>

                        <button
                          aria-label="Thích hồ sơ"
                          onClick={() => void handleLikeCandidate(candidate)}
                          className="w-full sm:w-auto flex-1 py-3.5 px-space-xl rounded-full bg-gradient-to-r from-primary via-[#b83253] to-[#e11d48] text-on-primary font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(151,22,60,0.35)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                          type="button"
                        >
                          <span
                            className="material-symbols-outlined text-[22px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                          <span>Thích hồ sơ</span>
                        </button>
                      </div>

                      {/* Dòng hướng dẫn thao tác */}
                      <div className="text-center pt-0.5">
                        <p className="font-body-sm text-body-sm text-secondary flex items-center justify-center gap-1.5">
                          <span className="material-symbols-outlined text-[16px] text-primary">
                            touch_app
                          </span>
                          <span>
                            Bấm <strong className="text-primary font-bold">Thích hồ sơ</strong> để kết nối hoặc <strong className="text-primary font-bold">Xem chi tiết hồ sơ</strong> để xem đầy đủ thông tin
                          </span>
                        </p>
                      </div>
                    </div>
                  </article>
                </div>

                {/* Dấu chấm chỉ báo Pagination */}
                <div className="flex items-center justify-center gap-2 pt-space-xs">
                  {visibleCandidates.slice(0, 8).map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Hồ sơ ${idx + 1}`}
                      onClick={() => setCurrentIndex(idx)}
                      className={
                        idx === safeIndex
                          ? "w-8 h-2.5 rounded-full bg-primary transition-all shadow-sm cursor-pointer"
                          : "w-2.5 h-2.5 rounded-full bg-outline-variant/60 hover:bg-primary transition-all cursor-pointer"
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 4. TIẾP THEO TRONG HÀNG ĐỢI GHÉP ĐÔI (MINI QUEUE PREVIEW) */}
            {activeTab === "discover" && upcomingQueue.length > 0 && (
              <section className="flex flex-col gap-space-md pt-space-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[22px]">
                      queue_play_next
                    </span>
                    <span>Tiếp theo trong hàng đợi ghép đôi</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className="font-label-md text-label-md text-primary font-bold hover:underline cursor-pointer"
                  >
                    Xem tất cả ({visibleCandidates.length} hồ sơ)
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
                  {upcomingQueue.map(({ item, deckIdx }) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setCurrentIndex(deckIdx);
                        setViewMode("card");
                      }}
                      className="bg-surface-container-lowest rounded-2xl p-space-sm shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-all flex items-center gap-space-sm cursor-pointer border border-outline-variant/20 hover:border-primary/40 group"
                    >
                      <img
                        className="w-14 h-14 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                        alt={item.name}
                        src={item.image}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR_URL;
                        }}
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-label-lg text-label-lg text-on-surface truncate font-bold">
                          {item.name}, {item.age}
                        </span>
                        <span className="font-label-sm text-label-sm text-primary font-semibold">
                          {item.matchScore}% Tương hợp
                        </span>
                        <span className="font-body-sm text-body-sm text-secondary truncate">
                          {item.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        {/* Footer Dashboard Nhỏ Gọn */}
        <footer className="w-full bg-surface-container-low py-space-md border-t border-outline-variant/20 mt-auto">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-space-xl flex flex-col sm:flex-row items-center justify-between gap-space-sm text-secondary font-body-sm text-body-sm">
            <span>© 2025 Amoura CupidConnect. Kết nối chân thành &amp; an toàn.</span>
            <div className="flex items-center gap-space-lg">
              <a className="hover:text-on-surface transition-colors" href="#">
                Quy tắc cộng đồng
              </a>
              <a className="hover:text-on-surface transition-colors" href="#">
                Bảo mật &amp; Quyền riêng tư
              </a>
              <a className="hover:text-on-surface transition-colors" href="#">
                Trợ giúp 24/7
              </a>
            </div>
          </div>
        </footer>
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
                Tiếp tục khám phá
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Micro-interaction Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 transition-all duration-300 pointer-events-none flex items-center gap-3 px-5 py-3.5 rounded-full bg-inverse-surface text-inverse-on-surface shadow-2xl">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              favorite
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-label-md font-label-md font-bold">{toastMessage}</span>
            {toastSubtitle && (
              <span className="text-body-sm font-body-sm text-surface-variant">
                {toastSubtitle}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
