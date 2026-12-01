"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiClientError, apiFetch } from "@/lib/api";

export default function QuenMatKhauPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [identifier, setIdentifier] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      const nextInput = document.getElementById(`otp-digit-${index + 1}`);
      nextInput?.focus();
    }
  };

  const passwordScore = [
    newPassword.length >= 8,
    /[A-Z]/.test(newPassword),
    /[0-9]/.test(newPassword),
    /[^A-Za-z0-9]/.test(newPassword),
  ].filter(Boolean).length;

  const strengthLabel =
    passwordScore <= 1
      ? "Yếu"
      : passwordScore === 2
      ? "Trung bình"
      : passwordScore === 3
      ? "Khá mạnh"
      : "Rất mạnh";

  const handleRequestOtp = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!identifier.trim()) {
      setErrorMessage("Vui lòng nhập email hoặc số điện thoại.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await apiFetch<{
        email: string;
        expiresInSeconds: number;
        message: string;
        devOtpHint?: string;
      }>("/auth/forgot-password/request-otp", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      setResendCooldown(res.expiresInSeconds || 300);
      setDevOtpHint(res.devOtpHint || null);
      setStatusMessage(res.message);
      setStep(2);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Không thể gửi mã OTP."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = () => {
    void handleRequestOtp();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (step === 1) {
      await handleRequestOtp();
      return;
    }

    if (step === 2) {
      if (otpDigits.some((d) => d === "")) {
        setErrorMessage("Vui lòng nhập đủ 6 chữ số OTP.");
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await apiFetch<{
          verified: boolean;
          resetToken: string;
          message: string;
        }>("/auth/forgot-password/verify-otp", {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({
            identifier: identifier.trim(),
            otp: otpDigits.join(""),
          }),
        });
        setResetToken(res.resetToken);
        setStatusMessage(res.message);
        setStep(3);
      } catch (err) {
        setErrorMessage(
          err instanceof ApiClientError ? err.message : "Mã OTP không hợp lệ."
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage("Mật khẩu mới cần tối thiểu 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Xác nhận mật khẩu chưa khớp.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        "/auth/forgot-password/reset",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({
            resetToken,
            newPassword,
            confirmPassword,
          }),
        }
      );
      setStatusMessage(res.message);
      setTimeout(() => router.push("/dang-nhap"), 900);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Đặt lại mật khẩu thất bại."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const minutes = String(Math.floor(resendCooldown / 60)).padStart(2, "0");
  const seconds = String(resendCooldown % 60).padStart(2, "0");

  return (
    <div className="bg-amoura-bg text-amoura-charcoal font-sans min-h-screen relative overflow-x-hidden flex flex-col justify-between selection:bg-[#FFD1DC] selection:text-[#C81E4A]">
      <div className="fixed inset-0 pointer-events-none radial-ambient z-0" />
      <div className="fixed top-12 left-1/4 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed bottom-10 right-1/4 w-[28rem] h-[28rem] bg-orange-100/40 rounded-full blur-3xl pointer-events-none z-0" />

      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full gradient-btn flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <div>
            <span className="text-sm font-extrabold tracking-wider text-amoura-charcoal block leading-none">
              AMOURA
            </span>
            <span className="text-[10px] tracking-widest text-amoura-primary font-bold uppercase leading-tight">
              CupidConnect
            </span>
          </div>
        </Link>

        <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold text-amoura-muted bg-white/70 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-amoura-roseBorder">
          <span className="material-symbols-outlined text-emerald-500 text-[18px]">
            verified_user
          </span>
          <span>Cổng xác thực an toàn Amoura SafeGuard</span>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-6 py-4 flex-1 flex items-center justify-center">
        <div className="w-full flex items-center justify-center lg:justify-between relative">
          {/* Left Floating Badge */}
          <aside className="hidden xl:flex flex-col items-end w-72 pr-6">
            <div className="bg-white/95 backdrop-blur-md border border-amoura-roseBorder/80 rounded-2xl p-4 shadow-float transform hover:-translate-y-1 transition duration-300 w-64">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-50 to-pink-100 flex items-center justify-center text-amoura-primary flex-shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    lock_reset
                  </span>
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-bold text-amoura-charcoal">
                      Bảo mật 2 lớp SSL 256-bit
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <p className="text-[11px] text-amoura-muted mt-1 leading-relaxed">
                    Mã hóa mật khẩu chuẩn Argon2 / Bcrypt đa tầng chống tấn công brute-force.
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-dashed border-gray-100 flex items-center justify-between text-[10px] text-amoura-muted font-medium">
                <span className="flex items-center space-x-1">
                  <span className="material-symbols-outlined text-[13px] text-emerald-600">
                    check_circle
                  </span>
                  <span>Đạt chuẩn ISO/IEC 27001</span>
                </span>
                <span className="text-amoura-primary font-semibold">Active</span>
              </div>
            </div>
          </aside>

          {/* Center Card */}
          <section className="w-full max-w-[480px] bg-white rounded-[24px] p-8 sm:p-9 shadow-card border border-rose-100/70 relative z-20">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full gradient-btn p-0.5 shadow-md flex items-center justify-center mb-3">
                <div className="w-full h-full bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </div>
              </div>
              <span className="text-[11px] font-extrabold tracking-widest text-amoura-primary uppercase">
                AMOURA CUPIDCONNECT
              </span>
              <h1 className="text-2xl sm:text-[26px] font-extrabold text-amoura-charcoal tracking-tight mt-1">
                Khôi phục mật khẩu
              </h1>
              <p className="text-xs sm:text-[13px] text-amoura-muted mt-1 leading-normal max-w-sm">
                Lấy lại quyền truy cập an toàn vào hành trình kết nối của bạn
              </p>
            </div>

            {/* 3-Step Stepper */}
            <div className="mt-6 mb-7 px-1">
              <div className="flex items-center justify-between relative">
                <div className="absolute left-6 right-6 top-3.5 h-[2px] bg-rose-100 z-0" />
                <div className="absolute left-6 w-1/2 top-3.5 h-[2px] bg-gradient-to-r from-emerald-400 to-[#C81E4A] z-0" />

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                    <span className="material-symbols-outlined text-[17px]">done</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700 mt-1.5 whitespace-nowrap">
                    Email / SĐT
                  </span>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full gradient-btn text-white flex items-center justify-center text-xs font-bold shadow-glow ring-4 ring-rose-100">
                    2
                  </div>
                  <span className="text-[11px] font-bold text-amoura-primary mt-1.5 whitespace-nowrap">
                    Xác thực OTP
                  </span>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-amoura-input text-amoura-muted border border-rose-200 flex items-center justify-center text-xs font-semibold">
                    3
                  </div>
                  <span className="text-[11px] font-medium text-amoura-muted mt-1.5 whitespace-nowrap">
                    Mật khẩu mới
                  </span>
                </div>
              </div>
            </div>

            {statusMessage && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                {statusMessage}
                {devOtpHint && step === 2 && (
                  <div className="mt-1 font-mono text-[11px]">
                    OTP thử nghiệm (Dev): <strong>{devOtpHint}</strong>
                  </div>
                )}
              </div>
            )}
            {errorMessage && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-amoura-primary text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form id="resetPasswordForm" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="identifier" className="block text-xs font-bold text-amoura-charcoal mb-1.5">
                  Email hoặc Số điện thoại đã đăng ký
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-amoura-muted/80 material-symbols-outlined text-[20px]">
                    mail
                  </span>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="email@amoura.vn hoặc số điện thoại"
                    className="w-full bg-amoura-input text-amoura-charcoal font-medium text-xs sm:text-sm pl-10 pr-24 py-2.5 rounded-xl border border-transparent focus:border-amoura-primary/40 focus:bg-white focus:outline-none transition duration-200"
                  />
                  <button
                    type="button"
                    onClick={handleResend}
                    className="absolute right-2 px-3 py-1 bg-white hover:bg-rose-50 text-amoura-primary font-bold text-[11px] rounded-lg border border-amoura-roseBorder shadow-sm transition duration-150 cursor-pointer"
                  >
                    {step === 1 ? "Gửi OTP" : "Gửi lại"}
                  </button>
                </div>
              </div>

              {step >= 2 && (
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-amoura-charcoal">
                    Nhập mã xác thực OTP (6 chữ số)
                  </label>
                  <span className="text-[11px] font-semibold text-emerald-600 flex items-center space-x-1">
                    <span className="material-symbols-outlined text-[14px]">
                      send_to_mobile
                    </span>
                    <span>Đã gửi đến Email</span>
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-digit-${idx}`}
                      name={`otp_${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      placeholder="•"
                      className={`w-full h-11 text-center text-base sm:text-lg font-bold rounded-xl focus:outline-none transition duration-150 ${
                        digit
                          ? "bg-white text-amoura-charcoal border-2 border-amoura-primary shadow-sm ring-2 ring-rose-100"
                          : "bg-amoura-input text-amoura-charcoal border border-rose-200 focus:border-amoura-primary focus:bg-white"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs mt-2 px-0.5">
                  <div className="flex items-center space-x-1.5 text-amoura-muted">
                    <span className="material-symbols-outlined text-[16px] text-amoura-primary">
                      timer
                    </span>
                    <span>
                      Mã có hiệu lực trong:{" "}
                      <strong className="text-amoura-primary font-bold">
                        {minutes}:{seconds}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-bold text-amoura-primary hover:underline text-[11px] sm:text-xs cursor-pointer"
                  >
                    Gửi lại mã OTP
                  </button>
                </div>
              </div>
              )}

              {step === 3 && (
              <>
              <div className="pt-1">
                <label htmlFor="newPassword" className="block text-xs font-bold text-amoura-charcoal mb-1.5">
                  Mật khẩu mới
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-amoura-muted/80 material-symbols-outlined text-[20px]">
                    lock
                  </span>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự (chữ hoa, số, ký tự đặc biệt)..."
                    className="w-full bg-amoura-input text-amoura-charcoal font-medium text-xs sm:text-sm pl-10 pr-10 py-2.5 rounded-xl border border-transparent focus:border-amoura-primary/40 focus:bg-white focus:outline-none transition duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 text-amoura-muted hover:text-amoura-charcoal transition"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
                <div className="flex items-center space-x-1.5 mt-1.5 px-1">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className={`h-1 flex-1 rounded-full ${
                        passwordScore >= bar ? "bg-emerald-500" : "bg-rose-200"
                      }`}
                    />
                  ))}
                  <span className="text-[10px] text-emerald-600 font-bold ml-1">
                    {strengthLabel}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-xs font-bold text-amoura-charcoal mb-1.5">
                  Xác nhận mật khẩu mới
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-amoura-muted/80 material-symbols-outlined text-[20px]">
                    lock_clock
                  </span>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại chính xác mật khẩu mới..."
                    className="w-full bg-amoura-input text-amoura-charcoal font-medium text-xs sm:text-sm pl-10 pr-10 py-2.5 rounded-xl border border-transparent focus:border-amoura-primary/40 focus:bg-white focus:outline-none transition duration-200"
                  />
                  {confirmPassword && confirmPassword === newPassword && (
                    <span className="absolute right-3 text-emerald-600 material-symbols-outlined text-[20px]">
                      check_circle
                    </span>
                  )}
                </div>
              </div>
              </>
              )}

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full gradient-btn text-white font-extrabold text-sm sm:text-[15px] shadow-glow hover:shadow-lg transform active:scale-[0.99] transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-60 cursor-pointer"
                >
                  <span>
                    {isSubmitting
                      ? "Đang xử lý..."
                      : step === 1
                      ? "Gửi mã OTP"
                      : step === 2
                      ? "Xác thực OTP"
                      : "Đặt lại mật khẩu"}
                  </span>
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_forward
                  </span>
                </button>
              </div>

              <div className="text-center pt-2">
                <Link
                  href="/dang-nhap"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-amoura-muted hover:text-amoura-primary transition duration-150 py-1"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_back
                  </span>
                  <span>Quay lại màn hình Đăng nhập</span>
                </Link>
              </div>
            </form>
          </section>

          {/* Right Floating Badge */}
          <aside className="hidden xl:flex flex-col items-start w-72 pl-6">
            <div className="bg-white/95 backdrop-blur-md border border-amoura-roseBorder/80 rounded-2xl p-4 shadow-float transform hover:-translate-y-1 transition duration-300 w-64">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-50 to-orange-100 flex items-center justify-center text-amoura-coral flex-shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    quick_reference_all
                  </span>
                </div>
                <div>
                  <span className="text-xs font-bold text-amoura-charcoal">
                    Hỗ trợ khôi phục nhanh
                  </span>
                  <p className="text-[11px] text-amoura-muted mt-1 leading-relaxed">
                    Mã OTP tự động hết hạn sau 5 phút để bảo vệ thông tin hẹn hò riêng tư.
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-dashed border-gray-100 flex items-center justify-between text-[10px] text-amoura-muted font-medium">
                <span className="flex items-center space-x-1">
                  <span className="material-symbols-outlined text-[13px] text-amoura-primary">
                    support_agent
                  </span>
                  <span>Hỗ trợ 24/7 trực tuyến</span>
                </span>
                <Link href="/dang-nhap" className="text-amoura-primary font-bold hover:underline">
                  Liên hệ
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-amoura-muted font-medium">
          <span className="flex items-center space-x-1">
            <span className="material-symbols-outlined text-[15px] text-amoura-primary">
              shield
            </span>
            <span>Bảo mật 2 lớp SSL</span>
          </span>
          <span>•</span>
          <Link href="/" className="hover:text-amoura-charcoal transition">
            Điều khoản dịch vụ
          </Link>
          <span>•</span>
          <Link href="/" className="hover:text-amoura-charcoal transition">
            Chính sách riêng tư
          </Link>
          <span>•</span>
          <span>© 2026 Amoura CupidConnect</span>
        </div>
      </footer>
    </div>
  );
}
