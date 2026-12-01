"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ToastBanner } from "@/components/ToastBanner";
import {
  ApiClientError,
  apiFetch,
  DEFAULT_AVATAR_URL,
  resolveMediaUrl,
  updateStoredUser,
  uploadMedia,
} from "@/lib/api";

interface ProfilePayload {
  idTaiKhoan: number;
  hoTen: string;
  ngaySinh: string;
  gioiTinh: string;
  anhDaiDien: string | null;
  tieuSu: string | null;
  soThich: string | null;
  trangThaiKyc: string;
  nhanThongBao: boolean;
  anViTri: boolean;
  mbti: string | null;
  kycLatestStatus: string | null;
  kycRejectReason: string | null;
  soDuXu: number | null;
}

const GALLERY_PHOTOS = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBjostOo_HXE2LTqzDiIHitcSeiy7Mc1fSiCbS80JlBiP8Kbfw9fn199cB3o91DMX3lYEGMaQX8C0Zb-dA--SLKXQ2yBtXbKSLVNyB6xcV7SxJfFYzQqEAbM8j7fmnmOIz0nq0Wcx7ftAQCs1hviiglGdt1_jvdB54IjjmeLXq1-UyTZz740KDlnCqRSkdJwe_B7lBYl3ZvXve39IvMhkNdLxR0z_w2AiVt_Bgh",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuA4VwohpUVVki3CaRL1QMaQqdCwEfmjws0u0O8u8V1bE1S6aKQ4TaOsll9Adq8L83-JpuKKDLT7J1To_RMFfA1M49nkiQZElT9OwFz9WcFBPX-QeO6Nw2rvLJsrQ9kaiw-DTTtC_rPLFV9HmChPIlhpVFqJDViMZ1KDPXNdp8a7du4L8U7gpZBB_d6X0Nodq2QC8Df8-8aKePn-j1PDsPYDf_rDv6klmPN0i7iw",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB733qLGb7vzSYsF3SslWbbrdVh6mn62EG7GakM0MD9CVxLJm5Vic5NIHsqUt_agDPDHSlgWbHFJM5MoscXFfgsft7q449BV9VcaHwFWcXfCai11de-h9vWuFnrzx0hfbDUdgIVF-dNlrOZBQ2SUEeBrT2OfxtBCk1xMjnfW9zY3_ejwk5xtr-6ZgHFheLRGYtRLTFTXPQAPe0QsH1QkLhwkO8o3rmjAaOuBIbb",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCsElfQLRlhOL-ip--HOCof_AT-IdEgq1hXsq4_ZQgEXwvF37IcPNBYii3OAdr4U23tw36QQ8N5Uefqr8nl394SOu4RYwbFOZqxuxY8Bh54McSINSG21TWoSn-qtKHJLAODZE8OE5VQR5VmRfoF_GY79WDkqDnhuXN2xCJ3aw1TQIn99mg3QmEG1XmEexq0M4hhxU8k0L8TCdEP8psAugqMOLpO4vuYUbW_qn3_",
];

