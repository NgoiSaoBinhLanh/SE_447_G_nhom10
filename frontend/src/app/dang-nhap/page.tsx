"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiClientError, apiFetch, saveAuthSession, type StoredUser } from "@/lib/api";

interface AuthPayload {
  accessToken: string;
  refreshToken: string;
  user: StoredUser;
}

export default function DangNhapPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const res = await apiFetch<AuthPayload>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          identifier: identifier.trim(),
          matKhau: password,
          rememberMe,
        }),
      });
      saveAuthSession(res);
      setIsSuccess(true);
      const target = res.user.vaiTro === "ADMIN" ? "/admin" : "/trang-chu";
      setTimeout(() => {
        router.push(target);
      }, 350);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : "Không thể kết nối máy chủ. Vui lòng thử lại."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider = "GOOGLE") => {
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
        err instanceof ApiClientError
          ? err.message
          : "Đăng nhập mạng xã hội thất bại."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background font-body-md text-body-md text-on-surface antialiased min-h-screen">
      <main className="w-full bg-background min-h-screen">
        <div className="flex flex-col w-full relative overflow-hidden py-10 lg:py-16 items-center justify-center min-h-[92vh]">
          {/* Ambient Rose Blobs & Radial Glows */}
          <div className="absolute -top-32 -left-28 w-96 h-96 rounded-full bg-primary-fixed blur-3xl opacity-60 pointer-events-none"></div>
          <div className="absolute -bottom-36 -right-28 w-[32rem] h-[32rem] rounded-full bg-secondary-fixed blur-3xl opacity-50 pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[48rem] h-[48rem] rounded-full bg-tertiary-fixed blur-3xl opacity-30 pointer-events-none"></div>

          {/* Decorative Floating Feature Pills (Desktop) */}
          <div
            className="hidden xl:flex absolute top-24 left-16 animate-bounce"
            style={{ animationDuration: "6s" }}
          >
            <div className="bg-surface-container-lowest/80 backdrop-blur-md px-5 py-3 rounded-full shadow-lg shadow-primary/5 flex items-center space-x-3">
              <span className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary text-body-sm font-headline-sm">
                ✨
              </span>
              <div>
                <p className="font-label-md text-label-md text-on-surface">Bảng tin tương tác 24/7</p>
                <p className="font-body-sm text-body-sm text-tertiary">Chia sẻ khoảnh khắc ngọt ngào</p>
              </div>
            </div>
          </div>

          <div
            className="hidden xl:flex absolute bottom-28 left-20 animate-pulse"
            style={{ animationDuration: "5s" }}
          >
            <div className="bg-surface-container-lowest/80 backdrop-blur-md px-5 py-3 rounded-full shadow-lg shadow-primary/5 flex items-center space-x-3">
              <span className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-secondary text-body-sm font-headline-sm">
                🎥
              </span>
              <div>
                <p className="font-label-md text-label-md text-on-surface">Video hẹn hò HD</p>
                <p className="font-body-sm text-body-sm text-tertiary">Trực tiếp &amp; chân thực từng giây</p>
              </div>
            </div>
          </div>

          <div
            className="hidden xl:flex absolute top-36 right-16 animate-bounce"
            style={{ animationDuration: "7s" }}
          >
            <div className="bg-surface-container-lowest/80 backdrop-blur-md px-5 py-3 rounded-full shadow-lg shadow-primary/5 flex items-center space-x-3">
              <span className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-primary text-body-sm font-headline-sm">
                🔒
              </span>
              <div>
                <p className="font-label-md text-label-md text-on-surface">Xác thực an toàn 100%</p>
                <p className="font-body-sm text-body-sm text-tertiary">Hồ sơ đã kiểm duyệt uy tín</p>
              </div>
            </div>
          </div>

          {/* Center Card Container */}
          <div className="relative w-full max-w-xl px-4 sm:px-6">
            <div className="w-full bg-surface-container-lowest/80 backdrop-blur-2xl rounded-xl p-8 sm:p-12 shadow-2xl shadow-primary/10 transition-all duration-300">
              {/* App Header */}
              <div className="flex flex-col items-center text-center mb-8">
                <Link href="/" className="relative group cursor-pointer mb-3">
                  <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-primary to-secondary opacity-30 blur group-hover:opacity-60 transition duration-300"></div>
                  <img
                    alt="Amoura CupidConnect"
                    className="relative w-20 h-20 object-contain rounded-full bg-surface-container-lowest p-2 shadow-sm"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAItlXJQIGsOc056kRI7hHmHOFBGEIPB89FOlMUGzrwi2WMlc4pBQFspd9qp0Q3daUxmZeaJ6adF4ANLxyR-xfwsHxRLN3fV7Rd8HAdHm85KGjFM0g2j2CkxOPWRx-O-C6UkjqFO5-srLVz1p3S5oavBuZCBSLLpPVIKvmt18YHsHZHocMugTdeelwNe3ATzwH-lJumLL0epurt2oFE_VmaNlbt4WGqppP1Xaw966y7"
                  />
                </Link>
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-headline-sm mb-1">
                  amoura
                  <br />
                </span>
                <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2 tracking-tight">
                  Chào mừng bạn trở lại
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                  Kết nối những trái tim đồng điệu qua tương tác bảng tin &amp; gọi video trực tiếp
                </p>
              </div>

              {/* Quick Social Login */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {/* Google */}
                <button
                  onClick={() => handleSocialLogin("GOOGLE")}
                  className="group flex items-center justify-center space-x-2 py-3 px-4 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-sm cursor-pointer"
                  type="button"
                >
                  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                    <path
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                      fill="#EA4335"
                    />
                  </svg>
                  <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">
                    Google
                  </span>
                </button>

                {/* Apple */}
                <button
                  onClick={() => handleSocialLogin("APPLE")}
                  className="group flex items-center justify-center space-x-2 py-3 px-4 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-sm cursor-pointer"
                  type="button"
                >
                  <svg className="w-4 h-4 flex-shrink-0 fill-current text-on-surface" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-2 .6-2.65 1.35-.58.66-1.08 1.73-.95 2.76 1.01.08 2.06-.51 2.68-1.26z" />
                  </svg>
                  <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">
                    Apple
                  </span>
                </button>

                {/* Facebook */}
                <button
                  onClick={() => handleSocialLogin("FACEBOOK")}
                  className="group flex items-center justify-center space-x-2 py-3 px-4 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-sm cursor-pointer"
                  type="button"
                >
                  <svg className="w-4 h-4 flex-shrink-0 fill-[#1877F2]" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">
                    Facebook
                  </span>
                </button>
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center my-6">
                <div className="w-full h-px bg-surface-container-highest"></div>
                <span className="absolute bg-surface-container-lowest px-4 font-body-sm text-body-sm text-tertiary">
                  hoặc đăng nhập bằng email
                </span>
              </div>

              {/* Error Alert */}
              {errorMessage && (
                <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-primary text-xs font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Quick Demo Fill */}
              <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier("minhanh@amoura.vn");
                    setPassword("Amoura@123");
                  }}
                  className="px-3 py-1 rounded-full bg-surface-container-low hover:bg-secondary-container text-on-surface-variant font-semibold transition-colors cursor-pointer"
                >
                  Điền nhanh User mẫu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdentifier("admin@amoura.vn");
                    setPassword("Admin@123");
                  }}
                  className="px-3 py-1 rounded-full bg-surface-container-low hover:bg-secondary-container text-on-surface-variant font-semibold transition-colors cursor-pointer"
                >
                  Điền nhanh Admin mẫu
                </button>
              </div>

              {/* Form Inputs */}
              <form className="space-y-4" onSubmit={handleLogin}>
                {/* Email/Phone Field */}
                <div>
                  <label
                    className="block font-label-md text-label-md text-on-surface-variant mb-1.5 ml-1"
                    htmlFor="identifier"
                  >
                    Email hoặc Số điện thoại
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-4 text-tertiary pointer-events-none text-[20px]">
                      mail
                    </span>
                    <input
                      className="w-full pl-11 pr-4 py-3 rounded-full bg-surface-container-low text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 font-body-md text-body-md transition-all duration-200"
                      id="identifier"
                      placeholder="tenban@amoura.love hoặc 0912..."
                      required
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label
                    className="block font-label-md text-label-md text-on-surface-variant mb-1.5 ml-1"
                    htmlFor="password"
                  >
                    Mật khẩu
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-4 text-tertiary pointer-events-none text-[20px]">
                      lock
                    </span>
                    <input
                      className="w-full pl-11 pr-12 py-3 rounded-full bg-surface-container-low text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/40 font-body-md text-body-md transition-all duration-200"
                      id="password"
                      placeholder="••••••••••••"
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      aria-label="Toggle password view"
                      className="absolute right-4 text-tertiary hover:text-primary transition-colors focus:outline-none cursor-pointer"
                      onClick={() => setShowPassword(!showPassword)}
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[20px] select-none">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Options Row */}
                <div className="flex items-center justify-between pt-1 pb-2 px-1">
                  <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                    <input
                      className="w-4 h-4 rounded text-primary focus:ring-primary-container accent-primary cursor-pointer"
                      id="rememberMe"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Ghi nhớ đăng nhập
                    </span>
                  </label>
                  <Link
                    className="font-label-md text-label-md text-primary hover:text-primary-container transition-colors duration-150"
                    href="/quen-mat-khau"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>

                {/* CTA Button */}
                <button
                  disabled={isLoading}
                  className="w-full relative group overflow-hidden py-3.5 px-6 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary-container text-on-primary font-label-lg text-label-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 transform active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
                  type="submit"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {isLoading ? (
                      <>
                        <span className="animate-spin material-symbols-outlined text-[18px]">
                          progress_activity
                        </span>
                        Đang xác thực...
                      </>
                    ) : isSuccess ? (
                      <>
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        Thành công!
                      </>
                    ) : (
                      <>
                        Đăng nhập
                        <span className="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover:translate-x-1">
                          arrow_forward
                        </span>
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              </form>

              {/* Footer Message */}
              <div className="mt-8 pt-6 border-t-0 bg-surface-container-low/50 -mx-8 -mb-8 sm:-mx-12 sm:-mb-12 p-6 rounded-b-xl text-center">
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Chưa có tài khoản?
                  <Link
                    className="font-label-lg text-label-lg text-primary hover:text-secondary font-headline-sm transition-colors ml-1"
                    href="/dang-ky"
                  >
                    Đăng ký ngay
                  </Link>
                </p>
              </div>
            </div>

            {/* Security & Privacy Tagline */}
            <div className="flex items-center justify-center space-x-4 mt-6 text-tertiary font-body-sm text-body-sm">
              <span className="flex items-center space-x-1">
                <span className="material-symbols-outlined text-[16px] text-primary">
                  verified_user
                </span>
                <span>Bảo mật 2 lớp</span>
              </span>
              <span>•</span>
              <a className="hover:text-primary transition-colors" href="#">
                Điều khoản
              </a>
              <span>•</span>
              <a className="hover:text-primary transition-colors" href="#">
                Chính sách riêng tư
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

