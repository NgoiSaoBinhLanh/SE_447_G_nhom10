"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { io, type Socket } from "socket.io-client";
import {
  ApiClientError,
  apiFetch,
  DEFAULT_AVATAR_URL,
  getAccessToken,
  getStoredUser,
  REALTIME_BASE_URL,
  resolveMediaUrl,
  updateStoredUser,
  uploadMedia,
  type StoredUser,
} from "@/lib/api";

interface Message {
  id: number;
  sender: "me" | "them";
  text?: string;
  time: string;
  loaiTinNhan?: string;
  trangThai?: string;
  isImage?: boolean;
  imageUrl?: string;
  imageCaption?: string;
  failed?: boolean;
  retryPayload?: {
    matchId: number;
    partnerId?: number;
    loaiTinNhan: string;
    noiDung?: string;
    idChuDe?: number;
    idDiaDiem?: number;
  };
}

interface MatchConversation {
  matchId: number;
  partnerId: number;
  partnerName: string;
  partnerAge: number;
  partnerAvatar: string | null;
  partnerKyc: string;
  partnerMbti: string | null;
  soNgayChuoi: number;
}

interface IcebreakerItem {
  id: number;
  phanLoai: string;
  noiDung: string;
}

interface DatePlaceItem {
  id: number;
  tenDiaDiem: string;
  diaChi: string;
  hinhAnh: string | null;
  linkMap: string | null;
}

interface GiftItem {
  id: number;
  tenVatPham: string;
  giaXu: number;
  hinhAnh: string | null;
  hieuUngDong: string | null;
}

const PENDING_STORAGE_KEY = "amoura_pending_msgs";