export default function QuanLyHoSoPage() {
  const [originalSnapshot, setOriginalSnapshot] = useState<ProfilePayload | null>(null);
  const [hoTen, setHoTen] = useState("Mai Lan");
  const [ngaySinh, setNgaySinh] = useState("2001-05-12");
  const [gioiTinh, setGioiTinh] = useState("FEMALE");
  const [anhDaiDien, setAnhDaiDien] = useState<string>("");
  const [ngheNghiep, setNgheNghiep] = useState("Nhà thiết kế nội thất");
  const [khuVuc, setKhuVuc] = useState("TP.HCM");
  const [chieuCao, setChieuCao] = useState("1m65");
  const [hocVan, setHocVan] = useState("Cử nhân Kiến trúc & Mỹ thuật");
  const [tieuSu, setTieuSu] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState("");
  const [nhanThongBao, setNhanThongBao] = useState(true);
  const [anViTri, setAnViTri] = useState(false);
  const [mbti, setMbti] = useState<string | null>(null);
  const [kycStatus, setKycStatus] = useState("UNVERIFIED");
  const [kycRejectReason, setKycRejectReason] = useState<string | null>(null);
  const [kycCccdUrl, setKycCccdUrl] = useState("");
  const [kycSelfieUrl, setKycSelfieUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const applyProfile = (p: ProfilePayload) => {
    setHoTen(p.hoTen || "");
    setNgaySinh(p.ngaySinh || "2001-05-12");
    setGioiTinh(p.gioiTinh || "FEMALE");
    setAnhDaiDien(p.anhDaiDien || "");
    setTieuSu(p.tieuSu || "");
    setInterests(
      (p.soThich || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );
    setNhanThongBao(Boolean(p.nhanThongBao));
    setAnViTri(Boolean(p.anViTri));
    setMbti(p.mbti);
    setKycStatus(p.trangThaiKyc || "UNVERIFIED");
    setKycRejectReason(p.kycRejectReason);
  };

  useEffect(() => {
    apiFetch<ProfilePayload>("/profile/me")
      .then((p) => {
        setOriginalSnapshot(p);
        applyProfile(p);
        updateStoredUser({
          hoTen: p.hoTen,
          anhDaiDien: p.anhDaiDien,
          trangThaiKyc: p.trangThaiKyc,
        });
      })
      .catch(() => {
        // Fallback keeps form editable if unauthenticated
      });
  }, []);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorBanner(null);
    try {
      const url = await uploadMedia(file, "avatars");
      setAnhDaiDien(url);
      setToast("Đã tải ảnh đại diện lên thành công!");
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      setErrorBanner(
        err instanceof ApiClientError ? err.message : "Không thể tải ảnh lên."
      );
    }
  };

  const handleKycUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    kind: "cccd" | "selfie"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorBanner(null);
    try {
      const url = await uploadMedia(file, "kyc");
      if (kind === "cccd") setKycCccdUrl(url);
      else setKycSelfieUrl(url);
      setToast(`Đã tải lên ảnh ${kind === "cccd" ? "CCCD" : "Selfie"}!`);
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      setErrorBanner(
        err instanceof ApiClientError ? err.message : "Tải ảnh KYC thất bại."
      );
    }
  };

  const handleSubmitKyc = async () => {
    setErrorBanner(null);
    if (!kycCccdUrl || !kycSelfieUrl) {
      setErrorBanner("Vui lòng tải đủ ảnh CCCD và ảnh Selfie trước khi gửi duyệt KYC.");
      return;
    }
    try {
      await apiFetch("/kyc/submit", {
        method: "POST",
        body: JSON.stringify({ anhCccd: kycCccdUrl, anhSelfie: kycSelfieUrl }),
      });
      setKycStatus("PENDING");
      updateStoredUser({ trangThaiKyc: "PENDING" });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setToast("Đã gửi hồ sơ KYC! Quản trị viên sẽ xét duyệt sớm nhất.");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setErrorBanner(
        err instanceof ApiClientError ? err.message : "Gửi hồ sơ KYC thất bại."
      );
    }
  };

  const handleAddInterest = () => {
    const clean = newInterest.trim();
    if (!clean) return;
    if (!interests.includes(clean)) {
      setInterests((prev) => [...prev, clean]);
    }
    setNewInterest("");
  };

  const handleCancelEdit = () => {
    setErrorBanner(null);
    if (originalSnapshot) {
      applyProfile(originalSnapshot);
      setToast("Đã hủy thay đổi và khôi phục dữ liệu gốc.");
      setTimeout(() => setToast(null), 2500);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setErrorBanner(null);
    try {
      const updated = await apiFetch<ProfilePayload>("/profile/me", {
        method: "PUT",
        body: JSON.stringify({
          hoTen: hoTen.trim(),
          ngaySinh,
          gioiTinh,
          anhDaiDien: anhDaiDien || undefined,
          tieuSu,
          soThich: interests.join(","),
        }),
      });
      await apiFetch("/settings", {
        method: "PUT",
        body: JSON.stringify({ nhanThongBao, anViTri }),
      });
      setOriginalSnapshot(updated);
      updateStoredUser({
        hoTen: updated.hoTen,
        anhDaiDien: updated.anhDaiDien,
      });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setToast("Đã lưu thay đổi hồ sơ & cài đặt tài khoản!");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setErrorBanner(
        err instanceof ApiClientError
          ? err.message
          : "Không thể lưu hồ sơ. Vui lòng kiểm tra lại dữ liệu."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell searchPlaceholder="Tìm kiếm cài đặt, sở thích...">
      <ToastBanner message={toast} />
      <form
        id="manageProfileForm"
        onSubmit={handleSubmit}
        className="w-full max-w-[1440px] mx-auto px-4 sm:px-space-xl py-space-lg pb-28"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-space-lg">
          <div>
            <h1 className="font-headline-xl text-headline-xl text-on-surface font-bold tracking-tight">
              Quản lý hồ sơ cá nhân
            </h1>
            <p className="font-body-sm text-body-sm text-secondary mt-0.5">
              Cập nhật hình ảnh, thông tin cá nhân, sở thích và quyền riêng tư vị trí
            </p>
          </div>
          <Link
            href="/ho-so"
            className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant/40 font-label-md text-label-md text-primary hover:bg-secondary-container/40 transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">
              visibility
            </span>
            <span>Xem trang hồ sơ công khai</span>
          </Link>
        </div>

        {errorBanner && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-primary text-xs font-semibold flex flex-wrap items-center justify-between gap-3">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="px-3.5 py-1.5 rounded-full bg-white border border-rose-200 text-primary font-bold cursor-pointer"
            >
              Hủy chỉnh sửa &amp; Khôi phục
            </button>
          </div>
        )}

        <div className="grid grid-cols-12 gap-space-lg items-start">
          {/* Left 8 Columns */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-space-lg">
            {/* Card 1: Gallery & Cover */}
            <article className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-sm border border-outline-variant/30">
              <div className="mb-space-md">
                <h2 className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    photo_library
                  </span>
                  Ảnh đại diện, Ảnh bìa &amp; Thư viện
                </h2>
              </div>

              <div className="relative mb-16">
                <div className="w-full h-44 rounded-2xl bg-gradient-to-r from-primary-fixed via-secondary-fixed to-tertiary-fixed overflow-hidden relative">
                  <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/50 text-white text-xs font-semibold backdrop-blur-md">
                    Đổi ảnh bìa
                  </div>
                </div>
                <div className="absolute -bottom-12 left-6 flex items-end gap-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full p-1 bg-surface-container-lowest shadow-md overflow-hidden">
                      <img
                        alt={hoTen}
                        className="w-full h-full rounded-full object-cover"
                        src={resolveMediaUrl(anhDaiDien) || DEFAULT_AVATAR_URL}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_AVATAR_URL;
                        }}
                      />
                    </div>
                    <label
                      title="Đổi ảnh đại diện"
                      className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md hover:bg-primary-container transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        photo_camera
                      </span>
                      <input
                        type="file"
                        name="anh_dai_dien"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-title-md text-title-md text-on-surface font-bold">
                        Ảnh hồ sơ chính
                      </span>
                      <span className="material-symbols-outlined text-[18px] text-tertiary">
                        check_circle
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-secondary">
                      Hiển thị đầu tiên khi ghép đôi
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-secondary-container/40 text-on-secondary-container mb-space-md">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  verified
                </span>
                <p className="font-body-sm text-body-sm">
                  <strong className="font-label-md text-primary">
                    Amoura SafeGuard AI:
                  </strong>{" "}
                  Ảnh tự động được chuẩn hóa ánh sáng và kiểm duyệt an toàn, tôn trọng nét đẹp tự nhiên của bạn.
                </p>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {GALLERY_PHOTOS.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-2xl overflow-hidden shadow-sm group"
                  >
                    <img
                      alt={`Ảnh ${idx + 1}`}
                      src={url}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 w-5 h-5 rounded-full bg-black/60 text-white font-label-sm text-label-sm flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </div>
                ))}
                <label className="aspect-square rounded-2xl bg-secondary-container/20 border-2 border-dashed border-primary/30 hover:border-primary hover:bg-secondary-container/40 flex flex-col items-center justify-center text-primary gap-1 transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-[26px]">
                    add_circle
                  </span>
                  <span className="font-label-sm text-label-sm font-semibold">
                    Tải ảnh
                  </span>
                  <input type="file" accept="image/*" className="hidden" />
                </label>
              </div>
            </article>

            {/* Card 2: Basic Demographics */}
            <article className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-sm border border-outline-variant/30">
              <div className="mb-space-md">
                <h2 className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    badge
                  </span>
                  Thông tin cơ bản &amp; Lối sống
                </h2>
                <p className="font-body-sm text-body-sm text-secondary mt-0.5">
                  Những yếu tố tương thích nền tảng được thuật toán ghép đôi phân tích
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ho_ten" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      person
                    </span>
                    Họ và tên
                  </label>
                  <div className="bg-surface-container-low rounded-2xl px-4 py-2.5 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/40">
                    <input
                      id="ho_ten"
                      name="ho_ten"
                      type="text"
                      value={hoTen}
                      onChange={(e) => setHoTen(e.target.value)}
                      className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface font-medium"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ngay_sinh" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      calendar_today
                    </span>
                    Ngày sinh
                  </label>
                  <div className="bg-surface-container-low rounded-2xl px-4 py-2.5 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/40">
                    <input
                      id="ngay_sinh"
                      name="ngay_sinh"
                      type="date"
                      value={ngaySinh}
                      onChange={(e) => setNgaySinh(e.target.value)}
                      className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface font-medium"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="gioi_tinh" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      female
                    </span>
                    Giới tính
                  </label>
                  <div className="relative bg-surface-container-low rounded-2xl px-4 py-2.5 flex items-center justify-between">
                    <select
                      id="gioi_tinh"
                      name="gioi_tinh"
                      value={gioiTinh}
                      onChange={(e) => setGioiTinh(e.target.value)}
                      className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface font-medium cursor-pointer appearance-none"
                    >
                      <option value="FEMALE">Nữ</option>
                      <option value="MALE">Nam</option>
                      <option value="OTHER">Khác</option>
                    </select>
                    <span className="material-symbols-outlined text-[20px] text-secondary pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="nghe_nghiep" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      work
                    </span>
                    Nghề nghiệp
                  </label>
                  <div className="bg-surface-container-low rounded-2xl px-4 py-2.5 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/40">
                    <input
                      id="nghe_nghiep"
                      name="nghe_nghiep"
                      type="text"
                      value={ngheNghiep}
                      onChange={(e) => setNgheNghiep(e.target.value)}
                      className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface font-medium"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="khu_vuc" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      location_on
                    </span>
                    Khu vực hiện tại
                  </label>
                  <div className="bg-surface-container-low rounded-2xl px-4 py-2.5 flex items-center justify-between">
                    <input
                      id="khu_vuc"
                      name="khu_vuc"
                      type="text"
                      value={khuVuc}
                      onChange={(e) => setKhuVuc(e.target.value)}
                      className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface font-medium"
                    />
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      my_location
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="chieu_cao" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      height
                    </span>
                    Chiều cao &amp; Học vấn
                  </label>
                  <div className="bg-surface-container-low rounded-2xl px-4 py-2.5">
                    <input
                      id="chieu_cao"
                      name="chieu_cao"
                      type="text"
                      value={`${chieuCao} • ${hocVan}`}
                      onChange={(e) => {
                        setChieuCao(e.target.value);
                        setHocVan("");
                      }}
                      className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-space-md flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="tieu_su" className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      edit_note
                    </span>
                    Giới thiệu bản thân (Bio)
                  </label>
                  <span
                    className={`font-label-sm text-label-sm font-medium ${
                      tieuSu.length > 900 ? "text-error" : "text-secondary"
                    }`}
                  >
                    {tieuSu.length}/1000 ký tự
                  </span>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-4 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary/40">
                  <textarea
                    id="tieu_su"
                    name="tieu_su"
                    maxLength={1000}
                    rows={4}
                    value={tieuSu}
                    onChange={(e) => setTieuSu(e.target.value)}
                    placeholder="Chia sẻ đôi chút về phong cách sống, gu thẩm mỹ và điều bạn tìm kiếm..."
                    className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface resize-none leading-relaxed"
                  />
                </div>
              </div>
            </article>

            {/* Card 3: Interests, MBTI & Privacy Settings */}
            <article className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-sm border border-outline-variant/30 space-y-6">
              <div>
                <h2 className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    interests
                  </span>
                  Sở thích, Tính cách &amp; Quyền riêng tư
                </h2>
                <p className="font-body-sm text-body-sm text-secondary mt-0.5">
                  Mở lối kết nối qua những điểm chạm đồng điệu và cấu hình tài khoản
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label-md text-label-md text-on-surface font-semibold">
                  Chủ đề yêu thích:
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {interests.map((tag) => (
                    <div
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-container/70 text-primary font-label-md text-label-md"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setInterests((prev) => prev.filter((item) => item !== tag))
                        }
                        className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          close
                        </span>
                      </button>
                    </div>
                  ))}
                  <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-dashed border-primary/50">
                    <input
                      type="text"
                      name="new_interest"
                      value={newInterest}
                      onChange={(e) => setNewInterest(e.target.value)}
                      placeholder="Thêm sở thích..."
                      className="w-28 bg-transparent text-xs outline-none text-on-surface"
                    />
                    <button
                      type="button"
                      onClick={handleAddInterest}
                      className="text-primary font-label-sm text-label-sm font-bold"
                    >
                      + Thêm
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                <div className="p-4 rounded-2xl bg-surface-container-low flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wider">
                        Trắc nghiệm tâm lý
                      </span>
                      <h3 className="font-label-lg text-label-lg text-on-surface font-bold mt-0.5">
                        Nhãn tính cách MBTI
                      </h3>
                    </div>
                    <span className="material-symbols-outlined text-primary text-[24px]">
                      psychology
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest p-3 rounded-xl flex items-center gap-3 shadow-xs">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-label-md text-label-md">
                      {mbti || "MBTI"}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        {mbti || "Chưa làm trắc nghiệm"}
                      </span>
                      <span className="font-body-sm text-body-sm text-secondary">
                        {mbti ? "Đã lưu kết quả tính cách" : "Làm bài test để ghép đôi chuẩn hơn"}
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/trac-nghiem"
                    className="self-start text-primary font-label-sm text-label-sm hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      restart_alt
                    </span>
                    Làm lại trắc nghiệm tính cách
                  </Link>
                </div>

                {/* Cài đặt tài khoản (CAI_DAT_TAI_KHOAN) */}
                <div className="p-4 rounded-2xl bg-surface-container-low flex flex-col justify-between gap-3">
                  <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wider">
                    Cài đặt riêng tư &amp; KYC ({kycStatus})
                  </span>
                  <label className="flex items-center justify-between bg-surface-container-lowest p-3 rounded-xl cursor-pointer">
                    <span className="font-label-md text-label-md font-semibold">
                      Nhận thông báo ghép đôi &amp; tin nhắn
                    </span>
                    <input
                      type="checkbox"
                      name="nhan_thong_bao"
                      checked={nhanThongBao}
                      onChange={(e) => setNhanThongBao(e.target.checked)}
                      className="accent-primary w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-surface-container-lowest p-3 rounded-xl cursor-pointer">
                    <span className="font-label-md text-label-md font-semibold">
                      Ẩn vị trí GPS hiện tại
                    </span>
                    <input
                      type="checkbox"
                      name="an_vi_tri"
                      checked={anViTri}
                      onChange={(e) => setAnViTri(e.target.checked)}
                      className="accent-primary w-4 h-4"
                    />
                  </label>
                  {kycStatus !== "VERIFIED" && (
                    <div className="bg-surface-container-lowest p-3 rounded-xl space-y-2 border border-outline-variant/30">
                      <p className="text-xs font-bold text-on-surface">
                        Xác thực danh tính KYC ({kycStatus})
                      </p>
                      {kycRejectReason && (
                        <p className="text-[11px] text-primary font-semibold">
                          Lý do từ chối trước đó: {kycRejectReason}
                        </p>
                      )}
                      {kycStatus !== "PENDING" && (
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="px-3 py-1.5 rounded-full bg-surface-container text-[11px] font-semibold cursor-pointer">
                            {kycCccdUrl ? "✓ Đã có ảnh CCCD" : "Tải ảnh CCCD"}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleKycUpload(e, "cccd")}
                              className="hidden"
                            />
                          </label>
                          <label className="px-3 py-1.5 rounded-full bg-surface-container text-[11px] font-semibold cursor-pointer">
                            {kycSelfieUrl ? "✓ Đã có Selfie" : "Tải ảnh Selfie"}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleKycUpload(e, "selfie")}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={handleSubmitKyc}
                            className="px-3.5 py-1.5 rounded-full bg-primary text-white text-[11px] font-bold cursor-pointer"
                          >
                            Gửi duyệt KYC
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* Right Column: Live Dating Card Preview */}
          <aside className="col-span-12 lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-space-md">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      visibility
                    </span>
                    Xem trước thẻ hồ sơ
                  </h2>
                  <p className="font-body-sm text-body-sm text-secondary">
                    Cách người khác nhìn thấy bạn trên thẻ khám phá
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-tertiary font-label-sm text-label-sm bg-tertiary-fixed/30 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                  Live Feed
                </span>
              </div>

              <div className="w-full bg-surface-container-lowest rounded-3xl p-3 shadow-md border border-outline-variant/30 flex flex-col">
                <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-sm">
                  <img
                    alt={hoTen}
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCRLi8y9pMvwTnNgYMGpUJorCU-BEDQN4I6BfPSK34LjYAyxZmjfvHRsT2Ri4Q-PLFqr5_Cko6LDTLZxxYyXdL9ei8N4W87dDqVTLqY5wl85rELZT4-LI4fgdEC25kZ1qsNXo7nInfyiadQznA2NAC8fcFcyyZSBab8YxJYXGnvBklY65jG7zCu6asFGtwb2nOGKJRBSZcjBYKPi-Pg8FlXvV9EHtGFvnXdQYSr"
                  />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-primary font-label-sm text-label-sm shadow-sm font-bold">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      favorite
                    </span>
                    98% Tần số cảm xúc
                  </div>
                  <div className="absolute inset-x-0 bottom-0 pt-20 pb-4 px-4 bg-gradient-to-t from-black/85 via-black/50 to-transparent text-white flex flex-col justify-end">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-headline-md text-headline-md font-bold tracking-tight text-white">
                        {hoTen || "Mai Lan"}, 24
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-tertiary text-white font-label-sm text-label-sm font-semibold">
                        KYC
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/90 font-body-sm text-body-sm mb-2.5">
                      <span>{ngheNghiep}</span>
                      <span>•</span>
                      <span>{anViTri ? "Đã ẩn vị trí" : khuVuc}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {interests.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white font-label-sm text-label-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Sticky Bottom Action Bar */}
        <footer className="fixed bottom-0 left-0 lg:left-72 right-0 bg-surface-container-lowest/90 backdrop-blur-xl border-t border-outline-variant/30 py-3 px-4 sm:px-gutter z-30 shadow-md">
          <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-3">
            <div className="hidden sm:flex items-center gap-2 text-secondary">
              <span className="w-2 h-2 rounded-full bg-tertiary" />
              <span className="font-body-sm text-body-sm font-medium">
                Thay đổi sẽ đồng bộ lên thẻ khám phá &amp; hồ sơ công khai
              </span>
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <Link
                href="/ho-so"
                className="px-5 py-2.5 rounded-full border border-outline-variant/60 font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors"
              >
                Hủy thay đổi
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-primary to-[#FF6B6B] text-on-primary font-label-lg text-label-lg font-bold shadow-md hover:opacity-95 transition-all disabled:opacity-60"
              >
                <span>{saving ? "Đang đồng bộ..." : "Lưu hồ sơ cá nhân"}</span>
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </footer>
      </form>
    </AppShell>
  );
}
