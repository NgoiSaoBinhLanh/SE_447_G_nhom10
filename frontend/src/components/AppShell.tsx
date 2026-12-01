"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  apiFetch,
  clearAuthSession,
  getAccessToken,
  getStoredUser,
  resolveMediaUrl,
  updateStoredUser,
  type StoredUser,
} from "@/lib/api";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: string;
  badgeTone?: "soft" | "primary";
  trailingIcon?: string;
  matchPaths?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/trang-chu", label: "Trang chủ", icon: "home" },
  { href: "/tim-kiem", label: "Khám phá hồ sơ", icon: "explore" },
  {
    href: "/tim-kiem?tab=matches",
    label: "Danh sách tương hợp",
    icon: "favorite_border",
    badge: "12",
    badgeTone: "soft",
  },
  {
    href: "/nhan-tin",
    label: "Nhắn tin",
    icon: "chat_bubble_outline",
    badge: "3",
    badgeTone: "primary",
  },
  {
    href: "/nhan-tin?mode=video",
    label: "Phòng chờ Video Call",
    icon: "videocam",
  },
  {
    href: "/dang-bai-viet",
    label: "Bảng tin khoảnh khắc",
    icon: "auto_stories",
  },
  {
    href: "/trac-nghiem",
    label: "Trắc nghiệm tính cách",
    icon: "psychology",
  },
  {
    href: "/cua-hang",
    label: "Cửa hàng Vật phẩm",
    icon: "auto_awesome",
    trailingIcon: "stars",
  },
  {
    href: "/doi-voucher",
    label: "Ví Xu & Đổi thưởng",
    icon: "toll",
  },
  {
    href: "/ho-so",
    label: "Hồ sơ cá nhân",
    icon: "person",
  },
  {
    href: "/quan-ly-ho-so",
    label: "Cài đặt",
    icon: "settings",
  },
];

export interface AppShellProps {
  children: ReactNode;
  coinBalance?: number;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
}

