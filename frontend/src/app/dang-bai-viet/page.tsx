"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { ToastBanner } from "@/components/ToastBanner";
import { ApiClientError, apiFetch, resolveMediaUrl, uploadMedia } from "@/lib/api";

type PrivacyValue = "PUBLIC" | "FRIENDS" | "PRIVATE";

const PRIVACY_OPTIONS: {
  value: PrivacyValue;
  label: string;
  desc: string;
  icon: string;
}[] = [
  {
    value: "PUBLIC",
    label: "Công khai",
    desc: "Tất cả mọi người trên Amoura",
    icon: "public",
  },
  {
    value: "FRIENDS",
    label: "Người tương hợp",
    desc: "Chỉ bạn bè & cặp đôi đã Match",
    icon: "favorite",
  },
  {
    value: "PRIVATE",
    label: "Chỉ mình tôi",
    desc: "Lưu trữ nhật ký cá nhân",
    icon: "lock",
  },
];

const INITIAL_PHOTOS = [
  {
    id: 1,
    tag: "Ảnh chính",
    url: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGQ6Yc_DbFbWJ6aq64gQaazGmNzGe0iI_sS3E3JLxTLCLS8Wpw7ERrUr4dwbwmoZgdDPGxSl5tBy49x0XKQt3lhSsjfSHol7wOsZ8nabzVytcsSNqZClHXTbDds_oQuWekE03g21lpwWbrl4iXMR_Y8pPc_DF0Fdnu2USHwpXpkNe_deIOV0vH0eEYCm9gCWBCdq5fT3mLL_bndWE0kSssRcKJSCxq01VsT7rS",
  },
  {
    id: 2,
    tag: "Ảnh 2",
    url: "https://lh3.googleusercontent.com/aida-public/AB6AXuCB5biN3Wi7C6z7OXM1FYaMRFvWKKqxC2c5LhQwLUtacGEUAu2th0FkS6T_kVbiZPP0P9kJxLfOb3IvZQpAOa5HLUFKLxj3jcC7irdqqOiVJD4_9q_LRySQimGyr2Xuc5ZzhaBbXX61r7kU6ud_0EEpHtncbqtQnakgzWwy7Gjzc9RoWqJcdUw847AbJsg3bIbiaYrKtmqYdBcSznEBnRTKr2NcbFvOMZYIeUwj",
  },
];

