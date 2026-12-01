"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiClientError, apiFetch, saveAuthSession, type StoredUser } from "@/lib/api";

interface AuthPayload {
  accessToken: string;
  refreshToken: string;
  user: StoredUser;
}

export default function DangKyPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<"form" | "otp">("form");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [otpSeconds, setOtpSeconds] = useState(60);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    emailOrPhone: "",
    phone: "",
    birthdate: "",
    gender: "",
    password: "",
    agreeTerms: false,
  });

  useEffect(() => {
    if (step !== "otp" || otpSeconds <= 0) return;
    const t = setInterval(() => setOtpSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [step, otpSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const raw = formData.emailOrPhone.trim();
    const isEmail = raw.includes("@");
    const email = isEmail ? raw : formData.phone.trim();
    if (!email || !email.includes("@")) {
      setErrorMessage("Vui lòng nhập địa chỉ Email hợp lệ để nhận mã xác thực OTP.");
      return;
    }

    setIsLoading(true);
    try {
      const genderMap: Record<string, string> = {
        female: "FEMALE",
        male: "MALE",
        other: "OTHER",
      };
      const res = await apiFetch<{
        email: string;
        expiresInSeconds: number;
        message: string;
        devOtpHint?: string;
      }>("/auth/register", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          hoTen: formData.name.trim(),
          email,
          soDienThoai: formData.phone.trim() || undefined,
          ngaySinh: formData.birthdate,
          gioiTinh: genderMap[formData.gender] || "OTHER",
          matKhau: formData.password,
          agreeTerms: formData.agreeTerms,
        }),
      });
      setRegisteredEmail(res.email);
      setDevOtpHint(res.devOtpHint || null);
      setOtpSeconds(res.expiresInSeconds || 60);
      setStatusMessage(res.message);
      setStep("otp");
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Đăng ký thất bại, vui lòng thử lại."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<AuthPayload>("/auth/register/verify-otp", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          identifier: registeredEmail,
          otp: otpCode.trim(),
        }),
      });
      saveAuthSession(res);
      setStatusMessage("Xác thực OTP thành công! Đang chuyển vào Amoura...");
      setTimeout(() => router.push("/trang-chu"), 500);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Mã OTP không hợp lệ."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<{
        expiresInSeconds: number;
        message: string;
        devOtpHint?: string;
      }>("/auth/register/resend-otp", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ identifier: registeredEmail }),
      });
      setDevOtpHint(res.devOtpHint || null);
      setOtpSeconds(res.expiresInSeconds || 60);
      setStatusMessage(res.message);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Không thể gửi lại mã OTP."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuth = async (provider: string) => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<AuthPayload>("/auth/oauth", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          provider,
          email: "minhanh@amoura.vn",
          hoTen: "Nguyễn Minh Anh",
        }),
      });
      saveAuthSession(res);
      router.push("/trang-chu");
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Đăng ký mạng xã hội thất bại."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background font-body-md text-body-md text-on-surface antialiased min-h-screen">
      <main className="w-full bg-background min-h-screen">
        <div className="flex flex-col w-full">
          <div className="relative w-full min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-between items-center overflow-hidden">
            {/* Ambient Romantic Orbs */}
            <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-gradient-to-tr from-primary-fixed-dim/40 via-tertiary-fixed/30 to-transparent blur-3xl pointer-events-none"></div>
            <div className="absolute top-1/3 -right-28 w-[30rem] h-[30rem] rounded-full bg-gradient-to-bl from-secondary-fixed/50 via-primary-fixed/20 to-transparent blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-36 left-1/4 w-[36rem] h-[36rem] rounded-full bg-gradient-to-t from-tertiary-fixed-dim/35 via-primary-fixed-dim/20 to-transparent blur-3xl pointer-events-none"></div>

            {/* Background Decorative SVG Swirls */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="roseGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#af2244" stopOpacity="0.3"></stop>
                  <stop offset="50%" stopColor="#fd8368" stopOpacity="0.2"></stop>
                  <stop offset="100%" stopColor="#ffd9dc" stopOpacity="0"></stop>
                </linearGradient>
              </defs>
              <circle cx="15%" cy="20%" fill="url(#roseGlow)" r="220"></circle>
              <circle cx="85%" cy="75%" fill="url(#roseGlow)" r="280"></circle>
            </svg>

            {/* Top Floating Accents & Trust Badge (Desktop Only) */}
            <div className="w-full max-w-6xl mx-auto flex justify-between items-center mb-6 z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-lowest/80 backdrop-blur-md shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-label-md text-label-md text-on-surface-variant">
                  Hơn 48,200 người độc thân đang trực tuyến
                </span>
              </div>
              <div className="hidden md:inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-lowest/70 backdrop-blur-md shadow-sm text-on-surface-variant">
                <span
                  className="material-symbols-outlined text-[18px] text-primary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                <span className="font-label-md text-label-md">Xác thực hồ sơ người thật 100%</span>
              </div>
            </div>

            {/* Main Interactive Arena */}
            <div className="relative w-full max-w-5xl mx-auto flex items-center justify-center my-auto z-10">
              {/* FLOATING BADGE 1 (Left - Top) */}
              <div className="hidden xl:flex absolute -left-20 top-16 w-72 p-4 rounded-lg bg-surface-container-lowest/85 backdrop-blur-xl shadow-md transition-all duration-300 hover:-translate-y-1.5 flex-col gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary shadow-sm">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold">
                      Cộng đồng tử tế
                    </div>
                    <div className="font-label-sm text-label-sm text-primary">
                      Chân thực &amp; Lành mạnh
                    </div>
                  </div>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Hàng ngàn câu chuyện tình yêu ngọt ngào và bền vững bắt đầu tại Amoura mỗi ngày.
                </p>
                <div className="flex items-center gap-1 text-primary">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[16px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                  <span className="font-label-sm text-label-sm ml-1 text-on-surface font-semibold">
                    4.9/5
                  </span>
                </div>
              </div>

              {/* FLOATING BADGE 2 (Left - Bottom) */}
              <div className="hidden xl:flex absolute -left-16 bottom-12 w-64 p-4 rounded-lg bg-surface-container-lowest/85 backdrop-blur-xl shadow-md transition-all duration-300 hover:-translate-y-1.5 flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary shadow-sm">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      videocam
                    </span>
                  </div>
                  <span className="font-label-md text-label-md text-on-surface font-semibold">
                    Hẹn hò Video HD
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Kết nối trực quan, giọng nói chân thật và bảng tin tương tác 24/7 không gián đoạn.
                </p>
                <div className="flex -space-x-2 pt-1 overflow-hidden">
                  <img
                    className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3vPiJqFv-JRyutw_I1z8xatE3F1i7Dt23peWiwTN3AhxkN03cfDxS9o9nd80Q-WmEBWzCI4Nh-IGzbnIb8Ioc62F_RD8FoMzQYigZdRmrnuSpne07g4LzXZqYKfYEppdu1VfJukrjZE6BbqRyxD-GVAYi0qLtkcKxROQHe_4siARC6xEE4HwUL44U6Uf51EdJShCHg-8OR5K3paWZ0kTdlUSILCa3JtBfOiAUrTTd"
                    alt="User"
                  />
                  <img
                    className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDCYowV36IZ9VSftfqRM1SLdGQjGPuERsqWDK6ciUByccl0lTgFZ6BTuGyMNWQvu9Q__XLiSFplPqBfutPKvn33d45dAzOEJFUfutgU-dUH3DM5HoyjrweNpU82LwAZYheHd65SP941We3Ijf6lqEJhgcRJbt4C03yXg1zvjbR9EpGBNnsOcHJXZVg8xP_s9IFp8hLkVVAncon9Y1fFaeVkfAY50HcWJ0GGi0gAwDQI"
                    alt="User"
                  />
                  <img
                    className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSNkWJVsay7wZZ7kmOeJNGgfHiXaaaLrf4Sm4hIYK--eO4JwY2hUvmEWt779NCipDe8zbDorZmT4ajHubm2i7ri3iWkwbydyH_WNDyDX8PSUW40QOf9knnAD6nnEQqphAmLvlymLQ2P8ZmvVaFujdMiISh_WdDUVVNtIQWkresZFInnmjDvH-boxx5IEAcxeAyrd3shaTD1jgThKTsbdj6Oiz6DCE5jao_wyNwLvgY"
                    alt="User"
                  />
                  <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-primary-container text-on-primary-container font-label-sm text-[10px] font-bold ring-2 ring-white">
                    +99
                  </span>
                </div>
              </div>

              {/* FLOATING BADGE 3 (Right - Center) */}
              <div className="hidden xl:flex absolute -right-20 top-1/3 w-72 p-4 rounded-lg bg-surface-container-lowest/85 backdrop-blur-xl shadow-md transition-all duration-300 hover:-translate-y-1.5 flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center text-tertiary shadow-sm">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      security
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface font-semibold">
                      Quyền riêng tư tuyệt đối
                    </div>
                    <div className="font-label-sm text-label-sm text-tertiary">Mã hóa đầu cuối</div>
                  </div>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Hình ảnh và danh tính luôn được bảo vệ với công nghệ che mờ thông minh trước khi bạn sẵn sàng chia sẻ.
                </p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm w-fit">
                  <span className="material-symbols-outlined text-[14px] text-emerald-600">lock</span>
                  Chứng nhận An toàn Quốc tế
                </div>
              </div>

              {/* CENTRAL REGISTRATION CARD */}
              <div className="w-full max-w-lg mx-auto bg-surface-container-lowest/90 backdrop-blur-2xl rounded-lg p-7 sm:p-10 shadow-xl transition-all duration-300">
                {/* CARD HEADER */}
                <div className="flex flex-col items-center text-center mb-7">
                  <Link
                    href="/"
                    className="relative flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-primary via-primary-container to-secondary-container shadow-md mb-4 transform hover:scale-105 transition-transform duration-300"
                  >
                    <div className="relative flex items-center justify-center">
                      <span
                        className="material-symbols-outlined text-white text-[32px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        favorite
                      </span>
                      <span
                        className="material-symbols-outlined text-primary-fixed text-[22px] absolute -right-2.5 -top-1"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        favorite
                      </span>
                    </div>
                    <span className="absolute -bottom-0.5 right-1 w-3.5 h-3.5 rounded-full bg-secondary-fixed ring-2 ring-white"></span>
                  </Link>
                  <div className="flex items-center gap-1 mb-1.5">
                    <span className="font-headline-md text-headline-md text-primary tracking-tight font-bold">
                      Amoura
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm tracking-widest uppercase">
                      CupidConnect
                    </span>
                  </div>
                  <h1 className="font-headline-md text-headline-md text-on-surface mb-2 font-semibold">
                    Tạo tài khoản mới
                  </h1>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                    Bắt đầu hành trình kết nối chân thành &amp; tìm kiếm nửa kia lý tưởng cùng Amoura.
                  </p>
                </div>

                {/* FAST SOCIAL SIGN UP */}
                <div className="space-y-3 mb-6">
                  <div className="grid grid-cols-3 gap-3">
                    {/* Google */}
                    <button
                      onClick={() => handleOAuth("GOOGLE")}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-sm group cursor-pointer"
                      title="Đăng ký với Google"
                      type="button"
                    >
                      <svg className="w-5 h-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                        <path
                          d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.4l3.7 2.9C6.5 7.4 9 5 12 5z"
                          fill="#EA4335"
                        />
                        <path
                          d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                          fill="#4285F4"
                        />
                        <path
                          d="M5.6 14.7c-.3-.8-.4-1.7-.4-2.7s.2-1.9.4-2.7L1.9 6.4C.7 8.8 0 10.3 0 12s.7 3.2 1.9 5.6l3.7-2.9z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.3L1.9 16c1.8 3.8 5.6 7 10.1 7z"
                          fill="#34A853"
                        />
                      </svg>
                      <span className="font-label-md text-label-md text-on-surface hidden sm:inline">
                        Google
                      </span>
                    </button>

                    {/* Apple */}
                    <button
                      onClick={() => handleOAuth("APPLE")}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-sm group cursor-pointer"
                      title="Đăng ký với Apple"
                      type="button"
                    >
                      <svg className="w-5 h-5 fill-current text-on-surface transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.89c.66-.82 1.11-1.96.99-3.11-1 .04-2.15.68-2.83 1.49-.6.69-1.12 1.83-.98 2.94 1.11.09 2.19-.58 2.82-1.32" />
                      </svg>
                      <span className="font-label-md text-label-md text-on-surface hidden sm:inline">
                        Apple
                      </span>
                    </button>

                    {/* Facebook */}
                    <button
                      onClick={() => handleOAuth("FACEBOOK")}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-sm group cursor-pointer"
                      title="Đăng ký với Facebook"
                      type="button"
                    >
                      <svg className="w-5 h-5 fill-[#1877F2] transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                      <span className="font-label-md text-label-md text-on-surface hidden sm:inline">
                        Facebook
                      </span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="relative flex items-center justify-center py-2">
                    <div className="w-full h-px bg-surface-variant"></div>
                    <span className="absolute px-3 bg-surface-container-lowest font-body-sm text-body-sm text-outline">
                      hoặc đăng ký bằng email
                    </span>
                  </div>
                </div>

                {errorMessage && (
                  <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-primary text-xs font-semibold">
                    {errorMessage}
                  </div>
                )}
                {statusMessage && (
                  <div className="mb-4 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                    {statusMessage}
                  </div>
                )}

                {step === "otp" ? (
                  <form className="space-y-4" onSubmit={handleVerifyOtp}>
                    <div className="p-4 rounded-2xl bg-surface-container-low text-xs text-on-surface-variant space-y-1.5">
                      <p className="font-bold text-on-surface">
                        Xác thực OTP kích hoạt tài khoản ({registeredEmail})
                      </p>
                      <p>
                        Thời gian còn lại: <strong className="text-primary">{otpSeconds}s</strong>
                      </p>
                      {devOtpHint && (
                        <p className="text-emerald-700 font-semibold">
                          Mã OTP thử nghiệm (Dev): <span className="font-mono text-sm">{devOtpHint}</span>
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-label-md text-label-md text-on-surface">
                        Nhập mã OTP (6 chữ số)
                      </label>
                      <input
                        className="w-full py-3.5 px-5 rounded-full bg-surface-container-low text-on-surface text-center tracking-[0.4em] font-bold text-lg focus:outline-none focus:bg-surface focus:shadow-[0_0_0_3px_rgba(209,61,91,0.25)]"
                        maxLength={6}
                        placeholder="000000"
                        required
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setStep("form")}
                        className="px-4 py-2.5 rounded-full bg-surface-container text-xs font-semibold text-on-surface-variant cursor-pointer"
                      >
                        Sửa thông tin
                      </button>
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={isLoading}
                        className="px-4 py-2.5 rounded-full bg-secondary-container text-xs font-bold text-primary cursor-pointer"
                      >
                        Gửi lại mã OTP
                      </button>
                    </div>
                    <button
                      disabled={isLoading}
                      className="w-full py-4 px-6 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary-container text-white font-label-lg text-label-lg shadow-lg cursor-pointer disabled:opacity-60"
                      type="submit"
                    >
                      {isLoading ? "Đang xác thực..." : "Xác thực & Kích hoạt tài khoản"}
                    </button>
                  </form>
                ) : (
                /* REGISTRATION FORM */
                <form className="space-y-4" onSubmit={handleSubmit}>
                  {/* FULL NAME FIELD */}
                  <div className="space-y-1.5">
                    <label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5">
                      <span>Họ và tên hoặc Biệt danh</span>
                      <span className="text-primary">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-[20px] text-outline pointer-events-none">
                        person
                      </span>
                      <input
                        className="w-full py-3.5 pl-12 pr-4 rounded-full bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface focus:shadow-[0_0_0_3px_rgba(209,61,91,0.25)] transition-all"
                        placeholder="VD: Minh Anh hoặc Mai Valentine"
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* EMAIL OR PHONE FIELD */}
                  <div className="space-y-1.5">
                    <label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5">
                      <span>Email hoặc Số điện thoại</span>
                      <span className="text-primary">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-[20px] text-outline pointer-events-none">
                        mail
                      </span>
                      <input
                        className="w-full py-3.5 pl-12 pr-4 rounded-full bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface focus:shadow-[0_0_0_3px_rgba(209,61,91,0.25)] transition-all"
                        placeholder="amoura.love@example.com hoặc 0912..."
                        required
                        type="text"
                        value={formData.emailOrPhone}
                        onChange={(e) => setFormData({ ...formData, emailOrPhone: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* 2-COLUMN: BIRTHDATE & GENDER */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5">
                        <span>Ngày sinh (Đủ 18+)</span>
                        <span className="text-primary">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-4 text-[20px] text-outline pointer-events-none">
                          cake
                        </span>
                        <input
                          className="w-full py-3.5 pl-12 pr-4 rounded-full bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface focus:shadow-[0_0_0_3px_rgba(209,61,91,0.25)] transition-all"
                          required
                          type="date"
                          value={formData.birthdate}
                          onChange={(e) => setFormData({ ...formData, birthdate: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-label-md text-label-md text-on-surface flex items-center gap-1.5">
                        <span>Giới tính của bạn</span>
                        <span className="text-primary">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-4 text-[20px] text-outline pointer-events-none">
                          wc
                        </span>
                        <select
                          className="w-full py-3.5 pl-12 pr-8 rounded-full bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface focus:shadow-[0_0_0_3px_rgba(209,61,91,0.25)] appearance-none cursor-pointer transition-all"
                          required
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        >
                          <option value="" disabled>
                            Chọn giới tính
                          </option>
                          <option value="female">Nữ</option>
                          <option value="male">Nam</option>
                          <option value="other">Khác / Non-binary</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-4 text-[18px] text-outline pointer-events-none">
                          expand_more
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* PASSWORD FIELD */}
                  <div className="space-y-1.5">
                    <label className="font-label-md text-label-md text-on-surface flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span>Mật khẩu bảo vệ</span>
                        <span className="text-primary">*</span>
                      </span>
                      <span className="font-label-sm text-label-sm text-outline">Tối thiểu 8 ký tự</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-4 text-[20px] text-outline pointer-events-none">
                        lock
                      </span>
                      <input
                        className="w-full py-3.5 pl-12 pr-12 rounded-full bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface focus:shadow-[0_0_0_3px_rgba(209,61,91,0.25)] transition-all"
                        placeholder="Nhập mật khẩu an toàn..."
                        required
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      />
                      <button
                        aria-label="Ẩn hoặc hiện mật khẩu"
                        className="absolute right-4 text-outline hover:text-on-surface focus:outline-none transition-colors cursor-pointer"
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {showPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* TERMS CHECKBOX */}
                  <div className="pt-1">
                    <label className="flex items-start gap-3 cursor-pointer select-none group">
                      <input
                        className="mt-1 w-4 h-4 rounded text-primary focus:ring-0 accent-primary cursor-pointer"
                        required
                        type="checkbox"
                        checked={formData.agreeTerms}
                        onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                      />
                      <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                        Tôi đồng ý với{" "}
                        <a className="text-primary hover:underline font-semibold" href="#terms">
                          Điều khoản dịch vụ
                        </a>{" "}
                        và{" "}
                        <a className="text-primary hover:underline font-semibold" href="#privacy">
                          Chính sách quyền riêng tư
                        </a>{" "}
                        của Amoura, đồng thời xác nhận bản thân từ <strong>18 tuổi</strong> trở lên.
                      </span>
                    </label>
                  </div>

                  {/* PRIMARY SUBMIT CTA */}
                  <div className="pt-3">
                    <button
                      disabled={isLoading}
                      className="w-full py-4 px-6 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary-container text-white font-label-lg text-label-lg shadow-lg hover:shadow-xl hover:opacity-95 transform active:scale-[0.99] transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-60"
                      type="submit"
                    >
                      <span>{isLoading ? "Đang xử lý..." : "Đăng ký ngay"}</span>
                      <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </form>
                )}

                {/* CARD FOOTER / LOGIN LINK */}
                <div className="mt-7 pt-5 border-none flex flex-col items-center justify-center gap-2 text-center bg-surface-container-low/60 rounded-xl p-3.5">
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Đã có tài khoản trên Amoura?
                    <Link
                      className="font-label-lg text-label-lg text-primary hover:text-on-primary-fixed-variant font-bold ml-1 hover:underline inline-flex items-center gap-0.5"
                      href="/dang-nhap"
                    >
                      Đăng nhập
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </Link>
                  </p>
                </div>
              </div>
            </div>

            {/* SITE-WIDE COMPACT FOOTER */}
            <footer className="w-full max-w-4xl mx-auto mt-10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center z-10 text-on-surface-variant">
              <div className="flex items-center gap-2 font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">
                  verified_user
                </span>
                <span>Bảo mật 2 lớp SSL 256-bit</span>
                <span className="text-outline">•</span>
                <span>Amoura CupidConnect © 2025</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 font-label-sm text-label-sm">
                <a className="hover:text-primary transition-colors" href="#terms">
                  Điều khoản dịch vụ
                </a>
                <span className="text-outline">•</span>
                <a className="hover:text-primary transition-colors" href="#privacy">
                  Chính sách riêng tư
                </a>
                <span className="text-outline">•</span>
                <a className="hover:text-primary transition-colors" href="#safety">
                  Nguyên tắc hẹn hò an toàn
                </a>
                <span className="text-outline">•</span>
                <a className="hover:text-primary transition-colors inline-flex items-center gap-1" href="#support">
                  <span className="material-symbols-outlined text-[14px]">support_agent</span>
                  Trợ giúp 24/7
                </a>
              </div>
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
}