export default function NhanTinPage() {
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [myUserId, setMyUserId] = useState<number | null>(null);
  const [matches, setMatches] = useState<MatchConversation[]>([]);
  const [activeMatchId, setActiveMatchId] = useState<number | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<number[]>([]);
  const [activePartner, setActivePartner] = useState("Minh Thư");
  const [inboxTab, setInboxTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [inputText, setInputText] = useState("");
  const [icebreakers, setIcebreakers] = useState<IcebreakerItem[]>([]);
  const [iceIdx, setIceIdx] = useState(0);
  const [datePlaces, setDatePlaces] = useState<DatePlaceItem[]>([]);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [giftAnimationText, setGiftAnimationText] = useState<string | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [activeCallId, setActiveCallId] = useState<number | null>(null);
  const [incomingCall, setIncomingCall] = useState<{
    matchId: number;
    callId?: number;
    callerId: number;
    callerName?: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "them",
      text: "Chào bạn! Hãy đăng nhập hoặc chọn một cuộc trò chuyện để nhắn tin thời gian thực qua Socket.IO ✨",
      time: "14:25",
    },
  ]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const activeMatch = matches.find((m) => m.matchId === activeMatchId) || null;
  const activePartnerOnline = activeMatch
    ? onlineUserIds.includes(activeMatch.partnerId)
    : true;

  const mapServerMsg = useCallback(
    (m: {
      id: number;
      idNguoiGui: number;
      noiDung: string | null;
      loaiTinNhan: string;
      trangThai: string;
      thoiGianGui: string;
    }): Message => {
      const isMe = myUserId !== null && m.idNguoiGui === myUserId;
      const isImg = m.loaiTinNhan === "IMAGE";
      return {
        id: m.id,
        sender: isMe ? "me" : "them",
        text: isImg ? undefined : m.noiDung || "",
        isImage: isImg,
        imageUrl: isImg ? resolveMediaUrl(m.noiDung) || m.noiDung || "" : undefined,
        imageCaption: isImg ? "Hình ảnh đính kèm" : undefined,
        loaiTinNhan: m.loaiTinNhan,
        trangThai: m.trangThai,
        time: new Date(m.thoiGianGui).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    },
    [myUserId]
  );

  const loadMessages = useCallback(
    async (matchId: number) => {
      try {
        const list = await apiFetch<
          Array<{
            id: number;
            idNguoiGui: number;
            noiDung: string | null;
            loaiTinNhan: string;
            trangThai: string;
            thoiGianGui: string;
          }>
        >(`/chat/${matchId}/messages`);
        setMessages(list.map(mapServerMsg));
        socketRef.current?.emit("chat:join", { matchId });
      } catch {
        // ignore if unauthenticated
      }
    },
    [mapServerMsg]
  );

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setMyUserId(user.id);
      setCurrentUser(user);
    }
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
          setCurrentUser(getStoredUser());
        })
        .catch(() => {});
    }

    const params = new URLSearchParams(window.location.search);
    const requestedMatchId = Number(params.get("matchId") || "0");
    if (params.get("mode") === "video") {
      setIsVideoModalOpen(true);
    }

    Promise.all([
      apiFetch<MatchConversation[]>("/matches"),
      apiFetch<IcebreakerItem[]>("/chat/icebreakers"),
      apiFetch<DatePlaceItem[]>("/chat/date-places"),
      apiFetch<GiftItem[]>("/chat/gifts"),
    ])
      .then(([matchList, ibs, places, giftList]) => {
        setMatches(matchList);
        setIcebreakers(ibs);
        setDatePlaces(places);
        setGifts(giftList);
        if (matchList.length > 0) {
          const chosen =
            matchList.find((m) => m.matchId === requestedMatchId) || matchList[0];
          setActiveMatchId(chosen.matchId);
          setActivePartner(chosen.partnerName);
        }
      })
      .catch(() => {
        // Keep static preview when unauthenticated
      });
  }, []);

  useEffect(() => {
    if (activeMatchId) {
      void loadMessages(activeMatchId);
    }
  }, [activeMatchId, loadMessages]);

  // Socket.IO connection
  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    const socket = io(REALTIME_BASE_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("presence:update", (payload: { onlineUserIds?: number[] }) => {
      if (payload.onlineUserIds) setOnlineUserIds(payload.onlineUserIds);
    });

    socket.on("chat:message", (msg) => {
      if (msg.idTuongHop === activeMatchId) {
        setMessages((prev) => {
          if (prev.some((p) => p.id === msg.id)) return prev;
          return [...prev, mapServerMsg(msg)];
        });
      }
    });

    socket.on("chat:gift:received", (payload) => {
      if (payload.message?.idTuongHop === activeMatchId) {
        setMessages((prev) => {
          if (prev.some((p) => p.id === payload.message.id)) return prev;
          return [...prev, mapServerMsg(payload.message)];
        });
        setGiftAnimationText(`🎁 ${payload.giftName || "Quà tặng Amoura"}`);
        setTimeout(() => setGiftAnimationText(null), 3500);
      }
    });

    socket.on("video:incoming", (payload) => {
      setIncomingCall(payload);
    });

    socket.on("video:ended", () => {
      setIsVideoModalOpen(false);
      showToast("Cuộc gọi Video đã kết thúc");
    });

    const handleForceDisconnect = () => {
      socket.disconnect();
    };
    window.addEventListener("amoura:disconnect-socket", handleForceDisconnect);

    return () => {
      window.removeEventListener("amoura:disconnect-socket", handleForceDisconnect);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [activeMatchId, mapServerMsg, showToast]);

  const queueFailedMessage = (
    payload: NonNullable<Message["retryPayload"]>,
    localId: number
  ) => {
    try {
      const existing = JSON.parse(localStorage.getItem(PENDING_STORAGE_KEY) || "[]");
      existing.push({ localId, ...payload });
      localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(existing));
    } catch {
      // ignore storage errors
    }
  };

  const handleSendMessage = async (
    textToSend?: string,
    opts?: { loaiTinNhan?: string; idChuDe?: number; idDiaDiem?: number }
  ) => {
    const text = (textToSend ?? inputText).trim();
    const loaiTinNhan = opts?.loaiTinNhan || "TEXT";
    if (!text && !opts?.idChuDe && !opts?.idDiaDiem) return;
    if (!textToSend) setInputText("");

    if (!activeMatchId) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), sender: "me", text, time: "Vừa xong" },
      ]);
      return;
    }

    const payload = {
      matchId: activeMatchId,
      partnerId: activeMatch?.partnerId,
      loaiTinNhan,
      noiDung: text,
      idChuDe: opts?.idChuDe,
      idDiaDiem: opts?.idDiaDiem,
    };

    const socket = socketRef.current;
    if (socket && socket.connected) {
      socket.emit(
        "chat:send",
        payload,
        (ack: { ok: boolean; message?: Parameters<typeof mapServerMsg>[0]; delivery?: string; error?: string }) => {
          if (ack?.ok && ack.message) {
            setMessages((prev) => {
              if (prev.some((p) => p.id === ack.message!.id)) return prev;
              return [...prev, { ...mapServerMsg(ack.message!), trangThai: ack.delivery || "SENT" }];
            });
          } else {
            const failId = Date.now();
            queueFailedMessage(payload, failId);
            setMessages((prev) => [
              ...prev,
              {
                id: failId,
                sender: "me",
                text,
                time: "Lỗi kết nối",
                failed: true,
                retryPayload: payload,
              },
            ]);
          }
        }
      );
      return;
    }

    // Fallback to REST or queue offline retry (ActivityDiagram 10_image10.png)
    try {
      const saved = await apiFetch<Parameters<typeof mapServerMsg>[0]>(
        `/chat/${activeMatchId}/messages`,
        {
          method: "POST",
          body: JSON.stringify({
            loaiTinNhan,
            noiDung: text,
            idChuDe: opts?.idChuDe,
            idDiaDiem: opts?.idDiaDiem,
          }),
        }
      );
      setMessages((prev) => [...prev, mapServerMsg(saved)]);
    } catch {
      const failId = Date.now();
      queueFailedMessage(payload, failId);
      setMessages((prev) => [
        ...prev,
        {
          id: failId,
          sender: "me",
          text,
          time: "Mất kết nối",
          failed: true,
          retryPayload: payload,
        },
      ]);
      showToast("Mất kết nối mạng! Tin nhắn được lưu tạm để gửi lại (Retry).");
    }
  };

  const handleRetryMessage = async (msg: Message) => {
    if (!msg.retryPayload) return;
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
    await handleSendMessage(msg.retryPayload.noiDung, {
      loaiTinNhan: msg.retryPayload.loaiTinNhan,
      idChuDe: msg.retryPayload.idChuDe,
      idDiaDiem: msg.retryPayload.idDiaDiem,
    });
  };

  const handleUploadChatImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadMedia(file, "chat");
      await handleSendMessage(url, { loaiTinNhan: "IMAGE" });
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Tải ảnh thất bại.");
    }
  };

  const handleSendGift = async (gift: GiftItem) => {
    if (!activeMatchId) {
      showToast("Vui lòng chọn một cặp tương hợp để tặng quà.");
      return;
    }
    try {
      const res = await apiFetch<{
        message: Parameters<typeof mapServerMsg>[0];
        soDuXu: number;
        giftName: string;
      }>(`/chat/${activeMatchId}/gifts`, {
        method: "POST",
        body: JSON.stringify({ giftId: gift.id }),
      });
      updateStoredUser({ soDuXu: res.soDuXu });
      window.dispatchEvent(new CustomEvent("amoura:auth-updated"));
      setMessages((prev) => [...prev, mapServerMsg(res.message)]);
      setGiftModalOpen(false);
      setGiftAnimationText(`🎁 Đã tặng ${res.giftName}!`);
      setTimeout(() => setGiftAnimationText(null), 3500);
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Không thể tặng quà. Vui lòng kiểm tra số dư Xu!"
      );
    }
  };

  const startVideoCall = async () => {
    setIsVideoModalOpen(true);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      }
    } catch {
      // Allow UI call simulation if browser has no camera
    }
    if (activeMatchId && activeMatch) {
      try {
        const call = await apiFetch<{ id: number }>("/video/calls", {
          method: "POST",
          body: JSON.stringify({ idTuongHop: activeMatchId }),
        });
        setActiveCallId(call.id);
        socketRef.current?.emit("video:invite", {
          matchId: activeMatchId,
          partnerId: activeMatch.partnerId,
          callId: call.id,
          callerName: getStoredUser()?.hoTen || "Bạn",
        });
      } catch {
        // Ignore if unauthenticated
      }
    }
  };

  const endVideoCall = async () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    peerRef.current?.close();
    peerRef.current = null;
    setIsVideoModalOpen(false);
    if (activeCallId) {
      try {
        await apiFetch(`/video/calls/${activeCallId}`, {
          method: "PATCH",
          body: JSON.stringify({ trangThai: "COMPLETED" }),
        });
      } catch {
        // ignore
      }
      setActiveCallId(null);
    }
    if (activeMatchId && activeMatch) {
      socketRef.current?.emit("video:end", {
        matchId: activeMatchId,
        partnerId: activeMatch.partnerId,
        callId: activeCallId,
      });
    }
  };

  const handleUnmatch = async () => {
    if (!activeMatch) return;
    try {
      await apiFetch(`/matches/${activeMatch.matchId}`, { method: "DELETE" });
      const next = matches.filter((m) => m.matchId !== activeMatch.matchId);
      setMatches(next);
      setActiveMatchId(next[0]?.matchId || null);
      setActivePartner(next[0]?.partnerName || "Amoura");
      showToast(`Đã hủy tương hợp với ${activeMatch.partnerName}`);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể hủy tương hợp");
    }
  };

  const handleReportPartner = async () => {
    if (!activeMatch) return;
    try {
      await apiFetch("/reports", {
        method: "POST",
        body: JSON.stringify({
          loaiDoiTuong: "USER",
          idDoiTuongViPham: activeMatch.partnerId,
          lyDo: "Báo cáo hành vi không phù hợp trong cuộc trò chuyện",
        }),
      });
      showToast("Đã gửi báo cáo vi phạm tới Quản trị viên!");
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể gửi báo cáo");
    }
  };

  const currentIcebreaker =
    icebreakers.length > 0
      ? icebreakers[iceIdx % icebreakers.length]
      : {
          id: 1,
          phanLoai: "Lãng mạn",
          noiDung:
            "Nếu cuối tuần này mình đi cà phê, bạn thích rooftop ngắm hoàng hôn hay quán sân vườn yên tĩnh?",
        };

  return (
    <div className="bg-[#F8F3F4] text-slate-800 font-sans antialiased overflow-hidden h-screen flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 px-4 py-2.5 rounded-full bg-brand-600 text-white shadow-xl text-sm font-semibold flex items-center gap-2 animate-bounce">
          <i className="fa-solid fa-heart text-white text-sm"></i>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Gift Floating Animation Banner (UC18) */}
      {giftAnimationText && (
        <div className="fixed inset-x-0 top-20 z-50 flex justify-center pointer-events-none">
          <div className="px-6 py-3 rounded-full bg-gradient-to-r from-brand-600 to-rose-500 text-white font-bold shadow-2xl animate-bounce">
            {giftAnimationText}
          </div>
        </div>
      )}

      {/* Incoming Video Call Prompt (UC20) */}
      {incomingCall && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-white border border-rose-200 rounded-2xl p-4 shadow-2xl flex items-center gap-4">
          <span className="text-xs font-bold text-slate-800">
            📹 {incomingCall.callerName || "Đối phương"} đang gọi Video cho bạn...
          </span>
          <button
            type="button"
            onClick={() => {
              setActiveMatchId(incomingCall.matchId);
              setActiveCallId(incomingCall.callId || null);
              setIncomingCall(null);
              void startVideoCall();
            }}
            className="px-3.5 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-bold cursor-pointer"
          >
            Nhận cuộc gọi
          </button>
          <button
            type="button"
            onClick={() => {
              socketRef.current?.emit("video:reject", {
                matchId: incomingCall.matchId,
                partnerId: incomingCall.callerId,
                callId: incomingCall.callId,
              });
              setIncomingCall(null);
            }}
            className="px-3.5 py-1.5 rounded-full bg-rose-100 text-brand-700 text-xs font-bold cursor-pointer"
          >
            Từ chối
          </button>
        </div>
      )}

      {/* Video Call Modal (UC20 WebRTC) */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full text-center flex flex-col items-center">
            <div className="relative mb-4 w-full">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-48 rounded-2xl bg-slate-900 object-cover"
              />
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-24 h-24 rounded-xl bg-slate-800 object-cover absolute bottom-2 right-2 border-2 border-white"
              />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Đang gọi Video HD an toàn...</h3>
            <p className="text-xs text-slate-500 mt-1">
              Kết nối WebRTC P2P mã hóa đầu cuối với {activePartner}
            </p>
            <div className="flex items-center gap-4 mt-6">
              <button
                onClick={endVideoCall}
                className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                title="Dừng cuộc gọi"
              >
                <i className="fa-solid fa-phone-slash"></i>
              </button>
              <button
                onClick={() => setGiftModalOpen(true)}
                className="w-12 h-12 rounded-full bg-rose-100 hover:bg-rose-200 text-brand-600 flex items-center justify-center transition cursor-pointer"
                title="Tặng quà trong cuộc gọi"
              >
                <i className="fa-solid fa-gift"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gift Picker Modal (UC18) */}
      {giftModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800">
                Tặng quà cho {activePartner}
              </h3>
              <button
                type="button"
                onClick={() => setGiftModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {gifts.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSendGift(g)}
                  className="p-3 rounded-2xl border border-rose-100 bg-rose-50/40 hover:bg-rose-50 text-left space-y-1 cursor-pointer transition"
                >
                  <p className="text-xs font-bold text-slate-800">{g.tenVatPham}</p>
                  <p className="text-xs font-extrabold text-brand-600">{g.giaXu} Xu</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BEGIN: MainAppLayout */}
      <div className="flex-1 flex overflow-hidden w-full">
        {/* BEGIN: LeftNavigationSidebar */}
        <aside
          className="w-20 bg-white border-r border-rose-100 flex flex-col justify-between shrink-0 shadow-sm z-20 items-center py-4"
          data-purpose="left-navigation-taskbar"
        >
          {/* Compact Heart Logo */}
          <div className="flex flex-col items-center pb-3">
            <Link
              href="/trang-chu"
              title="Amoura CupidConnect"
              className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-rose-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 hover:scale-105 transition"
            >
              <i className="fa-solid fa-heart text-xl"></i>
            </Link>
          </div>

          {/* Main Navigation Icon Rail */}
          <nav className="flex-1 px-2 py-2 space-y-2 flex flex-col items-center overflow-y-auto scrollbar-none w-full">
            <Link
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative"
              href="/trang-chu"
              title="Trang chủ"
            >
              <i className="fa-solid fa-house-chimney text-base group-hover:text-brand-600"></i>
            </Link>
            <Link
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative"
              href="/trang-chu"
              title="Bảng tin tương tác"
            >
              <i className="fa-solid fa-newspaper text-base group-hover:text-brand-600"></i>
            </Link>
            <Link
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative"
              href="/tim-kiem"
              title="Khám phá & Ghép đôi"
            >
              <i className="fa-solid fa-wand-magic-sparkles text-base"></i>
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-600"></span>
            </Link>
            <Link
              className="w-11 h-11 flex items-center justify-center bg-brand-600 text-white rounded-xl shadow-sm shadow-brand-600/20 transition group relative"
              href="/nhan-tin"
              title="Hộp thư & Trò chuyện"
            >
              <i className="fa-solid fa-message text-base"></i>
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-xs">
                5
              </span>
            </Link>
            <button
              onClick={() => setIsVideoModalOpen(true)}
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative cursor-pointer"
              title="Video Call"
            >
              <i className="fa-solid fa-video text-base group-hover:text-brand-600"></i>
              <span className="absolute -top-1 -right-1 text-[8px] bg-rose-100 text-brand-600 px-1 py-0.5 rounded font-bold">
                HD
              </span>
            </button>
            <Link
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative"
              href="/tim-kiem"
              title="Trắc nghiệm tần số"
            >
              <i className="fa-solid fa-wave-square text-base group-hover:text-brand-600"></i>
            </Link>
            <div className="w-8 h-px bg-rose-100/80 my-2"></div>
            <Link
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative"
              href="/"
              title="Trung tâm an toàn"
            >
              <i className="fa-solid fa-shield-heart text-base group-hover:text-brand-600"></i>
            </Link>
            <Link
              className="w-11 h-11 flex items-center justify-center text-slate-500 rounded-xl hover:bg-rose-50/70 hover:text-brand-600 transition group relative"
              href="/ho-so"
              title="Cài đặt bảo mật"
            >
              <i className="fa-solid fa-gear text-base group-hover:text-brand-600"></i>
            </Link>
          </nav>

          {/* Bottom User Profile Icon (Mai Lan) */}
          <div className="pt-3 border-t border-rose-100 flex flex-col items-center space-y-2 w-full">
            <button
              onClick={() => showToast("Bạn không có thông báo vi phạm nào")}
              className="relative p-1.5 text-slate-400 hover:text-brand-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              title="Thông báo"
            >
              <i className="fa-regular fa-bell text-base"></i>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-600 rounded-full"></span>
            </button>
            <Link
              href="/ho-so"
              className="relative cursor-pointer"
              title={currentUser?.hoTen || "Hồ sơ cá nhân"}
            >
              <img
                alt={currentUser?.hoTen || "Avatar"}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/30"
                src={resolveMediaUrl(currentUser?.anhDaiDien) || DEFAULT_AVATAR_URL}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_AVATAR_URL;
                }}
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
            </Link>
          </div>
        </aside>

        {/* BEGIN: Column 1 Inbox List */}
        <section
          className="w-72 bg-white border-r border-rose-100 flex flex-col shrink-0"
          data-purpose="inbox-column"
        >
          {/* Header */}
          <div className="p-4 pb-2 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-800">Hộp thư</h2>
              <span className="w-5 h-5 bg-brand-600 text-white rounded-full text-[11px] font-semibold flex items-center justify-center">
                5
              </span>
            </div>
            <button
              onClick={() => showToast("Đã áp dụng bộ lọc tin nhắn tương thích")}
              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-rose-50 transition cursor-pointer"
              title="Bộ lọc &amp; Tùy chọn"
            >
              <i className="fa-solid fa-sliders text-sm"></i>
            </button>
          </div>

          {/* Search Bar */}
          <div className="px-4 py-1.5">
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:bg-white transition"
                placeholder="Tìm bạn ghép đôi, tin nhắn..."
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="px-4 py-2 flex items-center space-x-1.5">
            <button
              onClick={() => setInboxTab("all")}
              className={`px-3 py-1 text-xs font-semibold rounded-full shadow-xs cursor-pointer ${
                inboxTab === "all"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setInboxTab("unread")}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition cursor-pointer ${
                inboxTab === "unread"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Chưa đọc (3)
            </button>
            <button
              onClick={() => setInboxTab("matched")}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition cursor-pointer ${
                inboxTab === "matched"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Mới ghép (2)
            </button>
          </div>

          {/* Online Stories */}
          <div className="px-4 pt-2 pb-1">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              Trực tuyến cùng bạn
            </p>
            <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-none">
              <div
                onClick={() => setActivePartner("Minh Thư")}
                className="flex flex-col items-center shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  <div className="p-0.5 rounded-full bg-gradient-to-tr from-brand-600 to-rose-300">
                    <img
                      alt="Minh Thư"
                      className="w-11 h-11 rounded-full object-cover border-2 border-white"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnry7BoUZXzltBeFGCQgTQwk85eWYdIlX7a07IsZB-PZeekUXGuPv_LpYKuWrlw2P_MI97Um0CwqsLyZh-v86ftozpjhaEYPWquSXcFJJz3ooeAEiGP_TNmpXDhzVMzSHOjdbQNI_60pS97J6G5S4pYHuWP1TetFqGQJ8sB1V0X-TvPHuaStfqhj8P_fZjuSicMuiWQo9QaTg47Me1f67FopoWpY2zYRllvr95"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                <span className="text-[11px] font-semibold text-brand-600 mt-1">Minh Thư</span>
                <span className="text-[9px] text-rose-500 bg-rose-50 px-1 rounded font-medium mt-0.5">
                  98%
                </span>
              </div>

              <div
                onClick={() => setActivePartner("Linh Đan")}
                className="flex flex-col items-center shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  <div className="p-0.5 rounded-full bg-slate-200">
                    <img
                      alt="Linh Đan"
                      className="w-11 h-11 rounded-full object-cover border-2 border-white"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAcA2jb-8THOtRN5XK2Sxl8tL6YspEMLYoDjL2N5qFBBnkK75C5XZqbHYon7Gad11ecGClKH51mLzLp41rJqo8rUJhx7Ty6OLilJp0to_GGsebkWAdROoeUNFk7OHBKt86tubjmPz-_Qkc-1eDWfrhcYpdmiaJPR74GiA-ZKRtHGDboBUu70PLPiJPb9CTDck_WTTvkqxeRqApo9TL4OuTev2eMTf-VjWgyByq7"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                <span className="text-[11px] font-medium text-slate-600 mt-1">Linh Đan</span>
                <span className="text-[9px] text-slate-500 bg-slate-100 px-1 rounded font-medium mt-0.5">
                  94%
                </span>
              </div>

              <div
                onClick={() => setActivePartner("Hoàng Nam")}
                className="flex flex-col items-center shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  <div className="p-0.5 rounded-full bg-slate-200">
                    <img
                      alt="H. Nam"
                      className="w-11 h-11 rounded-full object-cover border-2 border-white"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCyWkSoANMz0zEh2CFxalRrnpqT7OgQsEYTYPkFHme2921K-laD2abZNNJFnQxoCqRD4YupyISaxtB_np0kF3k61jgKyc_e7VhEbcZw4yXDwstS-nE7mwQ3nMianwn9B0F4NsaMvyQGj4-OCZM22cT1PZgwaqzfxd2-9fXMnEXA6OkWz62097MCXDIRa-TRhQHVFCm3nFCwR-jWcwij2NPxUoiT_kBhlvbWGFTn"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                <span className="text-[11px] font-medium text-slate-600 mt-1">H. Nam</span>
                <span className="text-[9px] text-slate-500 bg-slate-100 px-1 rounded font-medium mt-0.5">
                  89%
                </span>
              </div>

              <div
                onClick={() => setActivePartner("Khánh Vy")}
                className="flex flex-col items-center shrink-0 cursor-pointer group"
              >
                <div className="relative">
                  <div className="p-0.5 rounded-full bg-slate-200">
                    <img
                      alt="Khánh Vy"
                      className="w-11 h-11 rounded-full object-cover border-2 border-white"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAV7ViT0TwQzRu_ji3e_zWNBEiy5zzqNIb-YKabLuAfP_rTwFZRL-gVbK05Yp-OWzPr7frkHpLIsLq7gKxHTSazXikx4PBWXCkHiPyL6NNlgt0st4HVE7EfQ3vf-R1SYRGB3svVyR8c0gFHS4_xAHtEljEIJzFsd_0rWDG-_RJU9d1KkthA0nnhhCsflFsFR7ImkPoSh81QY83cw3d1e8ZyDu77ItsL-Op4fDME"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                </div>
                <span className="text-[11px] font-medium text-slate-600 mt-1">Khánh Vy</span>
                <span className="text-[9px] text-slate-500 bg-slate-100 px-1 rounded font-medium mt-0.5">
                  92%
                </span>
              </div>
            </div>
          </div>

          {/* Conversation List (Real Matches + Streak) */}
          <div className="flex-1 overflow-y-auto px-2 space-y-1">
            {matches.length > 0 ? (
              matches
                .filter(
                  (m) =>
                    !searchTerm.trim() ||
                    m.partnerName.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((m) => {
                  const isActive = m.matchId === activeMatchId;
                  const isOnline = onlineUserIds.includes(m.partnerId);
                  return (
                    <div
                      key={m.matchId}
                      onClick={() => {
                        setActiveMatchId(m.matchId);
                        setActivePartner(m.partnerName);
                      }}
                      className={`flex items-center p-2.5 rounded-2xl cursor-pointer transition ${
                        isActive
                          ? "bg-rose-50/90 border border-rose-200/80"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="relative shrink-0 mr-3">
                        <img
                          alt={m.partnerName}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-500/40"
                          src={resolveMediaUrl(m.partnerAvatar) || DEFAULT_AVATAR_URL}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_AVATAR_URL;
                          }}
                        />
                        <span
                          className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-white rounded-full ${
                            isOnline ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                        ></span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <h3 className="text-xs font-bold text-slate-800 truncate">
                            {m.partnerName}, {m.partnerAge}
                          </h3>
                          <span className="text-[10px] text-amber-600 font-bold">
                            🔥 {m.soNgayChuoi}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">
                          {m.partnerMbti ? `${m.partnerMbti} • ` : ""}
                          {isOnline ? "Đang trực tuyến" : "Ngoại tuyến"}
                        </p>
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="p-4 text-center text-xs text-slate-500">
                Đăng nhập để xem danh sách tương hợp thật của bạn.
              </div>
            )}
          </div>

          {/* Encryption Security Footer */}
          <div className="p-3 border-t border-rose-100/70 text-center bg-white">
            <p className="text-[10px] text-rose-400 flex items-center justify-center font-medium">
              <i className="fa-solid fa-lock text-[9px] mr-1.5 text-rose-400"></i>
              Mã hóa đầu cuối 256-bit an toàn
            </p>
          </div>
        </section>

        {/* BEGIN: Column 2 Main Chat Area */}
        <main
          className="flex-1 bg-white flex flex-col overflow-hidden min-w-0"
          data-purpose="active-chat-container"
        >
          {/* Top Chat Header */}
          <header className="h-16 border-b border-rose-100 px-5 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-md">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img
                  alt={activePartner}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-rose-200"
                  src={resolveMediaUrl(activeMatch?.partnerAvatar) || DEFAULT_AVATAR_URL}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR_URL;
                  }}
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-sm font-bold text-slate-800">
                    {activePartner}{activeMatch ? `, ${activeMatch.partnerAge}` : ""}
                  </h2>
                  <i className="fa-solid fa-circle-check text-brand-600 text-xs"></i>
                  <span className="text-[11px] font-semibold text-brand-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                    🔥 {activeMatch?.soNgayChuoi ?? 0} ngày chuỗi
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                  <span
                    className={`flex items-center font-medium ${
                      activePartnerOnline ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full mr-1 ${
                        activePartnerOnline ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    ></span>
                    {activePartnerOnline ? "Đang trực tuyến" : "Ngoại tuyến"}
                  </span>
                  <span>•</span>
                  <span>{activeMatch?.partnerMbti || "Amoura Match"}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setGiftModalOpen(true)}
                className="flex items-center space-x-1.5 bg-rose-50 hover:bg-rose-100 text-brand-600 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer"
              >
                <i className="fa-solid fa-gift text-xs"></i>
                <span>Tặng quà</span>
              </button>
              <button
                onClick={startVideoCall}
                className="flex items-center space-x-1.5 bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm shadow-brand-600/20 transition cursor-pointer"
              >
                <i className="fa-solid fa-video text-xs"></i>
                <span>Gọi Video</span>
              </button>
              <button
                onClick={() => showToast("Đã sao chép liên kết hồ sơ của " + activePartner)}
                className="p-2 text-slate-400 hover:text-brand-600 hover:bg-rose-50 rounded-full transition cursor-pointer"
                title="Chia sẻ hồ sơ"
              >
                <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
              </button>
              <button
                onClick={() => showToast("Tính năng tùy chọn hồ sơ đang mở")}
                className="p-2 text-slate-400 hover:text-brand-600 hover:bg-rose-50 rounded-full transition cursor-pointer"
                title="Tùy chọn khác"
              >
                <i className="fa-solid fa-ellipsis-vertical text-xs"></i>
              </button>
            </div>
          </header>

          {/* Icebreaker Prompt Banner */}
          <div className="px-5 pt-3 pb-1">
            <div className="bg-rose-50/70 border border-rose-100 rounded-2xl p-2.5 px-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-full bg-rose-200/60 text-brand-600 flex items-center justify-center shrink-0">
                  <i className="fa-solid fa-sparkles text-xs"></i>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 block">
                    TRỢ LÝ PHÁ BĂNG • {currentIcebreaker.phanLoai}
                  </span>
                  <p className="text-xs text-slate-600 italic font-normal line-clamp-1">
                    &quot;{currentIcebreaker.noiDung}&quot;
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0 ml-3">
                <button
                  onClick={() =>
                    handleSendMessage(currentIcebreaker.noiDung, {
                      loaiTinNhan: "ICEBREAKER",
                      idChuDe: currentIcebreaker.id,
                    })
                  }
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
                >
                  Gửi câu này
                </button>
                <button
                  onClick={() => {
                    setIceIdx((idx) => idx + 1);
                    showToast("Đã đổi chủ đề phá băng mới");
                  }}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <i className="fa-solid fa-rotate text-xs"></i>
                </button>
              </div>
            </div>
          </div>

          {/* Messages Timeline */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div className="flex justify-center">
              <div className="inline-flex items-center space-x-1.5 bg-rose-50/80 border border-rose-100 text-slate-600 text-[11px] px-3.5 py-1.5 rounded-full font-medium shadow-2xs">
                <i className="fa-solid fa-heart text-brand-500 text-xs"></i>
                <span>
                  Hai bạn đã tương hợp vào 14:20 hôm qua với{" "}
                  <strong className="text-brand-600 font-bold">98% Tần số cảm xúc</strong>
                </span>
              </div>
            </div>

            {messages.map((m) =>
              m.sender === "them" ? (
                <div key={m.id} className="flex items-start space-x-2.5 max-w-xl">
                  <img
                    alt={activePartner}
                    className="w-7 h-7 rounded-full object-cover shrink-0 mt-1"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBiNyDU5wf94rxex-eR2BOYe_TG8c0mh72WwMAa9If7T35JmDaJQBID-nGke5Pcr_we_dRRw0AixZyB5piJ0GolgVHpDOUrDcQCeegzARhVTBZfXUM2rOj-6ct59Ops4okzhBZnCV57ZQr6Ja_12OegGodpbxkav4y11sC5aNI_c8spo2aAM59Fuhrmj_qbyGCS5Ni0R0JF_BO7DU4uOwi7GKvBt8BwRey-j5IG"
                  />
                  <div>
                    {m.isImage ? (
                      <div className="space-y-1.5 max-w-md">
                        <div className="bg-slate-100 rounded-2xl rounded-tl-sm p-2 shadow-2xs overflow-hidden">
                          <img
                            alt="Attached pic"
                            className="rounded-xl w-full h-48 object-cover"
                            src={m.imageUrl}
                          />
                          <p className="text-xs text-slate-800 p-2 pt-2.5 leading-relaxed">
                            {m.imageCaption}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-400 ml-1 block">{m.time}</span>
                      </div>
                    ) : (
                      <>
                        <div className="bg-slate-100 text-slate-800 text-xs rounded-2xl rounded-tl-sm p-3.5 leading-relaxed shadow-2xs">
                          {m.text}
                        </div>
                        <span className="text-[10px] text-slate-400 ml-1 mt-1 block">{m.time}</span>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div key={m.id} className="flex items-end justify-end space-x-2 max-w-xl ml-auto">
                  <div className="flex flex-col items-end">
                    <div className="bg-brand-600 text-white text-xs rounded-2xl rounded-tr-sm p-3.5 leading-relaxed shadow-sm">
                      {m.isImage && m.imageUrl ? (
                        <img
                          src={m.imageUrl}
                          alt="Chat"
                          className="rounded-xl max-h-48 object-cover"
                        />
                      ) : (
                        m.text
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mt-1 mr-1">
                      <span className="text-[10px] text-slate-400">{m.time}</span>
                      {m.failed && (
                        <button
                          type="button"
                          onClick={() => handleRetryMessage(m)}
                          className="text-[10px] font-bold text-rose-600 underline cursor-pointer"
                        >
                          Gửi lại (Retry)
                        </button>
                      )}
                      {!m.failed && (
                        <span className="text-[10px] text-brand-600 font-semibold">
                          {m.trangThai === "READ"
                            ? "Đã xem"
                            : m.trangThai === "DELIVERED"
                            ? "Đã nhận"
                            : "Đã gửi"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Quick Reply Prompts */}
          <div className="px-5 py-2 flex items-center space-x-2 overflow-x-auto scrollbar-none border-t border-slate-100 bg-white">
            <button
              onClick={() => handleSendMessage("✨ Mình cũng rất muốn!")}
              className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100/80 border border-amber-200/60 text-amber-900 rounded-full text-xs font-medium whitespace-nowrap transition flex items-center space-x-1.5 cursor-pointer"
            >
              <span>✨ Mình cũng rất muốn!</span>
            </button>
            <button
              onClick={() => handleSendMessage("☕ Chiều thứ Bảy này bạn rảnh không?")}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100/80 border border-rose-200/60 text-brand-700 rounded-full text-xs font-medium whitespace-nowrap transition flex items-center space-x-1.5 cursor-pointer"
            >
              <span>☕ Chiều thứ Bảy này bạn rảnh không?</span>
            </button>
            <button
              onClick={() => handleSendMessage("📸 Quán này xinh thật sự luôn á!")}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200/60 text-emerald-800 rounded-full text-xs font-medium whitespace-nowrap transition flex items-center space-x-1.5 cursor-pointer"
            >
              <span>📸 Quán này xinh thật sự luôn á!</span>
            </button>
          </div>

          {/* Message Input Box */}
          <div className="p-4 pt-1 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 px-3 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-500 focus-within:bg-white transition"
            >
              <div className="flex items-center space-x-1 text-slate-400">
                <label
                  className="p-1.5 hover:text-brand-600 transition cursor-pointer"
                  title="Gửi ảnh"
                >
                  <i className="fa-regular fa-image text-sm"></i>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadChatImage}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="p-1.5 hover:text-brand-600 transition cursor-pointer"
                  title="Tặng quà ảo"
                >
                  <i className="fa-solid fa-gift text-sm"></i>
                </button>
                <button
                  type="button"
                  onClick={() => showToast("Chọn địa điểm hẹn hò đề xuất")}
                  className="p-1.5 hover:text-brand-600 transition cursor-pointer"
                  title="Chia sẻ địa điểm hẹn hò"
                >
                  <i className="fa-regular fa-calendar text-sm"></i>
                </button>
              </div>
              <input
                className="flex-1 bg-transparent border-0 focus:ring-0 text-xs text-slate-800 placeholder:text-slate-400 py-2 outline-none"
                placeholder={`Nhập tin nhắn chân thành gửi đến ${activePartner}...`}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setInputText((prev) => prev + " 💖 ")}
                className="p-1.5 text-slate-400 hover:text-amber-500 transition cursor-pointer"
                title="Emoji"
              >
                <i className="fa-regular fa-face-smile text-base"></i>
              </button>
              <button
                type="submit"
                className="w-8 h-8 rounded-full bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center shadow-sm shadow-brand-600/30 transition shrink-0 cursor-pointer"
              >
                <i className="fa-solid fa-paper-plane text-xs"></i>
              </button>
            </form>
          </div>
        </main>

        {/* BEGIN: Column 3 Partner Match Details */}
        <aside
          className="md:w-80 bg-white border-l border-rose-100 flex flex-col shrink-0 overflow-y-auto"
          data-purpose="partner-profile-sidebar"
        >
          <div className="p-5 flex flex-col items-center text-center pb-3">
            <div className="relative mb-3">
              <div className="p-1 rounded-full ring-2 ring-rose-200">
                <img
                  alt={activePartner}
                  className="w-20 h-20 rounded-full object-cover"
                  src={resolveMediaUrl(activeMatch?.partnerAvatar) || DEFAULT_AVATAR_URL}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR_URL;
                  }}
                />
              </div>
              <span className="absolute bottom-1 right-1 w-5 h-5 bg-brand-600 text-white rounded-full flex items-center justify-center ring-2 ring-white text-[10px]">
                <i className="fa-solid fa-check"></i>
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800">
              {activePartner} <span className="font-normal text-slate-500">25</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Kiến trúc sư nội thất • Hà Nội</p>
            <div className="mt-2.5 inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-emerald-700 text-[10px] font-medium">
              <i className="fa-solid fa-shield-halved text-[9px]"></i>
              <span>Đã xác thực CCCD &amp; Video selfie KYC</span>
            </div>
          </div>

          {/* Match Frequency Breakdown Card */}
          <div className="px-5 py-2">
            <div className="bg-gradient-to-b from-rose-50/80 to-white border border-rose-100/90 rounded-2xl p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-1.5 text-brand-600 font-bold text-xs">
                  <i className="fa-solid fa-heart-pulse"></i>
                  <span>Độ đồng điệu tần số</span>
                </div>
                <span className="text-base font-extrabold text-brand-600">98%</span>
              </div>
              <div className="w-full bg-rose-200/60 h-2 rounded-full overflow-hidden mb-3">
                <div className="bg-gradient-to-r from-rose-400 to-brand-600 h-full rounded-full w-[98%]"></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-left pt-1">
                <div className="bg-white p-2.5 rounded-xl border border-rose-100">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">
                    TÌNH CẢM
                  </span>
                  <p className="text-[11px] font-bold text-slate-700 leading-snug mt-0.5">
                    Thời gian chất lượng
                  </p>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-rose-100">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">
                    GIAO TIẾP
                  </span>
                  <p className="text-[11px] font-bold text-slate-700 leading-snug mt-0.5">
                    Lắng nghe &amp; Đồng cảm
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Common Interests */}
          <div className="px-5 py-3">
            <h4 className="text-xs font-bold text-slate-800 mb-2">Sở thích tương đồng (5)</h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2.5 py-1 bg-rose-50 text-brand-700 border border-rose-200/60 rounded-lg text-[10px] font-medium">
                #ĐọcSách
              </span>
              <span className="px-2.5 py-1 bg-rose-50 text-brand-700 border border-rose-200/60 rounded-lg text-[10px] font-medium">
                #IndiePop
              </span>
              <span className="px-2.5 py-1 bg-rose-50 text-brand-700 border border-rose-200/60 rounded-lg text-[10px] font-medium">
                #TriểnLãmNghệThuật
              </span>
              <span className="px-2.5 py-1 bg-rose-50 text-brand-700 border border-rose-200/60 rounded-lg text-[10px] font-medium">
                #CàPhêMộc
              </span>
              <span className="px-2.5 py-1 bg-rose-50 text-brand-700 border border-rose-200/60 rounded-lg text-[10px] font-medium">
                #NuôiMèo
              </span>
            </div>
          </div>

          {/* Date Ideas Section */}
          <div className="px-5 py-2">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                <i className="fa-solid fa-mug-saucer text-rose-500"></i>
                <span>Ý tưởng hẹn hò cả hai</span>
              </div>
              <a className="text-[10px] text-brand-600 font-semibold hover:underline" href="#">
                Xem thêm
              </a>
            </div>
            <div className="space-y-2">
              {datePlaces.slice(0, 3).map((dp) => (
                <div
                  key={dp.id}
                  onClick={() =>
                    handleSendMessage(
                      `Gợi ý hẹn hò: ${dp.tenDiaDiem} (${dp.diaChi})`,
                      { loaiTinNhan: "DATE_PLACE", idDiaDiem: dp.id }
                    )
                  }
                  className="flex items-center p-2 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-rose-50/50 hover:border-rose-200 transition cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-lg bg-rose-100 text-brand-600 flex items-center justify-center mr-2.5 shrink-0">
                    <i className="fa-solid fa-location-dot"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 truncate group-hover:text-brand-600 transition">
                      {dp.tenDiaDiem}
                    </h5>
                    <p className="text-[10px] text-slate-500 truncate">{dp.diaChi}</p>
                    <span className="text-[10px] font-semibold text-brand-600 flex items-center mt-0.5">
                      Mời đến đây <i className="fa-solid fa-arrow-right text-[8px] ml-1"></i>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-5 pt-3 mt-auto space-y-2">
            <button
              onClick={handleReportPartner}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition cursor-pointer"
            >
              <i className="fa-regular fa-flag text-xs text-slate-400"></i>
              <span>Báo cáo hành vi không phù hợp</span>
            </button>
            <button
              onClick={handleUnmatch}
              className="w-full py-2 bg-rose-50 hover:bg-rose-100/70 border border-rose-200/60 text-brand-700 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition cursor-pointer"
            >
              <i className="fa-solid fa-heart-crack text-xs text-brand-600"></i>
              <span>Hủy tương hợp với {activePartner}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* BEGIN: BottomGlobalFooter */}
      <footer
        className="h-9 bg-white border-t border-rose-100 px-6 flex items-center justify-between text-[11px] text-slate-500 shrink-0 z-30"
        data-purpose="global-footer"
      >
        <div className="flex items-center space-x-2">
          <Link href="/trang-chu" className="text-brand-600 font-bold flex items-center">
            <i className="fa-solid fa-heart text-xs mr-1 text-brand-600"></i>
            Amoura CupidConnect
          </Link>
          <span>© 2025 Kết nối trái tim chân thành &amp; an toàn.</span>
        </div>
        <div className="flex items-center space-x-5">
          <a className="hover:text-brand-600 transition" href="#">
            Trung tâm an toàn
          </a>
          <a className="hover:text-brand-600 transition" href="#">
            Tiêu chuẩn cộng đồng
          </a>
          <a className="hover:text-brand-600 transition" href="#">
            Điều khoản
          </a>
          <a className="hover:text-brand-600 transition" href="#">
            Quyền riêng tư
          </a>
          <a className="hover:text-brand-600 transition" href="#">
            Trợ giúp
          </a>
        </div>
      </footer>
    </div>
  );
}

