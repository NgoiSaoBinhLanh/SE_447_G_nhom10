"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ToastBanner } from "@/components/ToastBanner";
import { ApiClientError, apiFetch, updateStoredUser } from "@/lib/api";

type VoucherCategory = "ALL" | "CAFE" | "DINING" | "CINEMA" | "WORKSHOP";

interface VoucherItem {
  id: number;
  partner: string;
  title: string;
  description: string;
  category: Exclude<VoucherCategory, "ALL">;
  remaining: number;
  cost: number;
  code: string;
  image: string;
  highlight?: string;
}

interface TopUpPackage {
  id: number;
  tenGoi: string;
  soTien: number;
  soXu: number;
  bonusXu: number;
}

const VOUCHERS: VoucherItem[] = [
  {
    id: 1,
    partner: "CGV Cinema",
    title: "Combo 2 vé xem phim 2D/Sweetbox + Bắp nước CGV Cinema",
    description:
      "Áp dụng toàn quốc cho mọi suất chiếu 2 người, tặng kèm bắp ngọt lớn và 2 nước ngọt.",
    category: "CINEMA",
    remaining: 18,
    cost: 800,
    code: "AMOURA-CGV-8892",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAuLFR9W0UJidW7BHOTbcZy6BcQnmzTPu84w94QtXTBQcDYsxz8mcYFbwsGQb5T-n7icMFD56mN-FliFa-ZNfC0-nop4IeWdNqEo407jtJZYpgaXkfDYpKsB7WeswwQYk-qLvRRFD0-a4wl0PdGm_KE4GL6m7ujEua_SVHbU0h539Jp8aoGJ_AzsoYDiwQTLAhloOw74C4u829gs-HSBDo8Jge363iiSCeBJ1iC",
  },
  {
    id: 2,
    partner: "Highlands Coffee",
    title: "Giảm 50% tổng hóa đơn đồ uống Highlands Coffee",
    description:
      "Tối đa 100.000đ cho buổi trò chuyện lần đầu, áp dụng tại hơn 300 cửa hàng toàn quốc.",
    category: "CAFE",
    remaining: 35,
    cost: 350,
    code: "AMOURA-HL50K",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA8zvmb6u-FPx0arUpkfu5fee2g2uSdjoNO_reTgapA_7AKtHsQRes81N1BfTym-NhBmTZCji0LQSUTOlNpqj8Tlk2pYnLJWfK_cNuO9hDbRS6eXFJfGdrwcDCIQtKktI819MM4KsEL801KPuZuG1SKxC7myW6es9CSnvDz3_sFgl9AtfiNJWLCcgeqNqNL9NOQWo5UMtRsGeDTp8aX36tSlzs3eJXljASPLCVI",
  },
  {
    id: 3,
    partner: "Pizza 4P's",
    title: "Set hẹn hò lãng mạn Pizza 4P's (Pizza 4 phô mai & Mỳ Ý cua)",
    description:
      "Tặng kèm 2 ly mocktail trái cây lãng mạn cho cặp đôi kết nối từ ứng dụng Amoura.",
    category: "DINING",
    remaining: 7,
    cost: 1200,
    code: "AMOURA-4PS100K",
    highlight: "Sắp hết",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDsblV6hPQa_9O7lf57dLMAv1cfsv-zRvsIlgaSKS5aOJXandLJoXkuqi37Cbm208coUdeDMvZW6IBFoc7LVJwy6KCx7p0L7GA85O4RnxXV4G5raOycQ8h4AWBS1VWL1YSeA4DHUoZwuZDjJVjFNlEtwZ6XbwkwpkM2xfoJENY7yS0K7EuXVdUXyTv6nx3JxkGU_2nx1lgAze_rUMRT9M5RIbtpV3ZHOpGgyrIw",
  },
  {
    id: 4,
    partner: "Acoustic Cafe",
    title: "Voucher giảm 100K đêm nhạc Acoustic Live Music",
    description:
      "Giai điệu kết nối hai tâm hồn, áp dụng cho tất cả các đêm nhạc tình ca cuối tuần.",
    category: "CAFE",
    remaining: 12,
    cost: 450,
    code: "AMOURA-ACOUSTIC100",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB9HxoEy7D9nrA3nmyjDQqUtlWte385Nrt5YM_Z3sPDlRw3e4Ut9xYPuksAa_NjhA17teHo7gK3h7vAKzNhQqAJpR2aKTtIh_ShTc_5d7TVYC3_4hC2VznXoFMLf80V9HWFWvDe1-NL9Rft8PuQusG6JlrAI6PXhTxG7PjXwuxxmA8r7ueZsIkulQ0gETG17FdxhCLKLaZznl8ZQVgcSKE2gJ6Ag1lUlGfI4xy2",
  },
  {
    id: 5,
    partner: "Gốm Studio",
    title: "Workshop làm gốm đôi Bát Tràng / Lạc Gốm",
    description:
      "Trải nghiệm tự tay nặn chiếc cốc đôi kỷ niệm trong 120 phút cùng hướng dẫn viên.",
    category: "WORKSHOP",
    remaining: 9,
    cost: 950,
    code: "AMOURA-GOM950",
    highlight: "Độc quyền Amoura",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDw5v0yGzLAl0hpC8m1Vr5S8IWG4UZlEbQa0As1cHmda0op5rhOc_-ciIrAo6R07k7JjAOznK-P-cJKsFMCrrtUEvZyYp0o9Sugj3Uze9zbFja8BK07sWdFpfYhxIFmHSKCDJYN-HdYCDPK3om-Bse3Uosn9VOC8WEQ0J4V3JR5kUPmqcCGi3tGncPgXHrWsBeqpdtTR4sNGM8r9aGf5Pyj1DQOEub8XlsHZG6a",
  },
  {
    id: 6,
    partner: "Lotte Cinema",
    title: "Combo 2 vé xem phim Lotte Cinema Gold Class",
    description:
      "Khoang ghế sang trọng có phục vụ rượu vang và chăn ấm cho cặp đôi riêng tư.",
    category: "CINEMA",
    remaining: 0,
    cost: 900,
    code: "AMOURA-LOTTE-GC",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAbXNzl7EKq7bGkOebEzoZFkUX2SR6qJi_OrPrLvw2ShRpBm71dgZHbBI1bh8ycuGcTB5qXItIJ1P313-J5EY8Hv3kfuwG8pHa7ZeXtcIBz7rlrBBVWBHNH12uKAUQGY3wDxk7dWsMbLE4RKtYP_RIp_Z1ZcYEEHMXdQj1xmVVvlK5eYXkLiu2anxukAx_vbtbkY2MN8OWU06pkYvwRnuOO9qQ5r-U2cvOk8JLt",
  },
];