export function AppShell({
  children,
  coinBalance,
  searchPlaceholder = "Tìm kiếm hồ sơ, sở thích...",
  onSearchChange,
  searchValue,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    const syncUser = () => {
      setUser(getStoredUser());
      setAvatarFailed(false);
    };
    syncUser();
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
        })
        .catch(() => {});
    }
    window.addEventListener("amoura:auth-updated", syncUser);
    return () => window.removeEventListener("amoura:auth-updated", syncUser);
  }, []);

  const avatarSrc = !avatarFailed ? resolveMediaUrl(user?.anhDaiDien) : undefined;

  const displayBalance = coinBalance ?? user?.soDuXu ?? 0;
  const initials = (user?.hoTen || "Amoura")
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      window.dispatchEvent(new CustomEvent("amoura:disconnect-socket"));
      clearAuthSession();
      setLoggingOut(false);
      setLogoutModalOpen(false);
      router.push("/dang-nhap");
    }
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface min-h-screen">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-72 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between py-space-lg px-space-md transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col gap-space-md overflow-y-auto">
          <Link
            href="/trang-chu"
            className="flex items-center gap-space-sm px-space-sm py-space-xs"
          >
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center shadow-[0_4px_12px_rgba(184,50,83,0.2)]">
              <span className="material-symbols-outlined text-on-primary text-[22px]">
                favorite
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-md text-headline-md font-bold tracking-tight text-primary leading-tight">
                Amoura
              </span>
              <span className="font-label-sm text-label-sm text-secondary font-medium tracking-wide uppercase">
                CupidConnect
              </span>
            </div>
          </Link>

          <nav className="flex flex-col gap-1 mt-space-xs">
            {NAV_ITEMS.map((item) => {
              const baseHref = item.href.split("?")[0];
              const isActive =
                pathname === baseHref && !item.href.includes("?");
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "flex items-center justify-between px-space-md py-space-sm rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold shadow-[0_4px_16px_rgba(151,22,60,0.25)] transition-all"
                      : "flex items-center justify-between px-space-md py-space-sm rounded-full text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-lg text-label-lg transition-all"
                  }
                >
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-[20px]">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={
                        item.badgeTone === "primary"
                          ? "px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm font-bold"
                          : "px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-bold"
                      }
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.trailingIcon && (
                    <span className="material-symbols-outlined text-[18px]">
                      {item.trailingIcon}
                    </span>
                  )}
                </Link>
              );
            })}
            {user?.vaiTro === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={
                  pathname === "/admin"
                    ? "flex items-center justify-between px-space-md py-space-sm rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold shadow-[0_4px_16px_rgba(151,22,60,0.25)] transition-all"
                    : "flex items-center justify-between px-space-md py-space-sm rounded-full text-primary bg-secondary-container/40 hover:bg-secondary-container font-label-lg text-label-lg transition-all"
                }
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                  <span>Quản trị Admin</span>
                </div>
              </Link>
            )}
          </nav>
        </div>

        <div className="flex flex-col gap-space-sm pt-space-sm">
          <Link
            href="/ho-so"
            className="p-space-sm bg-surface-container-low rounded-lg flex items-center justify-between shadow-[0_2px_8px_rgba(184,50,83,0.04)] hover:bg-surface-container transition-colors"
          >
            <div className="flex items-center gap-space-sm">
              <div className="relative">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user?.hoTen || "Avatar"}
                    onError={() => setAvatarFailed(true)}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-primary font-bold font-title-md text-title-md">
                    {initials || "AM"}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-tertiary rounded-full flex items-center justify-center text-on-tertiary shadow-sm">
                  <span className="material-symbols-outlined text-[10px]">
                    verified
                  </span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-label-lg text-label-lg text-on-surface font-semibold truncate max-w-[120px]">
                  {user?.hoTen || "Khách Amoura"}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold inline-flex items-center gap-0.5 w-fit">
                  <span className="material-symbols-outlined text-[10px]">
                    verified_user
                  </span>
                  {user?.trangThaiKyc === "VERIFIED"
                    ? "Đã xác thực KYC"
                    : user?.trangThaiKyc === "PENDING"
                    ? "KYC Chờ duyệt"
                    : "Chưa KYC"}
                </span>
              </div>
            </div>
            <span className="px-space-sm py-1.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-[12px]">
                workspace_premium
              </span>
              {user?.vaiTro === "ADMIN" ? "ADMIN" : "USER"}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="w-full py-2 px-space-md rounded-full bg-surface-container hover:bg-rose-50 text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-72">
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-surface/80 backdrop-blur-xl z-40 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="h-16 w-full px-4 lg:px-space-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-space-md">
              <button
                type="button"
                aria-label="Mở menu điều hướng"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">
                  menu
                </span>
              </button>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  name="globalSearch"
                  value={searchValue}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-48 sm:w-80 h-10 pl-10 pr-space-md rounded-full bg-surface-container text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-space-sm sm:gap-space-md">
              <Link
                href="/doi-voucher"
                className="flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-secondary-container text-primary font-label-md text-label-md hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]">
                  monetization_on
                </span>
                <span className="font-bold">
                  {displayBalance.toLocaleString("vi-VN")} Xu
                </span>
              </Link>
              <Link
                href="/dang-bai-viet"
                title="Tạo khoảnh khắc mới"
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">
                  add_circle
                </span>
              </Link>
              <Link
                href="/quan-ly-ho-so"
                title="Quản lý hồ sơ cá nhân"
                className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">
                  tune
                </span>
              </Link>
              <Link
                href="/ho-so"
                title={user?.hoTen ? `Hồ sơ: ${user.hoTen}` : "Hồ sơ cá nhân"}
                className="w-8 h-8 rounded-full bg-primary flex items-center justify-center overflow-hidden"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user?.hoTen || "Avatar"}
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="material-symbols-outlined text-on-primary text-[18px]">
                    person
                  </span>
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="relative pt-16 bg-surface min-h-screen">
          {children}
        </main>
      </div>

      {/* UC23: Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-outline-variant/30 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-rose-100 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">logout</span>
              </div>
              <div>
                <h3 className="font-title-md text-title-md font-bold text-on-surface">
                  Xác nhận đăng xuất
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Phiên làm việc hiện tại và kết nối trò chuyện sẽ được đóng an toàn.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                disabled={loggingOut}
                className="px-5 py-2 rounded-full bg-surface-container text-on-surface-variant font-label-md font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={loggingOut}
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-label-md font-bold cursor-pointer disabled:opacity-60"
              >
                {loggingOut ? "Đang đăng xuất..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
