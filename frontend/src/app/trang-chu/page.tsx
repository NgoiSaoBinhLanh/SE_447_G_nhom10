"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function TrangChuPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Dành cho bạn");
  const [postText, setPostText] = useState("");
  const [likePost1, setLikePost1] = useState(false);
  const [likeCount1, setLikeCount1] = useState(42);
  const [likePost2, setLikePost2] = useState(false);
  const [likeCount2, setLikeCount2] = useState(28);
  const [likedSuggestions, setLikedSuggestions] = useState<Record<string, boolean>>({});
  const [posts, setPosts] = useState<Array<{ id: number; text: string; time: string }>>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreatePost = () => {
    if (!postText.trim()) return;
    setPosts([
      {
        id: Date.now(),
        text: postText,
        time: "Vừa xong",
      },
      ...posts,
    ]);
    setPostText("");
    showToast("Đã chia sẻ khoảnh khắc thành công!");
  };

  const toggleSuggestionLike = (name: string) => {
    setLikedSuggestions((prev) => {
      const nextState = !prev[name];
      if (nextState) {
        showToast(`Đã gửi rung động tới ${name}!`);
      }
      return { ...prev, [name]: nextState };
    });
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
                    href="/trang-chu"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">dynamic_feed</span>
                      <span>Bảng tin khoảnh khắc</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/tim-kiem"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[20px]">psychology</span>
                      <span>Trắc nghiệm tính cách</span>
                    </div>
                  </Link>

                  <Link
                    className="flex items-center justify-between px-4 py-3 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container font-semibold text-[14px] transition-colors"
                    href="/ho-so"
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
                        alt="Mai Lan"
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-primary/30"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDNle5KknZCrX6DB6pAcwAjaWXb32XviwngCJmMtTK8UHfypXAXbAYodU6Rs27txuRlzScPtiYFy-XKX11i4ixNb4B2JQ9ZVl2VnFnolcM_UPNR7BdUNeO96_sDUbTK82c8XX1Be7R8Eq2yzyDh5YrBwLtv2kDcdkM_EfkR_lSA7gq7Z-4Mt9kQu_c1FtslrwiiXAW4_v223g4GraZdyd-iOVqdiqMAgLhIAail8QL"
                      />
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[14px] text-on-surface">Mai Lan, 24</span>
                        <span
                          className="material-symbols-outlined text-primary text-[15px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          verified
                        </span>
                      </div>
                      <span className="text-[11px] text-on-surface-variant">Xác thực KYC 3D</span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                    chevron_right
                  </span>
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => showToast("Đã kích hoạt ưu đãi gói Amoura VIP Premium!")}
                    className="flex-1 py-2 px-3 rounded-full bg-primary/10 hover:bg-primary/15 text-primary text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-[16px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      workspace_premium
                    </span>
                    Nâng cấp VIP
                  </button>
                  <button
                    onClick={() => router.push("/dang-nhap")}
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
                    {["Dành cho bạn", "Đang theo dõi", "Gần bạn", "Mới nhất"].map((tab) => (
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
                  <div className="flex items-start gap-3">
                    <img
                      alt="Mai Lan"
                      className="w-10 h-10 rounded-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDNle5KknZCrX6DB6pAcwAjaWXb32XviwngCJmMtTK8UHfypXAXbAYodU6Rs27txuRlzScPtiYFy-XKX11i4ixNb4B2JQ9ZVl2VnFnolcM_UPNR7BdUNeO96_sDUbTK82c8XX1Be7R8Eq2yzyDh5YrBwLtv2kDcdkM_EfkR_lSA7gq7Z-4Mt9kQu_c1FtslrwiiXAW4_v223g4GraZdyd-iOVqdiqMAgLhIAail8QL"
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
                  <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-outline-variant/20">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-[12px] font-semibold transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-primary text-[17px]">
                          image
                        </span>
                        Ảnh
                      </button>
                      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-[12px] font-semibold transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-secondary text-[17px]">
                          videocam
                        </span>
                        Video
                      </button>
                      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-[12px] font-semibold transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-tertiary text-[17px]">
                          mood
                        </span>
                        Cảm xúc
                      </button>
                      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant text-[12px] font-semibold transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-on-surface-variant text-[17px]">
                          location_on
                        </span>
                        Vị trí
                      </button>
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

              {/* Dynamic Posts Created by User */}
              {posts.map((p) => (
                <article
                  key={p.id}
                  className="mb-6 p-5 md:p-6 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col gap-4 animate-fade-in"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        alt="Mai Lan"
                        className="w-11 h-11 rounded-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDNle5KknZCrX6DB6pAcwAjaWXb32XviwngCJmMtTK8UHfypXAXbAYodU6Rs27txuRlzScPtiYFy-XKX11i4ixNb4B2JQ9ZVl2VnFnolcM_UPNR7BdUNeO96_sDUbTK82c8XX1Be7R8Eq2yzyDh5YrBwLtv2kDcdkM_EfkR_lSA7gq7Z-4Mt9kQu_c1FtslrwiiXAW4_v223g4GraZdyd-iOVqdiqMAgLhIAail8QL"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-[15px] text-on-surface">Mai Lan, 24</h3>
                          <span
                            className="material-symbols-outlined text-primary text-[15px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                        </div>
                        <span className="text-[12px] text-on-surface-variant">Đà Nẵng • {p.time}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-[14px] text-on-surface leading-relaxed">{p.text}</p>
                </article>
              ))}

              <div className="flex flex-col gap-6">
                {/* Article 1: Thanh Hằng */}
                <article className="p-5 md:p-6 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        alt="Thanh Hằng"
                        className="w-11 h-11 rounded-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDXMkC4redRiOva47akNAXz7k5jSJVGirNSpW8OYAr54yfq0-Ec9sjFgrIuEC5h3XGPI1NrJtqSZBONeqKLvajC2CjKMI7CH54zx07czShXPMjlIVS484bdvPDl3uMcCQkjr1SNvdoscoTihkh2nysa_-Vry0EF2TWHHCO4yfWLdqD0VkIDjaBypmppPuuI4wgUwYZOKcIeTb1rjbiW48PwBCPPPFDRd1KElKyajwCd"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-[15px] text-on-surface">Thanh Hằng, 26</h3>
                          <span
                            className="material-symbols-outlined text-primary text-[15px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                            98% Tương hợp
                          </span>
                        </div>
                        <span className="text-[12px] text-on-surface-variant">Đà Nẵng • 30 phút trước</span>
                      </div>
                    </div>
                    <button className="text-on-surface-variant hover:text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">more_horiz</span>
                    </button>
                  </div>
                  <p className="text-[14px] text-on-surface leading-relaxed">
                    &quot;Hoàng hôn chiều nay đẹp đến nao lòng. Một tách trà hoa cúc và cuốn sách yêu thích... Ai cũng xứng đáng tìm được một người có thể im lặng ngồi cạnh nhau mà vẫn thấy bình yên.&quot;
                  </p>
                  <div className="rounded-xl overflow-hidden aspect-[16/10] bg-surface-container">
                    <img
                      alt="Khoảnh khắc hoàng hôn"
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDXMkC4redRiOva47akNAXz7k5jSJVGirNSpW8OYAr54yfq0-Ec9sjFgrIuEC5h3XGPI1NrJtqSZBONeqKLvajC2CjKMI7CH54zx07czShXPMjlIVS484bdvPDl3uMcCQkjr1SNvdoscoTihkh2nysa_-Vry0EF2TWHHCO4yfWLdqD0VkIDjaBypmppPuuI4wgUwYZOKcIeTb1rjbiW48PwBCPPPFDRd1KElKyajwCd"
                    />
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container border border-outline-variant/20">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">music_note</span>
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className="text-[12px] font-bold text-on-surface">
                        Until I Found You - Stephen Sanchez
                      </span>
                      <span className="text-[11px] text-on-surface-variant">Đang nghe trên Spotify</span>
                    </div>
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      graphic_eq
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          setLikePost1(!likePost1);
                          setLikeCount1(likePost1 ? likeCount1 - 1 : likeCount1 + 1);
                        }}
                        className="flex items-center gap-1.5 text-primary text-[13px] font-semibold hover:opacity-80 transition-opacity cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={{ fontVariationSettings: `'FILL' ${likePost1 ? 1 : 0}` }}
                        >
                          favorite
                        </span>
                        <span>{likeCount1} Yêu thích</span>
                      </button>
                      <button className="flex items-center gap-1.5 text-on-surface-variant text-[13px] font-semibold hover:text-on-surface transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">
                          chat_bubble_outline
                        </span>
                        <span>8 Bình luận</span>
                      </button>
                    </div>
                    <button
                      onClick={() => showToast("Đã gửi tín hiệu Phá băng tới Thanh Hằng!")}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-[12px] font-bold transition-colors cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-[16px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        bolt
                      </span>
                      Gửi tín hiệu Phá băng
                    </button>
                  </div>
                </article>

                {/* Article 2: Hoàng Nam */}
                <article className="p-5 md:p-6 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        alt="Hoàng Nam"
                        className="w-11 h-11 rounded-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTkdRp92OlOqT5Fk6BHU-kHN6zVQ1ePFK-LyquQnLkhWhTQZZSA3FZwMgOTsIebvjszdvsdls7d9TD7VEGOq3xwswBoCe13KB7E2hg64ZcU8dEW8pdUO7zyDa564dYz4FzZ3jgOXeAU5iyxH_RWnMGJJ08dOumwT25xJES-ZqZz8hlWlFLfjRWgYtRK_t0DOlY0quOK2p5SFyoJ3gF7GdlV5QbOF-ZHGIQBQgsVRG_"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-[15px] text-on-surface">Hoàng Nam, 27</h3>
                          <span
                            className="material-symbols-outlined text-primary text-[15px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                            96% Tương hợp
                          </span>
                        </div>
                        <span className="text-[12px] text-on-surface-variant">Hà Nội • 2 giờ trước</span>
                      </div>
                    </div>
                    <button className="text-on-surface-variant hover:text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">more_horiz</span>
                    </button>
                  </div>
                  <p className="text-[14px] text-on-surface leading-relaxed">
                    &quot;Vừa hoàn thành xong một dự án lớn, tự thưởng cho mình một buổi tối cà phê sách acoustic. Bạn nghĩ sao về việc cùng nhau chia sẻ câu chuyện cuối tuần qua một cuộc gọi ngắn?&quot;
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-outline-variant/20">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          setLikePost2(!likePost2);
                          setLikeCount2(likePost2 ? likeCount2 - 1 : likeCount2 + 1);
                        }}
                        className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary text-[13px] font-semibold transition-colors cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={{ fontVariationSettings: `'FILL' ${likePost2 ? 1 : 0}` }}
                        >
                          favorite_border
                        </span>
                        <span>{likeCount2} Yêu thích</span>
                      </button>
                      <button className="flex items-center gap-1.5 text-on-surface-variant text-[13px] font-semibold hover:text-on-surface transition-colors cursor-pointer">
                        <span className="material-symbols-outlined text-[20px]">
                          chat_bubble_outline
                        </span>
                        <span>5 Bình luận</span>
                      </button>
                    </div>
                    <Link
                      href="/nhan-tin"
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-on-primary text-[12px] font-bold shadow-sm shadow-primary/20 hover:opacity-95 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-[16px]">video_call</span>
                      Mời Video Call
                    </Link>
                  </div>
                </article>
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
                  {/* Suggestion 1: Đức Huy */}
                  <div className="p-3 rounded-2xl bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        alt="Đức Huy"
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJtiDOovsf1l7Y2DfTCmFGl5-FZX4hPlgxKEJtEbGStFLoSS_z4xTs237deUQUAvhqe0F-p39K3KPGvHWwR7C9hvTnkOwGrV0MGiOPbN1rk6V5UtaSubo0GXKUNp3PQMVFTmuqeuzJNCPjxOpwpJ_UaEgacS56tQCaRbQ9oUO8UNSM2ROIznwxx9Rgx5a5a4AakhsxKnoZY0EkPsUvg0KGrxJwjINngq89h_-NdOR7"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-[14px] text-on-surface">Đức Huy, 29</span>
                          <span
                            className="material-symbols-outlined text-primary text-[14px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                        </div>
                        <span className="text-[11px] text-on-surface-variant">Bác sĩ nha khoa • TP. HCM</span>
                        <span className="text-[11px] font-bold text-primary mt-0.5">
                          95% Hòa hợp tần số
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSuggestionLike("Đức Huy")}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        likedSuggestions["Đức Huy"]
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

                  {/* Suggestion 2: Hoàng Nam */}
                  <div className="p-3 rounded-2xl bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        alt="Hoàng Nam"
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCTkdRp92OlOqT5Fk6BHU-kHN6zVQ1ePFK-LyquQnLkhWhTQZZSA3FZwMgOTsIebvjszdvsdls7d9TD7VEGOq3xwswBoCe13KB7E2hg64ZcU8dEW8pdUO7zyDa564dYz4FzZ3jgOXeAU5iyxH_RWnMGJJ08dOumwT25xJES-ZqZz8hlWlFLfjRWgYtRK_t0DOlY0quOK2p5SFyoJ3gF7GdlV5QbOF-ZHGIQBQgsVRG_"
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-[14px] text-on-surface">Hoàng Nam, 27</span>
                          <span
                            className="material-symbols-outlined text-primary text-[14px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                        </div>
                        <span className="text-[11px] text-on-surface-variant">Kỹ sư phần mềm • Hà Nội</span>
                        <span className="text-[11px] font-bold text-primary mt-0.5">
                          96% Hòa hợp tần số
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSuggestionLike("Hoàng Nam")}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        likedSuggestions["Hoàng Nam"]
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