export default function DoiVoucherPage() {
  const [vouchers, setVouchers] = useState<VoucherItem[]>(VOUCHERS);
  const [balance, setBalance] = useState(0);
  const [category, setCategory] = useState<VoucherCategory>("ALL");
  const [query, setQuery] = useState("");
  const [myCodes, setMyCodes] = useState<Array<{ code: string; title: string }>>([]);
  const [packages, setPackages] = useState<TopUpPackage[]>([]);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadVoucherData = async () => {
    try {
      const [wallet, list, pkgs] = await Promise.all([
        apiFetch<{
          soDuXu: number;
          inventory: Array<{
            tenVatPham: string;
            maCode: string | null;
          }>;
        }>("/wallet/me"),
        apiFetch<
          Array<{
            id: number;
            tenVatPham: string;
            giaXu: number;
            doiTac: string | null;
            soLuongConLai: number;
            maCode: string | null;
            redeemedByMe: boolean;
          }>
        >("/store/vouchers"),
        apiFetch<TopUpPackage[]>("/wallet/packages", { skipAuth: true }),
      ]);
      setBalance(wallet.soDuXu);
      updateStoredUser({ soDuXu: wallet.soDuXu });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setPackages(pkgs);
      setMyCodes(
        wallet.inventory
          .filter((i) => i.maCode)
          .map((i) => ({ code: i.maCode as string, title: i.tenVatPham }))
      );
      if (list.length > 0) {
        setVouchers(
          list.map((v, idx) => {
            const fb = VOUCHERS[idx % VOUCHERS.length];
            const titleLow = v.tenVatPham.toLowerCase();
            const cat: Exclude<VoucherCategory, "ALL"> = titleLow.includes("cgv")
              ? "CINEMA"
              : titleLow.includes("pizza")
              ? "DINING"
              : titleLow.includes("workshop")
              ? "WORKSHOP"
              : "CAFE";
            return {
              id: v.id,
              partner: v.doiTac || "Amoura Partner",
              title: v.tenVatPham,
              description: fb.description,
              category: cat,
              remaining: v.soLuongConLai,
              cost: v.giaXu,
              code: v.maCode || "",
              image: fb.image,
              highlight: v.soLuongConLai > 0 && v.soLuongConLai <= 10 ? "Sắp hết" : undefined,
            };
          })
        );
      }
    } catch {
      // Unauthenticated keeps preview
    }
  };

  useEffect(() => {
    void loadVoucherData();
  }, []);

  const filtered = useMemo(() => {
    return vouchers.filter((v) => {
      const matchCat = category === "ALL" || v.category === category;
      const matchQ =
        !query.trim() ||
        v.title.toLowerCase().includes(query.toLowerCase()) ||
        v.partner.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQ;
    });
  }, [vouchers, category, query]);

  const handleRedeem = async (voucher: VoucherItem) => {
    try {
      const res = await apiFetch<{
        maCode: string;
        soDuXu: number;
        soLuongConLai: number;
        message: string;
      }>(`/store/vouchers/${voucher.id}/redeem`, { method: "POST" });
      setBalance(res.soDuXu);
      updateStoredUser({ soDuXu: res.soDuXu });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setToast(res.message);
      await loadVoucherData();
    } catch (err) {
      setToast(
        err instanceof ApiClientError
          ? err.message
          : "Không thể đổi voucher. Vui lòng kiểm tra số dư Xu."
      );
    } finally {
      setTimeout(() => setToast(null), 3500);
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

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setToast(`Đã sao chép mã ${code} thành công!`);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <AppShell
      coinBalance={balance}
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="Tìm thương hiệu, món ngon, rạp phim..."
    >
      <ToastBanner message={toast} icon="redeem" />
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-space-xl py-space-xl flex flex-col gap-space-xl">
        <section className="flex flex-col gap-space-xs">
          <div className="flex items-center gap-space-xs text-primary font-label-sm text-label-sm uppercase tracking-widest font-bold">
            <span className="material-symbols-outlined text-[16px]">stars</span>
            <span>Cửa hàng đặc quyền hội viên • Ưu đãi hẹn hò thực tế</span>
          </div>
          <h1 className="font-headline-xl text-headline-xl text-primary font-bold tracking-tight">
            Đổi E-Voucher Hẹn hò bằng Xu ảo
          </h1>
          <p className="font-body-lg text-body-lg text-secondary max-w-4xl">
            Quy đổi Xu thưởng tích lũy từ các hoạt động tương tác, hoàn thành trắc nghiệm tính cách và chuỗi ghép đôi thành vé trải nghiệm hẹn hò lãng mạn cùng đối tác Amoura.
          </p>
        </section>

        {/* Banner Ví Xu */}
        <section className="relative overflow-hidden rounded-lg bg-gradient-to-r from-secondary-container via-surface-container-low to-secondary-fixed p-space-xl shadow-[0_8px_24px_-4px_rgba(184,50,83,0.08)]">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
            <div className="flex items-center gap-space-lg">
              <div className="relative flex-shrink-0 w-20 h-20 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 flex items-center justify-center shadow-[0_6px_20px_rgba(245,158,11,0.35)]">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-[34px]">
                    favorite
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label-md text-label-md text-secondary">
                  Số dư Ví Xu ảo hiện tại
                </span>
                <div className="flex flex-wrap items-center gap-space-sm">
                  <span className="font-headline-xl text-headline-xl text-on-surface font-extrabold tracking-tight">
                    {balance.toLocaleString("vi-VN")}{" "}
                    <span className="text-primary font-headline-md text-headline-md">
                      Xu
                    </span>
                  </span>
                  <span className="px-space-sm py-1 rounded-full bg-surface-container-lowest text-primary font-label-sm text-label-sm font-bold shadow-sm flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-amber-500">
                      military_tech
                    </span>
                    Hạng Vàng Amoura VIP Club
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    storefront
                  </span>
                  Dùng Xu để đổi ưu đãi hẹn hò thực tế cùng mạng lưới hơn 50+ đối tác lãng mạn của Amoura
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-space-sm w-full lg:w-auto">
              <div className="flex items-center gap-space-sm">
                <button
                  type="button"
                  onClick={() => setTopUpOpen(true)}
                  className="px-space-lg py-2.5 rounded-full bg-surface-container-lowest text-primary font-label-lg text-label-lg font-bold shadow-[0_4px_14px_rgba(184,50,83,0.12)] hover:bg-white/90 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    add_circle
                  </span>
                  Nạp thêm Xu
                </button>
                <Link
                  href="/cua-hang"
                  className="px-space-md py-2.5 rounded-full bg-surface-container-lowest/60 hover:bg-surface-container-lowest text-on-surface-variant font-label-lg text-label-lg font-semibold transition-all flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    auto_awesome
                  </span>
                  Cửa hàng vật phẩm ảo
                </Link>
              </div>
              <div className="flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-semibold">
                <span className="material-symbols-outlined text-[14px]">
                  local_activity
                </span>
                <span>
                  +150 Xu nhận thêm sau mỗi buổi hẹn hò thực tế check-in thành công
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="flex flex-col gap-space-md">
          <div className="flex items-center justify-between flex-wrap gap-space-sm">
            <div className="flex items-center gap-space-xs p-1 bg-surface-container rounded-full">
              <span className="px-space-lg py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-lg text-label-lg font-bold shadow-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">
                  redeem
                </span>
                <span>Đổi Voucher hẹn hò</span>
              </span>
              <Link
                href="/cua-hang"
                className="px-space-md py-2 rounded-full text-on-surface-variant hover:text-on-surface font-label-lg text-label-lg font-semibold transition-all flex items-center gap-1.5"
              >
                <span>Cửa hàng vật phẩm ảo</span>
                <span className="px-1.5 py-0.5 rounded-full bg-secondary-fixed text-primary font-label-sm text-label-sm font-bold">
                  Mới
                </span>
              </Link>
            </div>

            <div className="relative flex items-center min-w-[280px] sm:min-w-[320px]">
              <span className="material-symbols-outlined absolute left-3.5 text-secondary text-[20px]">
                search
              </span>
              <input
                type="text"
                name="voucherSearch"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm thương hiệu, món ngon, rạp phim..."
                className="w-full h-11 pl-11 pr-space-md rounded-full bg-surface-container-lowest shadow-sm text-body-md font-body-md text-on-surface placeholder:text-secondary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-space-xs overflow-x-auto pb-1">
            {[
              { key: "ALL" as const, label: `Tất cả (${VOUCHERS.length})`, icon: "" },
              { key: "CAFE" as const, label: "Quán Cà phê", icon: "local_cafe" },
              { key: "DINING" as const, label: "Nhà hàng lãng mạn", icon: "restaurant" },
              { key: "CINEMA" as const, label: "Rạp chiếu phim", icon: "theaters" },
              { key: "WORKSHOP" as const, label: "Giải trí & Workshop", icon: "palette" },
            ].map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={
                    active
                      ? "px-space-md py-1.5 rounded-full bg-primary text-on-primary font-label-md text-label-md font-bold whitespace-nowrap shadow-sm flex items-center gap-1.5"
                      : "px-space-md py-1.5 rounded-full bg-surface-container-lowest text-on-surface-variant hover:bg-secondary-container hover:text-on-secondary-fixed font-label-md text-label-md font-semibold whitespace-nowrap shadow-sm transition-colors flex items-center gap-1.5"
                  }
                >
                  {cat.icon && (
                    <span className="material-symbols-outlined text-[16px]">
                      {cat.icon}
                    </span>
                  )}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Voucher Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
          {filtered.map((voucher) => {
            const outOfStock = voucher.remaining <= 0;
            return (
              <article
                key={voucher.id}
                className={`relative flex flex-col bg-surface-container-lowest rounded-lg overflow-hidden transition-all group ${
                  outOfStock
                    ? "shadow-sm opacity-60"
                    : "shadow-[0_8px_24px_-4px_rgba(184,50,83,0.06)] hover:shadow-[0_14px_32px_-4px_rgba(184,50,83,0.12)]"
                }`}
              >
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    alt={voucher.title}
                    src={voucher.image}
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      outOfStock ? "grayscale" : "group-hover:scale-105"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                  <div className="absolute top-3 left-3 px-space-sm py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-primary font-label-sm text-label-sm font-bold">
                    {voucher.partner}
                  </div>
                  <div
                    className={`absolute top-3 right-3 px-space-sm py-1 rounded-full font-label-sm text-label-sm font-bold ${
                      outOfStock
                        ? "bg-surface-container-highest text-secondary"
                        : voucher.highlight === "Sắp hết"
                        ? "bg-error-container text-on-error-container"
                        : "bg-tertiary-fixed text-on-tertiary-fixed-variant"
                    }`}
                  >
                    {outOfStock
                      ? "Đã hết hàng"
                      : voucher.highlight
                      ? `Còn ${voucher.remaining} mã - ${voucher.highlight}`
                      : `Còn ${voucher.remaining} mã`}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white font-title-md text-title-md font-bold leading-snug drop-shadow-sm">
                    {voucher.title}
                  </div>
                </div>

                <div className="p-space-md flex flex-col flex-1 justify-between gap-space-md">
                  <p className="font-body-sm text-body-sm text-secondary">
                    {voucher.description}
                  </p>
                  <div className="relative my-1 flex items-center justify-between">
                    <div className="w-4 h-4 rounded-full bg-surface -ml-6 shadow-inner" />
                    <div className="flex-1 border-b-2 border-dashed border-outline-variant/50 mx-2" />
                    <div className="w-4 h-4 rounded-full bg-surface -mr-6 shadow-inner" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-amber-500 text-[22px]">
                        monetization_on
                      </span>
                      <span className="font-headline-md text-headline-md text-on-surface font-bold">
                        {voucher.cost.toLocaleString("vi-VN")}
                      </span>
                      <span className="font-label-sm text-label-sm text-secondary font-semibold">
                        Xu
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleRedeem(voucher)}
                      className={
                        outOfStock
                          ? "px-space-md py-2 rounded-full bg-surface-container-highest text-secondary font-label-md text-label-md font-semibold cursor-not-allowed"
                          : "px-space-md py-2 rounded-full bg-gradient-to-r from-primary to-primary-container hover:opacity-95 text-on-primary font-label-md text-label-md font-bold shadow-[0_4px_12px_rgba(151,22,60,0.25)] transition-all flex items-center gap-1"
                      }
                    >
                      {outOfStock ? "Tạm hết mã" : "Đổi ngay"}
                      {!outOfStock && (
                        <span className="material-symbols-outlined text-[16px]">
                          arrow_forward
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* My Redeemed Vouchers */}
        <section className="mt-space-sm bg-gradient-to-br from-secondary-container via-surface-container-low to-surface-container-lowest rounded-lg p-space-lg shadow-[0_4px_20px_rgba(184,50,83,0.06)] flex flex-col gap-space-md">
          <div className="flex items-center justify-between flex-wrap gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
                <span className="material-symbols-outlined text-[18px]">
                  confirmation_number
                </span>
              </div>
              <div>
                <h3 className="font-title-md text-title-md text-on-surface font-bold">
                  Voucher của bạn đã sẵn sàng sử dụng
                </h3>
                <span className="font-label-sm text-label-sm text-secondary">
                  {myCodes.length} voucher kích hoạt trong ví cá nhân
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {myCodes.map((entry) => (
              <div
                key={entry.code}
                className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg"
              >
                <div className="flex items-center gap-space-md">
                  <div className="w-16 h-16 rounded-lg bg-secondary-fixed flex-shrink-0 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[32px]">
                      confirmation_number
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-title-md text-title-md text-on-surface font-bold">
                        {entry.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold">
                        Khả dụng
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-secondary">
                      Xuất trình mã này cho nhân viên quầy hoặc nhập tại ứng dụng đối tác trước khi thanh toán.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-space-sm w-full lg:w-auto justify-end">
                  <div className="px-space-lg py-2.5 rounded-full bg-surface-container font-mono text-title-md font-bold tracking-wider text-primary select-all">
                    {entry.code}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(entry.code)}
                    className="px-space-md py-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      content_copy
                    </span>
                    Sao chép mã
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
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
