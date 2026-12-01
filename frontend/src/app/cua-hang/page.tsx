"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ToastBanner } from "@/components/ToastBanner";
import { ApiClientError, apiFetch, updateStoredUser } from "@/lib/api";

type StoreCategory = "ALL" | "BORDER" | "BACKGROUND" | "BADGE" | "GIFT";

interface StoreItem {
  id: number;
  name: string;
  category: Exclude<StoreCategory, "ALL">;
  badgeLabel: string;
  subtitle: string;
  description: string;
  price: number;
  owned?: boolean;
  soHuuId?: number | null;
  trangThaiSuDung?: string | null;
  vip?: boolean;
  tag?: string;
  previewImage?: string;
  icon?: string;
}

interface TopUpPackage {
  id: number;
  tenGoi: string;
  soTien: number;
  soXu: number;
  bonusXu: number;
}

const STORE_ITEMS: StoreItem[] = [
  {
    id: 7,
    name: "Khung Hoa Anh Đào Neon",
    category: "BORDER",
    badgeLabel: "BORDER Neon Glow",
    subtitle: "Hiệu ứng động Glow 3D",
    description:
      "Hiệu ứng cánh hoa rơi phát sáng xung quanh avatar. Tự động hiển thị nổi bật trên Bảng tin, Thẻ lướt khám phá và Khung chat trực tiếp 1-1.",
    price: 350,
    tag: "Đang thử",
    previewImage:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCjV4cEQKB7ybsGYcqwUZ-yC0jDhzljh3fclYB4CIEAv3y5c_sY0GMS0XOxzxMnPxsmQhR-_70fUEQO-yQO8pZ5H7UxHqvI8VzsUIX8HjMgjBwK7wu-jG2PYXjxfv8Jxf15ZLjTW8tIFfMO06PvQ4ea5KX90EbQORLmnUaG3PTL7cxumKEfzl-e5HG6za5pFkkfbKagovaH0Rotf8WMGuM5CvFS0bUBgljXtY2e",
  },
  {
    id: 8,
    name: "Khung Ánh Trăng Sao Băng",
    category: "BORDER",
    badgeLabel: "BORDER • VIP",
    subtitle: "Độc quyền VIP Club",
    description:
      "Vòng ánh trăng vàng ánh kim kết hợp sao băng lấp lánh giúp hồ sơ của bạn nổi bật gấp 3 lần trong hàng chờ ghép đôi.",
    price: 500,
    vip: true,
    previewImage:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBu12SOmdQz5LOdP0bw-SUmKliZ3eP0unTWknSxkAA7sbTmGRS9TRwyY7ZB2H5Qq3jYoMkbWc4dT203_1ZZ7SG2046wntomVQjMTdjHEiZlPTs88EqIPxrJcJqUA0l96nKeXvzmlAphH4xKFOlxiVzSDNMJtR9mN0IqayWYaDBknZCUrllxxSa-aXPBzQSXkTE2pDiwbcLEdbQAENB5SPf99wcs1kACZlPGgQnL",
  },
  {
    id: 10,
    name: "Hiệu ứng Tim Bay 3D",
    category: "GIFT",
    badgeLabel: "GIFT • Lottie",
    subtitle: "Hiển thị toàn màn hình chat",
    description:
      "Quà tặng động Lottie bắn hiệu ứng tim bay 3D lãng mạn trong khung chat 1-1 và phòng gọi video.",
    price: 200,
    tag: "Phổ biến",
    icon: "favorite",
  },
  {
    id: 11,
    name: "Nền Hoàng Hôn Đà Nẵng",
    category: "BACKGROUND",
    badgeLabel: "BACKGROUND",
    subtitle: "Áp dụng cho mọi cuộc trò chuyện",
    description:
      "Hình nền phòng chat hoàng hôn biển Mỹ Khê dịu mắt, tạo không gian trò chuyện ấm áp riêng tư.",
    price: 400,
    tag: "Độc bản",
    previewImage:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD7Isxzb08LElJO73iPKgCAe7_mkDl37CTipXXxhkKIdNM7v4LxQw3zc9QFqJ67eYynZxgqOOtomZx2OZKqPb8u6FDoGGQzG1N9sFqBLP4_0Dt2fUGO9P9r3KY44xQy4iwpAmupZJQCZnaeRKx0TCwi07TCPT-FIC6pYnBGW7HISRz6oe-pfewFAU1c2BVqXB9XindneYnWCTHQmxqLUJTpibtcZbQV4KBq_Vdb",
  },
  {
    id: 12,
    name: "Huy hiệu Tần Số Đồng Điệu",
    category: "BADGE",
    badgeLabel: "BADGE",
    subtitle: "Gắn liền cạnh tên trên hồ sơ",
    description:
      "Huy hiệu xác nhận tần số cảm xúc đồng điệu hiển thị ngay cạnh tên người dùng trên mọi màn hình.",
    price: 250,
    owned: true,
    icon: "military_tech",
  },
  {
    id: 9,
    name: "Bó Hoa Hồng Rực Rỡ",
    category: "GIFT",
    badgeLabel: "GIFT • Lottie",
    subtitle: "Tặng kèm âm thanh lãng mạn",
    description:
      "Bó hoa hồng pha lê bung nở kèm giai điệu chuông gió nhẹ nhàng khi tặng đối phương trong chat.",
    price: 150,
    tag: "Hot",
    icon: "yard",
  },
];

