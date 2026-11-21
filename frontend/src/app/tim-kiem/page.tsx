"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Candidate {
  id: string;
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
}

const CANDIDATES: Candidate[] = [
  {
    id: "minh-thu",
    name: "Minh Thư",
    age: 25,
    matchScore: 98,
    role: "Thiết kế nội thất & Kiến trúc cảnh quan",
    location: "Ba Đình, Hà Nội",
    distance: "3.5 km",
    intent: "Hẹn hò nghiêm túc",
    bio: "“Yêu những buổi chiều acoustic chậm rãi, thích cùng ai đó lang thang ngắm hoa anh đào và nói về những điều bình dị. Em tin vào sự chân thành và những cái ôm dịu dàng sau ngày dài bận rộn.”",
    work: "Thiết kế nội thất & Kiến trúc cảnh quan",
    education: "ĐH Kiến Trúc Hà Nội",
    loveLanguage: "Thời gian chất lượng & Lời khẳng định",
    mbti: "ENFJ-T • Nhẹ nhàng, sâu sắc",
    tags: ["#IndiePop", "#ĐọcSách", "#TràHoa", "#NấuĂn", "#MèoCưng", "#TriểnLãm"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCNzkdpGVCm3tNoImFwW1jh4lz5FH0pFiYHxPnfzRiZnJsxoCNOcBb7SOgMkkVGbOQ7Lcqjik__Uo50bbu7nAd-WyscZRQBoGepCcDtBRlkhfFjidJAffOU3-0g0ff6NbvcrTIssxLomthbznxyzrT2LDYkWB_6SxMeskuMhHiCZ4-7l2kxkGEgEzJ_wJu0N9WfUd20EmSav7507nT4G5E5RU4d9peMIrzBOd0WVN9x",
    photoCount: 5,
  },
  {
    id: "khanh-vy",
    name: "Khánh Vy",
    age: 26,
    matchScore: 96,
    role: "Biên kịch & Podcast",
    location: "Cầu Giấy, Hà Nội",
    distance: "4.2 km",
    intent: "Tìm bạn tri kỷ lâu dài",
    bio: "“Thích kể chuyện bằng âm thanh, mê cà phê trứng sáng Chủ Nhật và những cuộc trò chuyện thâu đêm về vũ trụ và cuộc đời.”",
    work: "Biên kịch & Nhà sản xuất Podcast",
    education: "ĐH Khoa Học Xã Hội & Nhân Văn",
    loveLanguage: "Những cuộc trò chuyện sâu sắc",
    mbti: "INFJ • Nhạy cảm & Tinh tế",
    tags: ["#Podcast", "#CàPhêTrứng", "#ViếtLách", "#PhimAuteur", "#DuLịch"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAJVZm_HaQZpRca2sHg-PV0t4iM6yHLVEpAE2i7JOv7UZAprfa58Lf3Z21bOy_7FWHke1pFVOKZvhwJw18kRMkOr2tDQvZpMGLn2XToIhaD4Yh1qAs_O8TfGdArKK3IZmJ-hjNPxy0-nUumZZd7gjMSjfaFXpcHiaHdmIxzMu6-jkZ1rIZAo3-6J9K5E-65Qw3weYubjK5SKb-nVoYCBKAPoXg1AkQ3gMc3BvwG1HfE",
    photoCount: 4,
  },
  {
    id: "linh-dan",
    name: "Linh Đan",
    age: 24,
    matchScore: 94,
    role: "Giảng viên Piano",
    location: "Tây Hồ, Hà Nội",
    distance: "2.1 km",
    intent: "Kết nối cảm xúc tự nhiên",
    bio: "“Âm nhạc là ngôn ngữ thứ hai của mình. Hy vọng tìm được một người cùng đi dạo hồ Tây lúc hoàng hôn và lắng nghe những giai điệu Chopin.”",
    work: "Giảng viên Piano & Nghệ sĩ biểu diễn",
    education: "Học viện Âm nhạc Quốc gia",
    loveLanguage: "Những cử chỉ quan tâm dịu dàng",
    mbti: "ISFP • Lãng mạn & Nghệ thuật",
    tags: ["#Piano", "#CổĐiển", "#HồTây", "#LàmBánh", "#ChóCorgi"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDdFJVSWI4RvyCsLpLTF8PDMnJO-_SjrAWsYf6TE4pfuXSxXEZ2wawysqtcfqcCdGAb0IzTi9Z_JhwKi1qmFUz_huvGAhNDnwUV-Vn7OE59JDLqLD9V6bxHYpfgTmvHI1xHhwOI33xOqZ7hG2aHlCmPd02QDziwQUVXfmhpJV-fqiEM5q9tUIgcH4tGRX8RM03KBy08iQT2N-gXtQFUBZisNbsKKdw85Gm-WRd9IMNH",
    photoCount: 6,
  },
  {
    id: "phuong-thao",
    name: "Phương Thảo",
    age: 25,
    matchScore: 91,
    role: "Chuyên viên Nghiên cứu",
    location: "Hoàn Kiếm, Hà Nội",
    distance: "1.8 km",
    intent: "Tìm kiếm bạn đời nghiêm túc",
    bio: "“Đam mê văn hóa dân gian và ẩm thực phố cổ. Luôn tin rằng một tình yêu đẹp được xây dựng từ sự tôn trọng và đồng điệu tâm hồn.”",
    work: "Nghiên cứu Văn hóa & Di sản",
    education: "ĐH Quốc Gia Hà Nội",
    loveLanguage: "Hành động chăm sóc chu đáo",
    mbti: "INTJ • Thông minh & Chân thành",
    tags: ["#BảoTàng", "#LịchSử", "#PhốCổ", "#TràĐạo", "#Yoga"],
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBFpNlFpQNQnlckBMzx9iP5d_pvpbeEqyyMImG1YV_HDSPDgCYgnPtSrMbJXDdZUyHrkEJyp9dWKHq_3sCkyL_WK9QQrxrum6VQ5Bo3nz1oBRru9R49CiUspNAm8oWlML035lZhi7_qw0Bi1YCb2we0XC8gbn4P62ctECEERI71ioFql9xS8X62TfHegLCts82Z8-r8HBPWTKbBPgJfDNEy4HSDqwYtzVeyccbuwMWz",
    photoCount: 3,
  },
];

export default function TimKiemPage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"card" | "grid">("card");
  const [searchQuery, setSearchQuery] = useState("Thiết kế & Nghệ thuật");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastSubtitle, setToastSubtitle] = useState<string | null>(null);

  const candidate = CANDIDATES[currentIndex];

  const showToast = (title: string, subtitle?: string) => {
    setToastMessage(title);
    setToastSubtitle(subtitle || null);
    setTimeout(() => {
      setToastMessage(null);
      setToastSubtitle(null);
    }, 3200);
  };

  const handleNextCandidate = () => {
    setCurrentIndex((prev) => (prev + 1) % CANDIDATES.length);
  };

  const handleLike = () => {
    showToast(
      "Đã gửi Thả tim thành công!",
      `Tần số ${candidate.matchScore}% đã được gửi tới ${candidate.name}.`
    );
    setTimeout(handleNextCandidate, 800);
  };

  const handleSuperLike = () => {
    showToast(
      "Siêu Tương Hợp (Super Like)!",
      `Hồ sơ của bạn đã được ưu tiên hiển thị tới ${candidate.name}.`
    );
    setTimeout(handleNextCandidate, 800);
  };

  const handleDislike = () => {
    showToast("Đã bỏ qua hồ sơ", "Đang nạp hồ sơ tương thích tiếp theo trong hàng đợi...");
    handleNextCandidate();
  };

  return (
    <div className="bg-surface font-sans text-on-surface antialiased selection:bg-primary-fixed selection:text-primary min-h-screen">
      {/* NAVBAR */}
      <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/30 shadow-[0_4px_20px_rgba(175,34,68,0.05)]">
        <div className="h-20 max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-md">
          {/* Logo Amoura */}
          <Link className="flex items-center gap-space-sm group shrink-0" href="/trang-chu">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary via-primary-container to-secondary-container flex items-center justify-center shadow-[0_6px_20px_-2px_rgba(175,34,68,0.35)] transition-transform duration-300 group-hover:scale-105">
              <span
                className="material-symbols-outlined text-on-primary text-[24px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[22px] font-bold tracking-tight text-primary leading-none font-headline-md">
                Amoura
              </span>
              <span className="text-[11px] font-semibold text-on-surface-variant tracking-wider uppercase mt-0.5 font-label-sm">
                CupidConnect
              </span>
            </div>
          </Link>

          {/* Menu links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-label-md px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/trang-chu"
            >
              Trang chủ
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-label-md px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/trang-chu"
            >
              Bảng tin tương tác
            </Link>
            <Link
              className="bg-primary-fixed text-primary font-bold shadow-sm text-label-md px-4 py-2 rounded-full transition-colors"
              href="/tim-kiem"
            >
              Khám phá &amp; Ghép đôi
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-label-md px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/nhan-tin"
            >
              Video Call
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-label-md px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/tim-kiem"
            >
              Trắc nghiệm tần số
            </Link>
          </nav>

          {/* User & Notification Area */}
          <div className="flex items-center gap-space-sm shrink-0">
            <button
              onClick={() => showToast("Bạn có 3 tương tác ghép đôi mới!")}
              className="relative w-10 h-10 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-primary text-on-primary text-[10px] font-bold leading-none ring-2 ring-surface">
                3
              </span>
            </button>
            <Link
              className="relative w-10 h-10 rounded-full flex items-center justify-center bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              href="/nhan-tin"
            >
              <span className="material-symbols-outlined text-[22px]">chat_bubble</span>
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-secondary text-on-secondary text-[10px] font-bold leading-none ring-2 ring-surface">
                5
              </span>
            </Link>
            <div className="h-6 w-px bg-outline-variant/40 mx-0.5 hidden sm:block"></div>
            <Link
              className="flex items-center gap-space-sm py-1.5 px-2 rounded-full hover:bg-surface-container transition-colors group"
              href="/ho-so"
            >
              <div className="relative">
                <img
                  alt="Avatar người dùng"
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAa8pJgMZUu_6rAVdKQhEfUWzQ6dcqjbXBWzpVfdPmJ_nr7QYXLJnZj7uGJwRzLwH7_glXyDYgKVKf7Uv7ytO1ljWrBgmbJf9EjceE7kL7FoweDBVv3-tsaD7cdiRbOjYD08qgnew07BeUBM1x2Y9tSY_nzXgIxKcv5b3pX7EE9OXJdYrswvQNyDH3LSlVzwWE3XOoyykomnYig8G2zHOQD8yrm1irsrXYiAQAQAeuk"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-surface"></span>
              </div>
              <div className="hidden md:flex items-center gap-1.5">
                <span className="font-semibold text-body-sm text-on-surface group-hover:text-primary transition-colors max-w-[110px] truncate">
                  Mai Lan
                </span>
                <span
                  className="material-symbols-outlined text-primary text-[17px] leading-none shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  title="Tài khoản đã xác thực danh tính KYC"
                >
                  verified
                </span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full pt-20 bg-surface min-h-[calc(100vh-14rem)] overflow-hidden">
        <div className="flex flex-col w-full">
          <div className="max-w-[1280px] mx-auto w-full px-margin md:px-margin-tablet lg:px-margin-desktop py-6">
            {/* Top Status Bar & View Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-fixed text-primary text-label-md font-label-md shadow-sm">
                  <span
                    className="material-symbols-outlined text-[18px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    auto_awesome
                  </span>
                  <span>Khám phá tần số trực quan</span>
                </div>
                <p className="text-body-sm font-body-sm text-on-surface-variant hidden sm:inline">
                  Tìm thấy <span className="font-bold text-primary">148 hồ sơ</span> tương thích trên 90% tại Hà Nội
                </p>
              </div>

              {/* View Switcher */}
              <div className="flex items-center p-1 rounded-full bg-surface-container shadow-inner">
                <button
                  onClick={() => setViewMode("card")}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-label-md font-label-md transition-all duration-200 cursor-pointer ${
                    viewMode === "card"
                      ? "bg-surface-container-lowest text-primary shadow-sm"
                      : "text-on-surface-variant hover:text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">view_carousel</span>
                  <span>Thẻ lướt cảm xúc</span>
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-label-md font-label-md transition-all duration-200 cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-surface-container-lowest text-primary shadow-sm"
                      : "text-on-surface-variant hover:text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">grid_view</span>
                  <span>Dạng lưới</span>
                </button>
              </div>
            </div>

            {/* Main Dual Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
              {/* LEFT COLUMN: Filters & Search List */}
              <aside className="lg:col-span-4 flex flex-col gap-5 bg-surface-container-low p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between pb-1 border-b border-outline-variant/30">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">search</span>
                    </div>
                    <div>
                      <h2 className="text-headline-sm font-headline-sm text-on-surface">
                        Tìm kiếm hồ sơ
                      </h2>
                      <p className="text-body-sm font-body-sm text-on-surface-variant">
                        Tìm thấy <span className="font-bold text-primary">{CANDIDATES.length} kết quả</span> phù hợp
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      showToast("Đã xóa bộ lọc tìm kiếm");
                    }}
                    className="text-label-sm font-label-sm text-tertiary hover:text-primary transition-colors py-1 px-2.5 rounded-full hover:bg-surface-container cursor-pointer"
                  >
                    Xóa lọc
                  </button>
                </div>

                {/* Ô tìm kiếm */}
                <div className="flex flex-col gap-2">
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px]">
                      search
                    </span>
                    <input
                      className="w-full pl-10 pr-12 py-2.5 rounded-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-body-md font-body-md focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all shadow-sm"
                      placeholder="Tên, sở thích, nghề nghiệp, nơi ở..."
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button
                      onClick={() => showToast(`Đang tìm kiếm theo từ khóa: "${searchQuery}"`)}
                      className="absolute right-1.5 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>

                  {/* Tags gợi ý */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <span className="text-label-sm font-label-sm text-outline font-medium">
                      Gợi ý tìm kiếm:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {["#ThiếtKế", "#NhiếpẢnh", "#HàNội", "#Piano", "#ĐọcSách"].map((t) => (
                        <button
                          key={t}
                          onClick={() => {
                            setSearchQuery(t.replace("#", ""));
                            showToast(`Đã lọc hồ sơ với chủ đề: ${t}`);
                          }}
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface-container text-on-surface-variant transition-colors hover:bg-primary-fixed hover:text-primary cursor-pointer"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Danh sách kết quả */}
                <div className="flex flex-col gap-2.5 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-label-md font-label-md text-on-surface font-semibold">
                      Danh sách gợi ý
                    </span>
                    <span className="text-[11px] text-on-surface-variant font-medium">
                      Sắp xếp: Tương thích cao
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-0.5">
                    {CANDIDATES.map((item, idx) => {
                      const isActive = idx === currentIndex;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setCurrentIndex(idx)}
                          className={`relative flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${
                            isActive
                              ? "bg-surface-container-lowest border-2 border-primary shadow-sm ring-2 ring-primary/20"
                              : "bg-surface-container-lowest hover:bg-surface-container/60 border border-outline-variant/30 shadow-sm group"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0">
                              <img
                                alt={item.name}
                                className="w-full h-full object-cover"
                                src={item.image}
                              />
                              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-surface"></span>
                            </div>
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-label-md font-label-md font-bold text-on-surface truncate">
                                  {item.name}, {item.age}
                                </span>
                                <span
                                  className="material-symbols-outlined text-primary text-[15px] leading-none shrink-0"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  verified
                                </span>
                              </div>
                              <span className="text-body-sm font-body-sm text-outline truncate">
                                {item.role} • {item.location.split(",")[0]}
                              </span>
                              <div className="flex items-center gap-1 mt-0.5">
                                <span
                                  className="material-symbols-outlined text-primary text-[13px]"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  favorite
                                </span>
                                <span className="text-label-sm font-label-sm font-bold text-primary">
                                  {item.matchScore}% Tương hợp
                                </span>
                              </div>
                            </div>
                          </div>
                          {isActive ? (
                            <span className="text-label-sm font-label-sm font-bold px-2 py-1 rounded-full bg-primary-fixed text-primary shrink-0">
                              Đang xem
                            </span>
                          ) : (
                            <button
                              aria-label="Xem hồ sơ"
                              className="w-8 h-8 rounded-full bg-surface-container group-hover:bg-primary-fixed text-on-surface-variant group-hover:text-primary flex items-center justify-center shrink-0 transition-colors"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                chevron_right
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </aside>

              {/* RIGHT COLUMN: Candidate Stage */}
              <section className="lg:col-span-8 flex flex-col gap-6">
                {/* FEATURED HERO MATCH CARD */}
                <div className="relative w-full rounded-2xl bg-surface-container-lowest shadow-xl overflow-hidden group border border-outline-variant/20">
                  {/* Photo stage */}
                  <div className="relative w-full h-[520px] md:h-[560px] bg-inverse-surface overflow-hidden">
                    <img
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                      src={candidate.image}
                      alt={candidate.name}
                    />

                    {/* Top Controls */}
                    <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10">
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-inverse-surface/60 backdrop-blur-md text-on-secondary text-label-sm font-label-sm">
                        <span className="material-symbols-outlined text-[14px]">photo_library</span>
                        <span>1 / {candidate.photoCount} Ảnh</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/90 backdrop-blur-md text-on-primary shadow-lg shadow-primary/30">
                        <span
                          className="material-symbols-outlined text-[16px] text-primary-fixed"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          favorite
                        </span>
                        <span className="text-label-md font-label-md font-bold tracking-tight">
                          {candidate.matchScore}% Tần số tương hợp
                        </span>
                      </div>
                      <button
                        onClick={() => showToast("Đã ghi nhận báo cáo an toàn")}
                        className="w-9 h-9 rounded-full bg-inverse-surface/60 backdrop-blur-md hover:bg-inverse-surface/80 text-on-secondary/80 hover:text-on-secondary flex items-center justify-center transition-colors cursor-pointer"
                        title="Báo cáo"
                      >
                        <span className="material-symbols-outlined text-[18px]">flag</span>
                      </button>
                    </div>

                    {/* Gradient Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface via-inverse-surface/35 to-transparent pointer-events-none"></div>

                    {/* Profile Summary on Photo */}
                    <div className="absolute bottom-6 inset-x-6 z-10 flex flex-col gap-2 text-on-primary">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-display-lg-mobile md:text-headline-lg font-display-lg text-on-primary tracking-tight font-bold drop-shadow-sm">
                          {candidate.name}, {candidate.age}
                        </h1>
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-primary text-label-sm font-label-sm shadow-sm">
                          <span
                            className="material-symbols-outlined text-[16px] text-primary"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                          <span className="font-bold">Đã xác minh KYC</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-inverse-surface/50 backdrop-blur-md text-on-primary text-label-sm font-label-sm">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>Đang trực tuyến</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-label-md font-label-md text-surface-container-high">
                        <span className="material-symbols-outlined text-[18px] text-secondary-fixed">
                          location_on
                        </span>
                        <span>
                          {candidate.location} • Cách bạn {candidate.distance}
                        </span>
                        <span className="text-outline-variant">•</span>
                        <span className="text-primary-fixed font-medium">{candidate.intent}</span>
                      </div>
                    </div>
                  </div>

                  {/* Profile Details & Deep Bio */}
                  <div className="p-6 md:p-8 flex flex-col gap-6 bg-surface-container-lowest">
                    <div className="flex flex-col gap-2">
                      <span className="text-label-md font-label-md text-primary font-bold tracking-wider uppercase">
                        Tâm tình &amp; Lối sống
                      </span>
                      <p className="text-body-lg font-body-lg text-on-surface leading-relaxed italic">
                        {candidate.bio}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3 p-3.5 rounded-DEFAULT bg-surface-container-low">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[20px]">architecture</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">
                            Nghề nghiệp
                          </span>
                          <span className="text-body-md font-body-md font-semibold text-on-surface">
                            {candidate.work}
                          </span>
                          <span className="text-body-sm font-body-sm text-outline">
                            {candidate.education}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3.5 rounded-DEFAULT bg-surface-container-low">
                        <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            volunteer_activism
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase font-semibold">
                            Ngôn ngữ tình yêu
                          </span>
                          <span className="text-body-md font-body-md font-semibold text-on-surface">
                            {candidate.loveLanguage}
                          </span>
                          <span className="text-body-sm font-body-sm text-outline">
                            {candidate.mbti}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interests */}
                    <div className="flex flex-col gap-2.5">
                      <span className="text-label-md font-label-md text-on-surface font-semibold">
                        Sở thích &amp; Gu âm nhạc
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {candidate.tags.map((tag) => (
                          <div
                            key={tag}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary-fixed/60 text-primary text-label-md font-label-md font-medium"
                          >
                            <span className="material-symbols-outlined text-[16px]">favorite</span>
                            <span>{tag}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Action Toolbar */}
                    <div className="pt-4 flex items-center justify-center gap-4 sm:gap-7 border-t border-surface-container-high/40">
                      {/* Dislike */}
                      <button
                        onClick={handleDislike}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-outline flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        title="Bỏ qua hồ sơ này"
                      >
                        <span className="material-symbols-outlined text-[28px] sm:text-[32px]">
                          close
                        </span>
                      </button>

                      {/* Superlike */}
                      <button
                        onClick={handleSuperLike}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-secondary-fixed text-secondary hover:bg-secondary-fixed-dim flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all cursor-pointer"
                        title="Siêu Thích"
                      >
                        <span
                          className="material-symbols-outlined text-[24px] sm:text-[28px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                      </button>

                      {/* Like */}
                      <button
                        onClick={handleLike}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-primary to-primary-container text-on-primary flex items-center justify-center shadow-xl shadow-primary/35 hover:scale-110 active:scale-90 transition-all group cursor-pointer"
                        title={`Thả tim kết nối cùng ${candidate.name}`}
                      >
                        <span
                          className="material-symbols-outlined text-[36px] sm:text-[44px] group-hover:scale-110 transition-transform"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          favorite
                        </span>
                      </button>

                      {/* Info */}
                      <button
                        onClick={() => showToast(`Xem đầy đủ hồ sơ của ${candidate.name}`)}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        title="Xem chi tiết"
                      >
                        <span className="material-symbols-outlined text-[24px] sm:text-[28px]">
                          info
                        </span>
                      </button>

                      {/* Video Call Proposal */}
                      <Link
                        href="/nhan-tin"
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-tertiary-fixed text-on-tertiary-fixed hover:bg-tertiary-fixed-dim flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
                        title="Hẹn hò Video Call an toàn"
                      >
                        <span
                          className="material-symbols-outlined text-[26px] sm:text-[30px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          videocam
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* UP NEXT QUEUE */}
                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">
                        queue
                      </span>
                      <h3 className="text-headline-sm font-headline-sm text-on-surface">
                        Tiếp theo trong hàng đợi ghép đôi
                      </h3>
                    </div>
                    <span className="text-label-md font-label-md text-on-surface-variant">
                      Nhấp để xem ngay
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {CANDIDATES.filter((_, idx) => idx !== currentIndex).map((c) => {
                      const idxInFull = CANDIDATES.findIndex((item) => item.id === c.id);
                      return (
                        <div
                          key={c.id}
                          onClick={() => setCurrentIndex(idxInFull)}
                          className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all cursor-pointer shadow-sm group"
                        >
                          <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0">
                            <img
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              src={c.image}
                              alt={c.name}
                            />
                            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-surface"></span>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-label-md font-label-md font-bold text-on-surface truncate">
                                {c.name}, {c.age}
                              </span>
                              <span
                                className="material-symbols-outlined text-primary text-[14px]"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                              >
                                verified
                              </span>
                            </div>
                            <span className="text-body-sm font-body-sm text-outline truncate">
                              {c.role}
                            </span>
                            <span className="text-label-sm font-label-sm font-semibold text-primary mt-0.5">
                              {c.matchScore}% hòa hợp
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/30 mt-8">
        <div className="max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-body-sm text-on-surface-variant">
          <div className="flex items-center gap-space-sm">
            <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
            </div>
            <span className="font-semibold text-primary font-label-md">Amoura CupidConnect</span>
            <span className="text-xs text-on-surface-variant/70">
              © 2025 Kết nối trái tim chân thành &amp; an toàn.
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
            <a className="hover:text-primary transition-colors" href="#">
              Trung tâm an toàn
            </a>
            <a className="hover:text-primary transition-colors" href="#">
              Tiêu chuẩn cộng đồng
            </a>
            <a className="hover:text-primary transition-colors" href="#">
              Điều khoản
            </a>
            <a className="hover:text-primary transition-colors" href="#">
              Quyền riêng tư
            </a>
            <a className="hover:text-primary transition-colors" href="#">
              Trợ giúp
            </a>
          </div>
        </div>
      </footer>

      {/* Micro-interaction Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 transition-all duration-300 pointer-events-none flex items-center gap-3 px-5 py-3.5 rounded-full bg-inverse-surface text-inverse-on-surface shadow-2xl animate-fade-in">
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

