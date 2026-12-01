"use client";

export interface ToastBannerProps {
  message: string | null;
  icon?: string;
}

export function ToastBanner({ message, icon = "verified" }: ToastBannerProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed top-20 right-6 z-[60] px-4 py-2.5 rounded-full bg-primary text-white shadow-xl text-sm font-semibold flex items-center gap-2"
    >
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      <span>{message}</span>
    </div>
  );
}