export default function CuaHangPage() {
  const [items, setItems] = useState<StoreItem[]>(STORE_ITEMS);
  const [balance, setBalance] = useState(0);
  const [category, setCategory] = useState<StoreCategory>("ALL");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const [selectedId, setSelectedId] = useState<number>(STORE_ITEMS[0].id);
  const [ownedIds, setOwnedIds] = useState<number[]>([]);
  const [packages, setPackages] = useState<TopUpPackage[]>([]);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [buying, setBuying] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadStoreData = async () => {
    try {
      const [wallet, storeItems, pkgs] = await Promise.all([
        apiFetch<{ soDuXu: number }>("/wallet/me"),
        apiFetch<
          Array<{
            id: number;
            tenVatPham: string;
            giaXu: number;
            hinhAnh: string | null;
            loaiHieuUng: Exclude<StoreCategory, "ALL">;
            owned: boolean;
            soHuuId: number | null;
            trangThaiSuDung: string | null;
          }>
        >("/store/items"),
        apiFetch<TopUpPackage[]>("/wallet/packages", { skipAuth: true }),
      ]);
      setBalance(wallet.soDuXu);
      updateStoredUser({ soDuXu: wallet.soDuXu });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setPackages(pkgs);
      if (storeItems.length > 0) {
        const mapped: StoreItem[] = storeItems.map((it) => {
          const fallback = STORE_ITEMS.find((s) => s.id === it.id);
          return {
            id: it.id,
            name: it.tenVatPham,
            category: it.loaiHieuUng || "GIFT",
            badgeLabel: it.loaiHieuUng || "VIRTUAL",
            subtitle:
              it.trangThaiSuDung === "IN_USE"
                ? "Đang trang bị trên hồ sơ"
                : it.owned
                ? "Đã có trong kho đồ"
                : "Vật phẩm Amoura chính hãng",
            description:
              fallback?.description ||
              "Vật phẩm trang trí & quà tặng cao cấp dùng trong hồ sơ và khung chat 1-1 Amoura.",
            price: it.giaXu,
            owned: it.owned,
            soHuuId: it.soHuuId,
            trangThaiSuDung: it.trangThaiSuDung,
            previewImage: fallback?.previewImage,
            icon:
              it.loaiHieuUng === "GIFT"
                ? "redeem"
                : it.loaiHieuUng === "BADGE"
                ? "military_tech"
                : undefined,
          };
        });
        setItems(mapped);
        setSelectedId((prev) => (mapped.some((m) => m.id === prev) ? prev : mapped[0].id));
        setOwnedIds(mapped.filter((m) => m.owned).map((m) => m.id));
      }
    } catch {
      // Unauthenticated preview keeps static fallback
    }
  };

  useEffect(() => {
    void loadStoreData();
  }, []);

  const filteredItems = useMemo(() => {
    let list = items.filter((item) => {
      const matchCat = category === "ALL" || item.category === category;
      const matchQuery =
        !query.trim() ||
        item.name.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
    if (sortBy === "price_asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [items, category, query, sortBy]);

  const activeItem =
    items.find((item) => item.id === selectedId) ?? items[0];
  const isActiveOwned = ownedIds.includes(activeItem.id);
  const afterBalance = balance - activeItem.price;

  const handleBuy = async () => {
    if (isActiveOwned && activeItem.category !== "GIFT" && activeItem.soHuuId) {
      try {
        const res = await apiFetch<{ message: string }>(
          `/store/inventory/${activeItem.soHuuId}/activate`,
          { method: "POST" }
        );
        setToast(res.message);
        await loadStoreData();
      } catch (err) {
        setToast(err instanceof ApiClientError ? err.message : "Không thể kích hoạt vật phẩm.");
      }
      setTimeout(() => setToast(null), 2800);
      return;
    }

    setBuying(true);
    try {
      const res = await apiFetch<{ soDuXu: number; message: string }>(
        `/store/items/${activeItem.id}/buy`,
        { method: "POST" }
      );
      setBalance(res.soDuXu);
      updateStoredUser({ soDuXu: res.soDuXu });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setToast(res.message);
      await loadStoreData();
    } catch (err) {
      setToast(
        err instanceof ApiClientError
          ? err.message
          : "Không thể mua vật phẩm. Vui lòng kiểm tra số dư Xu."
      );
    } finally {
      setBuying(false);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleTopUpPackage = async (pkg: TopUpPackage) => {
    try {
      const init = await apiFetch<{
        maGiaoDich: string;
        devWebhookSignature: string;
      }>("/wallet/topup", {
        method: "POST",
        body: JSON.stringify({ packageId: pkg.id, gateway: "VNPAY" }),
      });
      const hook = await apiFetch<{ soDuXu: number; message: string }>("/wallet/webhook", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          maGiaoDich: init.maGiaoDich,
          status: "SUCCESS",
          signature: init.devWebhookSignature,
        }),
      });
      setBalance(hook.soDuXu);
      updateStoredUser({ soDuXu: hook.soDuXu });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setTopUpOpen(false);
      setToast(hook.message);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setToast(err instanceof ApiClientError ? err.message : "Nạp Xu thất bại.");
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <AppShell
      coinBalance={balance}
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="Tìm theo tên vật phẩm..."
    >
      <ToastBanner message={toast} icon="auto_awesome" />
      <div className="relative w-full overflow-hidden px-4 sm:px-space-xl py-space-lg">
        <div className="absolute -top-24 -left-20 w-96 h-96 bg-primary-fixed/20 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 -right-28 w-80 h-80 bg-secondary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-space-lg pb-space-sm">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-space-sm">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-on-primary shadow-sm">
                <span className="material-symbols-outlined text-[20px]">
                  auto_awesome
                </span>
              </div>
              <h1 className="font-headline-xl text-headline-xl text-on-surface font-bold tracking-tight">
                Cửa hàng Vật phẩm Ảo
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider">
                Premium Edition
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
              Tùy biến hồ sơ nổi bật &amp; gửi quà tặng tạo ấn tượng sâu sắc trong phòng chat thân mật cùng Amoura.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm self-start lg:self-center">
            <div className="flex items-center gap-2 px-space-md py-2 rounded-full bg-surface-container-lowest shadow-[0_4px_18px_rgba(184,50,83,0.06)]">
              <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-500">
                <span className="material-symbols-outlined text-[18px]">
                  monetization_on
                </span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                  Số dư ví
                </span>
                <span className="font-title-md text-title-md text-amber-600 font-bold tracking-tight">
                  {balance.toLocaleString("vi-VN")} Xu
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTopUpOpen(true)}
              className="flex items-center gap-1.5 px-space-md py-2.5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-lg text-label-lg font-bold shadow-[0_4px_14px_rgba(151,22,60,0.25)] hover:opacity-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                add_circle
              </span>
              <span>+ Nạp Xu</span>
            </button>

            <Link
              href="/doi-voucher"
              className="flex items-center gap-1.5 px-space-md py-2.5 rounded-full bg-surface-container-lowest text-on-surface font-label-lg text-label-lg font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:bg-surface-container transition-all"
            >
              <span className="material-symbols-outlined text-[20px] text-primary">
                redeem
              </span>
              <span>Đổi E-Voucher</span>
              <span className="px-1.5 py-0.2 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-bold ml-0.5">
                {ownedIds.length}
              </span>
            </Link>
          </div>
        </div>

        {/* Category Tabs & Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-space-md mb-space-lg bg-surface-container-lowest p-space-sm rounded-2xl shadow-[0_2px_12px_rgba(184,50,83,0.03)]">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            {[
              { key: "ALL" as const, label: `Tất cả (${STORE_ITEMS.length})` },
              { key: "BORDER" as const, label: "Khung Avatar (Border)" },
              { key: "BACKGROUND" as const, label: "Hiệu ứng Chat (Background)" },
              { key: "BADGE" as const, label: "Huy hiệu (Badge)" },
              { key: "GIFT" as const, label: "Quà tặng động (Gift)" },
            ].map((tab) => {
              const active = category === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key)}
                  className={
                    active
                      ? "px-space-md py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md text-label-md font-bold shadow-[0_4px_12px_rgba(151,22,60,0.22)] whitespace-nowrap"
                      : "px-space-md py-2 rounded-full bg-surface text-on-surface-variant font-label-md text-label-md font-semibold hover:bg-secondary-container hover:text-primary transition-colors whitespace-nowrap"
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-space-sm w-full md:w-auto justify-end">
            <div className="relative flex items-center w-full md:w-56">
              <span className="material-symbols-outlined absolute left-3 text-secondary text-[18px]">
                search
              </span>
              <input
                type="text"
                name="itemSearch"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên vật phẩm..."
                className="w-full h-9 pl-9 pr-space-sm rounded-full bg-surface font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:bg-surface-container"
              />
            </div>
            <div className="relative flex items-center">
              <select
                aria-label="Sắp xếp vật phẩm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 px-space-md pr-8 rounded-full bg-surface text-on-surface font-label-sm text-label-sm font-semibold appearance-none focus:outline-none cursor-pointer"
              >
                <option value="popular">Phổ biến nhất</option>
                <option value="price_asc">Giá: Thấp đến Cao</option>
                <option value="price_desc">Giá: Cao đến Thấp</option>
              </select>
              <span className="material-symbols-outlined absolute right-2.5 text-secondary text-[16px] pointer-events-none">
                expand_more
              </span>
            </div>
          </div>
        </div>

        {/* Main 2 Columns */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
          <div className="xl:col-span-8 flex flex-col gap-space-lg">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="font-title-md text-title-md font-bold text-on-surface">
                  Vật Phẩm Trang Trí Hot Tuần Này
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-semibold">
                  {filteredItems.length} đề cử
                </span>
              </div>
              <div className="flex items-center gap-1 text-secondary font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[14px]">bolt</span>
                <span>Hiệu ứng có thể xem trước tức thì</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
              {filteredItems.map((item) => {
                const isSelected = item.id === activeItem.id;
                const isOwned = ownedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`relative flex flex-col justify-between p-space-md rounded-2xl transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#FFF5F7] shadow-[0_8px_24px_rgba(184,50,83,0.12)] -translate-y-0.5 ring-2 ring-primary"
                        : "bg-surface-container-lowest shadow-[0_4px_18px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(184,50,83,0.08)]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-space-sm">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider flex items-center gap-1">
                        {isSelected && (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                        )}
                        {item.category}
                      </span>
                      {isOwned ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">
                            done_all
                          </span>
                          Đã sở hữu
                        </span>
                      ) : item.vip ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-label-sm text-label-sm font-bold">
                          VIP
                        </span>
                      ) : (
                        <span className="font-label-sm text-label-sm text-secondary">
                          {item.tag || "Mới"}
                        </span>
                      )}
                    </div>

                    <div className="relative flex items-center justify-center my-space-md py-4">
                      {item.previewImage && item.category === "BORDER" ? (
                        <div className="relative w-28 h-28 flex items-center justify-center">
                          <svg
                            className="absolute inset-0 w-full h-full animate-[spin_20s_linear_infinite]"
                            fill="none"
                            viewBox="0 0 120 120"
                          >
                            <circle
                              cx="60"
                              cy="60"
                              r="54"
                              stroke={item.vip ? "#F59E0B" : "#C81E4A"}
                              strokeDasharray={item.vip ? "14 10" : "6 4"}
                              strokeWidth="3.5"
                            />
                          </svg>
                          <div className="w-20 h-20 rounded-full overflow-hidden shadow-inner bg-secondary-fixed">
                            <img
                              alt={item.name}
                              src={item.previewImage}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      ) : item.previewImage ? (
                        <div className="relative w-28 h-28 rounded-2xl overflow-hidden shadow-sm">
                          <img
                            alt={item.name}
                            src={item.previewImage}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100 flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary text-[52px]">
                            {item.icon || "auto_awesome"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1 mb-space-md">
                      <h3 className="font-title-md text-title-md font-bold text-on-surface leading-snug">
                        {item.name}
                      </h3>
                      <span className="font-label-sm text-label-sm text-secondary font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-primary">
                          auto_awesome
                        </span>
                        {item.subtitle}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-space-xs">
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-amber-500 text-[18px]">
                          monetization_on
                        </span>
                        <span className="font-title-md text-title-md font-bold text-on-surface">
                          {item.price}
                        </span>
                        <span className="font-label-sm text-label-sm text-secondary font-medium">
                          Xu
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(item.id);
                        }}
                        className={
                          isOwned
                            ? "px-space-md py-2 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-md text-label-md font-semibold"
                            : isSelected
                            ? "px-space-md py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-md text-label-md font-bold shadow-[0_4px_14px_rgba(151,22,60,0.3)]"
                            : "px-space-md py-2 rounded-full bg-surface-container-low text-primary font-label-md text-label-md font-bold hover:bg-secondary-container transition-all"
                        }
                      >
                        {isOwned
                          ? "Đang áp dụng ✓"
                          : isSelected
                          ? "Đang thử • Mua"
                          : "Thử & Mua"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* VIP Banner */}
            <div className="relative overflow-hidden rounded-3xl p-space-lg bg-gradient-to-r from-primary to-primary-container text-on-primary shadow-[0_8px_32px_rgba(151,22,60,0.2)] flex flex-col md:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md">
                <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[32px] text-amber-300">
                    workspace_premium
                  </span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h4 className="font-headline-md text-headline-md font-bold">
                      Gói Amoura VIP Diamond
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-on-tertiary-fixed font-label-sm text-label-sm font-bold">
                      -30% Vật Phẩm
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-primary/90 mt-0.5">
                    Tặng ngay 500 Xu hàng tháng, mở khóa toàn bộ hiệu ứng độc quyền &amp; tăng tỷ lệ ghép đôi 3.5 lần.
                  </p>
                </div>
              </div>
              <Link
                href="/doi-voucher"
                className="px-space-lg py-3 rounded-full bg-surface-container-lowest text-primary font-label-lg text-label-lg font-bold shadow-md hover:bg-secondary-container transition-all whitespace-nowrap"
              >
                Khám phá đặc quyền
              </Link>
            </div>
          </div>

          {/* Sticky Live Preview Panel */}
          <div className="xl:col-span-4 sticky top-20 flex flex-col gap-space-md">
            <div className="bg-surface-container-lowest p-space-lg rounded-3xl shadow-[0_12px_36px_rgba(184,50,83,0.07)] flex flex-col gap-space-md">
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    visibility
                  </span>
                  <h2 className="font-title-md text-title-md font-bold text-on-surface">
                    Xem trước trực tiếp
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Đang thử đồ
                </span>
              </div>

              <div className="relative flex flex-col items-center justify-center py-space-md px-space-sm bg-gradient-to-b from-[#FFF5F7] to-surface rounded-2xl">
                <div className="relative w-36 h-36 flex items-center justify-center my-2">
                  <svg
                    className="absolute inset-0 w-full h-full animate-[spin_16s_linear_infinite]"
                    fill="none"
                    viewBox="0 0 144 144"
                  >
                    <circle
                      cx="72"
                      cy="72"
                      r="66"
                      stroke="#C81E4A"
                      strokeDasharray="8 6"
                      strokeWidth="4.5"
                    />
                  </svg>
                  <div className="w-28 h-28 rounded-full overflow-hidden shadow-[0_4px_16px_rgba(184,50,83,0.15)] bg-secondary-fixed">
                    <img
                      alt="Mai Lan"
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDd2kjMVpxaZH7PwSKhnfBHeTLBRY7_o_fbyGdWCUKN30UIiEjTeVE5JgodiO3LrW9aLUyGNDCL6OEmGuN1-Gm0xLp8ehvc0wfdKJYdTyygwwqjpgn4n-svA9KH2uyWlIBRG9ojxaH-AFgcOc-mDsd3_q-U4MiGNayn5JvozMAYjO8X4UmWDQ1bdUMf9XHd-q5lVhaQ_stRO-tE4ttZDLGOguHG7Rxklkdf0Y0E"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center mt-2 text-center">
                  <div className="flex items-center gap-1.5">
                    <span className="font-headline-md text-headline-md font-bold text-on-surface">
                      Mai Lan, 24
                    </span>
                    <span className="w-4 h-4 rounded-full bg-tertiary flex items-center justify-center text-on-tertiary">
                      <span className="material-symbols-outlined text-[11px]">
                        verified
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold">
                      KYC 3D
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label-sm text-label-sm font-semibold">
                      ENFJ-T
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-label-sm text-label-sm font-bold">
                      Đà Nẵng
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm pt-space-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                      Vật phẩm đang xem
                    </span>
                    <span className="font-title-md text-title-md font-bold text-primary">
                      {activeItem.name}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm font-bold">
                    {activeItem.badgeLabel}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed bg-surface p-space-sm rounded-xl">
                  {activeItem.description}
                </p>
              </div>

              <div className="flex flex-col gap-2 p-space-md rounded-2xl bg-surface-container-low">
                <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Giá vật phẩm:</span>
                  <span className="font-title-md text-title-md font-bold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-amber-500 text-[16px]">
                      monetization_on
                    </span>
                    {activeItem.price} Xu
                  </span>
                </div>
                <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Số dư hiện có:</span>
                  <span className="font-label-md text-label-md font-semibold text-on-surface">
                    {balance.toLocaleString("vi-VN")} Xu
                  </span>
                </div>
                <div className="w-full h-px bg-outline-variant/30 my-0.5" />
                <div className="flex items-center justify-between font-label-md text-label-md font-bold">
                  <span>Số dư sau khi mua:</span>
                  <span
                    className={`flex items-center gap-1 font-title-md text-title-md ${
                      afterBalance >= 0 ? "text-tertiary" : "text-error"
                    }`}
                  >
                    {afterBalance.toLocaleString("vi-VN")} Xu
                    <span className="material-symbols-outlined text-[16px]">
                      check_circle
                    </span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={buying}
                onClick={handleBuy}
                className="w-full py-3.5 px-space-md rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-title-md text-title-md font-bold shadow-[0_8px_24px_rgba(151,22,60,0.3)] hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>
                  {buying
                    ? "Đang xử lý..."
                    : isActiveOwned && activeItem.category !== "GIFT"
                    ? activeItem.trangThaiSuDung === "IN_USE"
                      ? "Đang sử dụng ✓"
                      : "Kích hoạt lên hồ sơ"
                    : `Mua ngay (${activeItem.price} Xu)`}
                </span>
                <span className="material-symbols-outlined text-[20px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top-up Modal (UC21 + UC22) */}
      {topUpOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface">Nạp Xu Amoura (VNPay Sandbox)</h3>
              <button
                type="button"
                onClick={() => setTopUpOpen(false)}
                className="p-1.5 rounded-full bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="space-y-2.5">
              {packages.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => handleTopUpPackage(pkg)}
                  className="w-full p-3.5 rounded-2xl bg-surface-container-low hover:bg-secondary-container/60 flex items-center justify-between text-left transition-colors cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-sm text-on-surface">{pkg.tenGoi}</p>
                    <p className="text-xs text-primary font-semibold">
                      +{pkg.soXu} Xu {pkg.bonusXu > 0 ? `(+${pkg.bonusXu} Xu thưởng)` : ""}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-primary text-on-primary text-xs font-bold">
                    {Number(pkg.soTien).toLocaleString("vi-VN")}đ
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