export default function DangBaiVietPage() {
  const router = useRouter();
  const [content, setContent] = useState(
    "Hoàng hôn ven sông Hàn chiều nay đẹp quá. Có ai muốn cùng đi nghe nhạc acoustic tối cuối tuần không nhỉ? ✨ #DaNang #Acoustic"
  );
  const [privacy, setPrivacy] = useState<PrivacyValue>("PUBLIC");
  const [privacyMenuOpen, setPrivacyMenuOpen] = useState(false);
  const [showMusic, setShowMusic] = useState(true);
  const [showLocation, setShowLocation] = useState(true);
  const [showMood, setShowMood] = useState(true);
  const [photos, setPhotos] = useState(INITIAL_PHOTOS);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedPrivacy =
    PRIVACY_OPTIONS.find((item) => item.value === privacy) ?? PRIVACY_OPTIONS[0];

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    try {
      const url = await uploadMedia(file, "posts");
      setUploadedImageUrl(url);
      setPhotos((prev) => [
        ...prev,
        { id: Date.now(), tag: "Ảnh tải lên", url: resolveMediaUrl(url) || url },
      ]);
      setToast("Đã tải ảnh bài viết lên thành công!");
      setTimeout(() => setToast(null), 2200);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Tải ảnh thất bại."
      );
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const chosenImg = uploadedImageUrl || photos[0]?.url || undefined;
    if (!content.trim() && !chosenImg) {
      setErrorMessage("Vui lòng nhập nội dung hoặc đính kèm hình ảnh.");
      return;
    }
    setIsSubmitting(true);
    try {
      await apiFetch("/posts", {
        method: "POST",
        body: JSON.stringify({
          noiDung: content.trim() || undefined,
          hinhAnh: chosenImg,
          trangThai: privacy,
        }),
      });
      setToast("Đã đăng khoảnh khắc mới thành công!");
      setTimeout(() => router.push("/trang-chu"), 700);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : "Không thể đăng bài viết. Vui lòng thử lại."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell searchPlaceholder="Tìm kiếm hồ sơ, câu chuyện...">
      <ToastBanner message={toast} />
      <div className="flex flex-col w-full relative">
        {/* Background Feed Preview */}
        <div className="w-full max-w-7xl mx-auto px-gutter py-space-md grid grid-cols-1 xl:grid-cols-12 gap-gutter select-none filter blur-[3.5px] opacity-40 pointer-events-none">
          <div className="xl:col-span-8 flex flex-col gap-space-md">
            <div className="bg-surface-container-lowest p-space-md rounded-lg shadow-sm flex items-center gap-space-md">
              <div className="w-11 h-11 rounded-full bg-secondary-container flex items-center justify-center text-primary font-bold">
                ML
              </div>
              <div className="flex-1 bg-surface-container-low text-secondary px-space-md py-2.5 rounded-full text-body-md font-body-md">
                Chia sẻ khoảnh khắc hoặc tâm tư của bạn hôm nay...
              </div>
              <span className="bg-primary text-on-primary px-5 py-2.5 rounded-full font-label-md text-label-md">
                Đăng
              </span>
            </div>
            <div className="bg-surface-container-lowest p-space-lg rounded-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-11 h-11 rounded-full bg-surface-container-high overflow-hidden">
                  <img
                    alt="Thanh Hằng"
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCT3LhCo1zMiCGpe0Qs1PFmhmKoM8T3SnzxzYwClybNJ0EKnkpnEUjxWXJmTGh5NzfMLz6aUVoLGM7hlxVLhxAm7SvKrewaXaps11OapBbff9EXm-OoMEm1XIuzb2h0u3lL3djUDZEV51nDCyDgtHQk6qfbU0eAdlSz0h5VcTRdCiEz9Xz5eUJH5lRxGKgW3v6tiRAvx3x4BAcknRocnzdkovTWQYWxlyz6YWrv"
                  />
                </div>
                <div>
                  <span className="font-title-md text-title-md text-on-surface font-semibold">
                    Thanh Hằng, 26
                  </span>
                  <p className="text-body-sm font-body-sm text-secondary">
                    Đà Nẵng • 30 phút trước
                  </p>
                </div>
              </div>
              <p className="font-body-md text-body-md text-on-surface">
                &ldquo;Hoàng hôn chiều nay đẹp đến nao lòng. Một tách trà hoa cúc và cuốn sách yêu thích...&rdquo;
              </p>
            </div>
          </div>

          <div className="xl:col-span-4 flex flex-col gap-space-md">
            <div className="bg-surface-container-lowest p-space-md rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-space-sm">
                <span className="font-title-md text-title-md text-on-surface font-semibold">
                  Gợi ý tương hợp
                </span>
                <span className="font-label-sm text-label-sm text-primary">
                  Xem tất cả
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-label-md text-label-md font-semibold">
                    Đức Huy, 29
                  </p>
                  <p className="font-body-sm text-body-sm text-secondary">
                    Bác sĩ nha khoa • TP. HCM
                  </p>
                </div>
                <span className="material-symbols-outlined text-primary">
                  favorite
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Modal Composer */}
        <div className="fixed inset-0 lg:left-72 bg-on-surface/40 backdrop-blur-md z-50 flex items-center justify-center p-space-sm md:p-space-lg">
          <form
            id="createPostForm"
            onSubmit={handleSubmit}
            className="w-full max-w-[640px] bg-surface-container-lowest rounded-lg shadow-[0_20px_50px_rgba(151,22,60,0.18)] overflow-hidden flex flex-col relative z-10 max-h-[90vh]"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-primary via-primary-container to-secondary-fixed" />

            <div className="px-space-lg pt-space-md pb-space-sm flex items-center justify-between bg-surface-container-lowest">
              <div className="w-9" />
              <div className="flex flex-col items-center">
                <h1 className="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">
                  Tạo khoảnh khắc mới
                </h1>
                <span className="font-label-sm text-label-sm text-secondary">
                  Chia sẻ xúc cảm chân thật cùng cộng đồng Amoura
                </span>
              </div>
              <button
                type="button"
                onClick={() => router.push("/trang-chu")}
                title="Đóng cửa sổ"
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-secondary-container text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="px-space-lg py-space-sm flex-1 overflow-y-auto space-y-space-md">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-primary text-xs font-semibold">
                  {errorMessage}
                </div>
              )}
              <div className="flex items-center justify-between bg-surface-container-low/70 p-space-sm rounded-lg">
                <div className="flex items-center gap-space-sm">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden shadow-sm">
                    <img
                      alt="Mai Lan"
                      className="w-full h-full object-cover"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBau2YhPnMNk92ma9tQ2hgIK19X_z3Wrrg10MstmTfbrowLUqyRoo5zZlJdRk2gA-FLE2vvkYdedLqyfPA76YbrDj3owGg50AlLDubd-3Vr3ZqBC01NQoeWGhCf4Q-MGovFBkxilNbfuliJMakw_r_ud_F4tqICOKfSFNfp3FdXSZ0gKmZ5DvNEY-coGQ0Hd5XGF7_YbM1Ki0twguwm0UVfCRUpbcGyJ1TTowE3"
                    />
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-tertiary rounded-full ring-2 ring-surface-container-lowest" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-title-md text-title-md text-on-surface font-bold">
                        Mai Lan, 24
                      </span>
                      <span className="material-symbols-outlined text-[17px] text-tertiary">
                        verified
                      </span>
                      <span className="bg-primary text-on-primary font-label-sm text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                        VIP Gold
                      </span>
                    </div>

                    <div className="relative mt-0.5">
                      <button
                        type="button"
                        onClick={() => setPrivacyMenuOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold hover:bg-primary-fixed transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px] text-primary">
                          {selectedPrivacy.icon}
                        </span>
                        <span>{selectedPrivacy.label}</span>
                        <span className="material-symbols-outlined text-[14px]">
                          arrow_drop_down
                        </span>
                      </button>

                      {privacyMenuOpen && (
                        <div className="absolute left-0 top-full mt-1.5 w-56 bg-surface-container-lowest rounded-lg shadow-xl p-1.5 z-30 flex flex-col gap-1 border border-outline-variant/40">
                          {PRIVACY_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setPrivacy(opt.value);
                                setPrivacyMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-1.5 rounded-md hover:bg-secondary-container flex items-center gap-2 text-on-surface font-label-md text-label-md"
                            >
                              <span className="material-symbols-outlined text-[16px] text-primary">
                                {opt.icon}
                              </span>
                              <div>
                                <p className="font-semibold leading-tight">{opt.label}</p>
                                <p className="font-body-sm text-[10px] text-secondary">
                                  {opt.desc}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-1.5 text-secondary font-label-sm text-label-sm bg-surface-container-lowest px-3 py-1 rounded-full shadow-sm">
                  <span className="material-symbols-outlined text-[16px] text-tertiary">
                    health_and_safety
                  </span>
                  <span>Hồ sơ đã được bảo vệ</span>
                </div>
              </div>

              <div className="relative flex flex-col bg-surface-container-low/40 rounded-lg p-space-md focus-within:bg-surface-container-lowest focus-within:shadow-[0_2px_12px_rgba(184,50,83,0.1)] transition-all">
                <textarea
                  id="postContent"
                  name="noi_dung"
                  maxLength={2000}
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Mai Lan ơi, bạn đang nghĩ gì thế? Chia sẻ một khoảnh khắc ấm áp hôm nay..."
                  className="w-full bg-transparent font-body-lg text-body-lg text-on-surface placeholder:text-secondary focus:outline-none resize-none leading-relaxed"
                />
                <div className="flex items-center justify-between pt-space-xs mt-space-xs">
                  <div className="flex items-center gap-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="font-label-sm text-label-sm text-primary font-medium">
                      Đang soạn thảo tương tác cao
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm text-secondary">
                    {content.length} / 2000 ký tự
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                {showMusic && (
                  <div className="group flex items-center gap-2.5 bg-surface-container-high/80 hover:bg-secondary-container px-3 py-1.5 rounded-full transition-all">
                    <div className="w-5 h-5 rounded-full bg-[#1DB954] flex items-center justify-center text-white shrink-0">
                      <span className="material-symbols-outlined text-[15px]">
                        graphic_eq
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm font-bold text-on-surface leading-tight">
                        Until I Found You – Stephen Sanchez
                      </span>
                      <span className="font-body-sm text-[10px] text-secondary leading-tight">
                        Giai điệu lãng mạn • Spotify Preview
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMusic(false)}
                      className="w-4 h-4 rounded-full bg-surface-container-lowest text-secondary hover:text-primary flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[12px]">close</span>
                    </button>
                  </div>
                )}
                {showLocation && (
                  <div className="flex items-center gap-1.5 bg-secondary-container text-on-secondary-container px-3 py-1.5 rounded-full font-label-sm text-label-sm font-semibold">
                    <span className="material-symbols-outlined text-[15px] text-primary">
                      location_on
                    </span>
                    <span>Đà Nẵng, Việt Nam</span>
                    <button
                      type="button"
                      onClick={() => setShowLocation(false)}
                      className="w-4 h-4 rounded-full bg-surface-container-lowest text-secondary hover:text-primary flex items-center justify-center ml-0.5 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[12px]">close</span>
                    </button>
                  </div>
                )}
                {showMood && (
                  <div className="flex items-center gap-1.5 bg-primary-fixed text-on-primary-fixed-variant px-3 py-1.5 rounded-full font-label-sm text-label-sm font-semibold">
                    <span>✨ Thảnh thơi, muốn trò chuyện</span>
                    <button
                      type="button"
                      onClick={() => setShowMood(false)}
                      className="w-4 h-4 rounded-full bg-surface-container-lowest text-secondary hover:text-primary flex items-center justify-center ml-0.5 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[12px]">close</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-surface font-semibold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      collections
                    </span>
                    Hình ảnh đính kèm ({photos.length}/4)
                  </span>
                  <span className="font-body-sm text-[11px] text-secondary">
                    Đã tối ưu hóa màu sắc tự nhiên
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative group rounded-lg overflow-hidden h-32 bg-surface-container shadow-sm"
                    >
                      <img
                        alt={photo.tag}
                        src={photo.url}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                        }
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 hover:bg-primary text-white flex items-center justify-center transition-colors shadow"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          close
                        </span>
                      </button>
                      <div className="absolute bottom-1.5 left-2 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full text-white font-label-sm text-[10px]">
                        {photo.tag}
                      </div>
                    </div>
                  ))}
                  <label className="rounded-lg h-32 bg-secondary-container/40 hover:bg-secondary-container/80 flex flex-col items-center justify-center text-center p-2 cursor-pointer transition-all group">
                    <div className="w-9 h-9 rounded-full bg-surface-container-lowest text-primary group-hover:bg-primary group-hover:text-on-primary flex items-center justify-center shadow-sm mb-1.5 transition-all">
                      <span className="material-symbols-outlined text-[20px]">
                        add_photo_alternate
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-primary font-bold">
                      Thêm ảnh / video
                    </span>
                    <span className="font-body-sm text-[10px] text-secondary mt-0.5">
                      Tối đa 5MB
                    </span>
                    <input
                      name="hinh_anh"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      type="file"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-secondary-container/40 p-space-sm rounded-lg flex items-center justify-between">
                <span className="font-label-md text-label-md text-on-surface font-semibold pl-1">
                  Thêm vào khoảnh khắc:
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowMood(true)}
                    title="Cảm xúc & Hoạt động"
                    className="w-9 h-9 rounded-full hover:bg-surface-container-lowest text-[#e68a00] flex items-center justify-center transition-all"
                  >
                    <span className="material-symbols-outlined text-[22px]">mood</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLocation(true)}
                    title="Gắn thẻ địa điểm"
                    className="w-9 h-9 rounded-full hover:bg-surface-container-lowest text-[#d93838] flex items-center justify-center transition-all"
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      pin_drop
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMusic(true)}
                    title="Giai điệu âm nhạc Spotify"
                    className="w-9 h-9 rounded-full hover:bg-surface-container-lowest text-[#0f9d58] flex items-center justify-center transition-all"
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      music_note
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="px-space-lg py-space-sm bg-surface-container-low/60 flex flex-col sm:flex-row items-center justify-between gap-space-sm">
              <div className="flex items-center gap-2 text-secondary font-body-sm text-[11px]">
                <span className="material-symbols-outlined text-[16px] text-tertiary shrink-0">
                  verified_user
                </span>
                <span>Nội dung được quét bảo vệ tự động bằng AI Amoura 3.0</span>
              </div>
              <div className="flex items-center gap-space-sm w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => router.push("/trang-chu")}
                  className="px-5 py-2.5 rounded-full font-label-md text-label-md text-secondary hover:bg-surface-container-high transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-2.5 rounded-full font-label-md text-label-md text-on-primary bg-primary hover:bg-primary-container shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  <span>{isSubmitting ? "Đang tải lên..." : "Đăng khoảnh khắc"}</span>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
