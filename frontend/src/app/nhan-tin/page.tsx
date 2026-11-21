"use client";

import { useState } from "react";
import Link from "next/link";

interface Message {
  id: number;
  sender: "me" | "them";
  text?: string;
  time: string;
  isImage?: boolean;
  imageUrl?: string;
  imageCaption?: string;
}

export default function NhanTinPage() {
  const [activePartner, setActivePartner] = useState("Minh Thư");
  const [inboxTab, setInboxTab] = useState("all");
  const [inputText, setInputText] = useState("");
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "them",
      text: "Chào Mai Lan nha! Mình vừa xem qua hồ sơ của bạn, bất ngờ ghê khi chúng mình cùng có sở thích săn lùng các quán cà phê ngập tràn cây xanh và yêu mèo đến thế 🌿☕",
      time: "14:25",
    },
    {
      id: 2,
      sender: "me",
      text: "Chào Thư! Cảm ơn bạn nhé. Mình cũng ấn tượng lắm với mấy dự án thiết kế nội thất mộc mạc bạn chia sẻ trên bảng tin. Cảm giác rất yên bình và ấm áp ✨",
      time: "14:28",
    },
    {
      id: 3,
      sender: "them",
      isImage: true,
      imageUrl:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDi0fEXAdMXg47n4NVMhUGJh4_TjEuKKBrtXhfTsmbVtM2nRrkMv-WoPMapSVp6r75Kzabvu6Yb69LCFOekCHGxorkzTIqpm9F2ZXI-wj1LZ8GPlhAWTms_0vBk52jTyY6ov2yFRVcT4UD6bwLCk-79yrgoTstVkg5zpSeoXk1xGc63xEkyygn5ucQjCV2uyAAeqrRbnQ6EeBA757jkygtiiiaqo8ctWGmxhlM6",
      imageCaption:
        "Đây là góc ruột của mình ở phố cổ nè, chiều nay ghé qua mà thấy thanh thản lạ thường!",
      time: "14:30",
    },
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const newMsg: Message = {
      id: Date.now(),
      sender: "me",
      text: text,
      time: "Vừa xong",
    };

    setMessages((prev) => [...prev, newMsg]);
    if (!textToSend) setInputText("");

    // Automated romantic response simulation after 1.5s
    setTimeout(() => {
      const reply: Message = {
        id: Date.now() + 1,
        sender: "them",
        text: "Thật tuyệt vời khi được trò chuyện cùng bạn! Bạn có muốn cùng mình khám phá quán cà phê này vào cuối tuần không? ☕🌸",
        time: "Vừa xong",
      };
      setMessages((prev) => [...prev, reply]);
    }, 1500);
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

      {/* Video Call Modal Simulation */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center flex flex-col items-center">
            <div className="relative mb-4">
              <img
                alt="Minh Thư"
                className="w-24 h-24 rounded-full object-cover ring-4 ring-brand-500 animate-pulse"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTJbfoo857RVKaGywYyh3fK-1nXeYe2SyVKvDszKzkKynf7d5YPNvCcalF1AbXoUf8F5E1Y3H5LRUUwoH0kFcJDL3p1y_AgNr--EKqX6aGHwVI-wEcqoUbwRfoUawEqZ2AGzByUSdwENr1ozvUZFN4dsehh96omVS9YSd8MN6j36_IpHWWPo6CGwEGSz62JLOgc1jMHptbY7y8KNJCnTyZHmXr82Y6PHtQbZQ2"
              />
              <span className="absolute bottom-0 right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white text-xs">
                <i className="fa-solid fa-video"></i>
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-800">Đang gọi Video HD an toàn...</h3>
            <p className="text-xs text-slate-500 mt-1">
              Kết nối mã hóa đầu cuối với {activePartner}
            </p>
            <div className="flex items-center gap-4 mt-6">
              <button
                onClick={() => setIsVideoModalOpen(false)}
                className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                title="Dừng cuộc gọi"
              >
                <i className="fa-solid fa-phone-slash"></i>
              </button>
              <button
                onClick={() => {
                  showToast("Đã bật bộ lọc làm đẹp Soft Glow HD!");
                }}
                className="w-12 h-12 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer"
                title="Bật hiệu ứng Soft Glow"
              >
                <i className="fa-solid fa-wand-magic-sparkles"></i>
              </button>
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
            <Link href="/ho-so" className="relative cursor-pointer" title="Mai Lan - Gói Cao cấp">
              <img
                alt="Mai Lan Avatar"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/30"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAFRGXWVRDw6Y9rXHg5yz6IEXBs9Ta7rBGlNxakHNvwKXLB7Qq51njLec3yY5CLymV5d1S7xwej3luhNLdb1_a-VTj4Ll531-TQxYvylzG7ia86dmmAkxsHApiSyOrcq0c6gMss_KeynbvDnibVJf5oqtS3KXWg1UzzBMx8RWmzt5X1kDihHx7IcEUxXk1F4M05RdvUfPmFGaYMqFRbB6EWrxarWkOnVsf1D8zk"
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

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto px-2 space-y-1">
            {/* Conversation 1: Minh Thư */}
            <div
              onClick={() => setActivePartner("Minh Thư")}
              className={`flex items-center p-2.5 rounded-2xl cursor-pointer transition ${
                activePartner === "Minh Thư"
                  ? "bg-rose-50/90 border border-rose-200/80"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="relative shrink-0 mr-3">
                <img
                  alt="Minh Thư"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-500"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTJbfoo857RVKaGywYyh3fK-1nXeYe2SyVKvDszKzkKynf7d5YPNvCcalF1AbXoUf8F5E1Y3H5LRUUwoH0kFcJDL3p1y_AgNr--EKqX6aGHwVI-wEcqoUbwRfoUawEqZ2AGzByUSdwENr1ozvUZFN4dsehh96omVS9YSd8MN6j36_IpHWWPo6CGwEGSz62JLOgc1jMHptbY7y8KNJCnTyZHmXr82Y6PHtQbZQ2"
                />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="text-xs font-bold text-slate-800 truncate">Minh Thư, 25</h3>
                  <span className="text-[10px] text-brand-600 font-semibold flex items-center">
                    <i className="fa-regular fa-clock text-[9px] mr-1"></i>1 phút
                  </span>
                </div>
                <p className="text-[11px] text-brand-600 font-medium truncate flex items-center">
                  <i className="fa-regular fa-image mr-1"></i>Đã gửi 1 ảnh &amp; địa điểm
                </p>
              </div>
              <div className="ml-2 flex flex-col items-end shrink-0">
                <span className="w-2.5 h-2.5 bg-brand-600 rounded-full mb-1"></span>
                <span className="text-[10px] font-bold text-brand-600">98%</span>
              </div>
            </div>

            {/* Conversation 2: Linh Đan */}
            <div
              onClick={() => setActivePartner("Linh Đan")}
              className={`flex items-center p-2.5 rounded-2xl cursor-pointer transition ${
                activePartner === "Linh Đan"
                  ? "bg-rose-50/90 border border-rose-200/80"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="relative shrink-0 mr-3">
                <img
                  alt="Linh Đan"
                  className="w-12 h-12 rounded-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAZklDp-whvjk0ks2SqJj7Y2ZxRU3bLSvdA5UmrK6Bc5_yT5bS2ip4kbn7L6NC4fBk-w58RlHwg-a0miwlhMljF57SHKkYVaDm0PyanVQ96Bc5k78WSJ-wx3bFyTAKxmwrQpInaUKS2M9mdWnxzw_g3QQmXdEp5Mr5OP3rRikDtnyqLlHqOsU6Gdzg4efQYansCmdal0ETrTOhZhhWu4AI8fYrwb0HkAL2vV5Er"
                />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="text-xs font-semibold text-slate-800 truncate">Linh Đan, 24</h3>
                  <span className="text-[10px] text-slate-400">18:42</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">Mình cũng rất thích gu âm nhạc n...</p>
              </div>
              <div className="ml-2 flex flex-col items-end shrink-0">
                <span className="w-4 h-4 bg-brand-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center mb-1">
                  2
                </span>
                <span className="text-[10px] font-medium text-slate-400">94%</span>
              </div>
            </div>

            {/* Conversation 3: Hoàng Nam */}
            <div
              onClick={() => setActivePartner("Hoàng Nam")}
              className={`flex items-center p-2.5 rounded-2xl cursor-pointer transition ${
                activePartner === "Hoàng Nam"
                  ? "bg-rose-50/90 border border-rose-200/80"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="relative shrink-0 mr-3">
                <img
                  alt="Hoàng Nam"
                  className="w-12 h-12 rounded-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbPSd0jho0TxNqYelJUW2R5KGxEAyqbrCDBbTD4rfm0UA4WDetng8BskZmRolXXFsagqYb1ajFSJf_7aXNlneMNZ0kOKK-nNN5IMv873q55ZDTDmK8HdPMYzhSJA16ON4vKLZDU-qBuMSC7CIkoXeusdedEl-N5ZxreHXicNj1HFfk0hFevt5KWGhoIU8Ba9vEloIMJBh8eyf8cd_1YEaIoaWwiKf6VwOFmi4A"
                />
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-slate-300 border-2 border-white rounded-full"></span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="text-xs font-semibold text-slate-800 truncate">Hoàng Nam, 27</h3>
                  <span className="text-[10px] text-slate-400">Hôm qua</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">Rất vui được kết nối cùng bạn!</p>
              </div>
              <div className="ml-2 flex flex-col items-end shrink-0">
                <span className="text-[10px] font-medium text-slate-400">89%</span>
              </div>
            </div>

            {/* Conversation 4: Khánh Vy */}
            <div
              onClick={() => setActivePartner("Khánh Vy")}
              className={`flex items-center p-2.5 rounded-2xl cursor-pointer transition ${
                activePartner === "Khánh Vy"
                  ? "bg-rose-50/90 border border-rose-200/80"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="relative shrink-0 mr-3">
                <img
                  alt="Khánh Vy"
                  className="w-12 h-12 rounded-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrDX2TzpvaY5fKaIFhYj2WtWhKeRsZU9_o0lrKLmZ1BkDlw2ClQgqxDt5UyTjsKbCTsi4CSu0OaAeDOMeEYXdTAXNmT8ZAdvV8Y06_HPcJ7nIfTfL6qfTD41ae7uWc1PJru5g7grPrR-et1zilFCinofeVUJGibimaByQonw_VMDo4M9kj2gj8GzMpn_BAmUkDZyM6ShdXRTkkHJGuaX_66k0Uvc12rUTci7-N"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="text-xs font-semibold text-slate-800 truncate">Khánh Vy, 26</h3>
                  <span className="text-[10px] text-slate-400">Thứ 3</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">Bạn đã từng đi hội chợ sách ở...</p>
              </div>
              <div className="ml-2 flex flex-col items-end shrink-0">
                <span className="text-[10px] font-medium text-slate-400">92%</span>
              </div>
            </div>

            {/* Conversation 5: Quốc Bảo */}
            <div
              onClick={() => setActivePartner("Quốc Bảo")}
              className={`flex items-center p-2.5 rounded-2xl cursor-pointer transition ${
                activePartner === "Quốc Bảo"
                  ? "bg-rose-50/90 border border-rose-200/80"
                  : "hover:bg-slate-50"
              }`}
            >
              <div className="relative shrink-0 mr-3">
                <img
                  alt="Quốc Bảo"
                  className="w-12 h-12 rounded-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMCChkl8H843m5XJcvr5dIcpYhZLVkqgadhdUYAzFwVX26xBIoF094joWpdovRXmvhiYKUQT5hJpW_o9R5Npcb7JBC-NW-eCCc-UxDWOGfu1VUJN480TdK4BfYIdZBRSzyaaYa--Fy9OReGv4ML-blF9iIChuJHdHEBiNbT01JCOOeC0Ki_oQ0fQGcTuI4DObo03s4jGnJeHSXJfd7NmH2vLBhD1OSCjDWbKZK"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className="text-xs font-semibold text-slate-800 truncate">Quốc Bảo, 28</h3>
                  <span className="text-[10px] text-slate-400">20/02</span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">Chúc Lan một tuần mới ngập tràn...</p>
              </div>
              <div className="ml-2 flex flex-col items-end shrink-0">
                <span className="text-[10px] font-medium text-slate-400">86%</span>
              </div>
            </div>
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
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCU0rynrsHk1aubQG9vmlNsfbnfC-7iNfBuUKNI-InLdRst18FhJzprriCK9H1hXjcdJgPL0mleJBXgjPgEV_GXLMRH6c3StcQuYL83HhfG6ZU0xvUJgoiV7ocJNZejPIUrHdfuza84XQih-DZD0vskoLLo2p_VQgru8wSEcNAcnM3EACHUiy22f--f9jNUJ4tVSF5rttmoeZbpz4Fq5CLi24Pekd-kvT9qeFnq"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-sm font-bold text-slate-800">{activePartner}, 25</h2>
                  <i className="fa-solid fa-circle-check text-brand-600 text-xs"></i>
                  <span className="text-[11px] font-semibold text-brand-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                    98% Tâm giao
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                  <span className="flex items-center text-emerald-600 font-medium">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1"></span>
                    Đang trực tuyến
                  </span>
                  <span>•</span>
                  <span>Thiết kế kiến trúc</span>
                  <span>•</span>
                  <span>Ba Đình, Hà Nội</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsVideoModalOpen(true)}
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
                    GỢI Ý CHỦ ĐỀ HÒA HỢP
                  </span>
                  <p className="text-xs text-slate-600 italic font-normal line-clamp-1">
                    &quot;Nếu cuối tuần này mình đi cà phê, bạn thích rooftop ngắm hoàng hôn hay quán sân vườn yên tĩnh?&quot;
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 shrink-0 ml-3">
                <button
                  onClick={() =>
                    handleSendMessage(
                      "Nếu cuối tuần này mình đi cà phê, bạn thích rooftop ngắm hoàng hôn hay quán sân vườn yên tĩnh?"
                    )
                  }
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
                >
                  Gửi câu này
                </button>
                <button
                  onClick={() => showToast("Đã làm mới gợi ý phá băng")}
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
                      {m.text}
                    </div>
                    <div className="flex items-center space-x-1 mt-1 mr-1">
                      <span className="text-[10px] text-slate-400">{m.time}</span>
                      <i className="fa-solid fa-check-double text-[10px] text-brand-600"></i>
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
                <button
                  type="button"
                  onClick={() => showToast("Đã chọn thư viện ảnh")}
                  className="p-1.5 hover:text-brand-600 transition cursor-pointer"
                  title="Gửi ảnh"
                >
                  <i className="fa-regular fa-image text-sm"></i>
                </button>
                <button
                  type="button"
                  onClick={() => showToast("Đang ghi âm giọng nói...")}
                  className="p-1.5 hover:text-brand-600 transition cursor-pointer"
                  title="Gửi ghi âm"
                >
                  <i className="fa-solid fa-microphone text-sm"></i>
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
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuClX6yzZsZSd5jTB6DPunLnN-BmSriZjdiYU4A0VNm9nmBv4N_vyRwWT499oMyeuBufeEHs2t9MKi4Bfhyr-US9ytrP4phzobywCoElxMv131sjUlc-opcQZ5G0bTv-7Pt6VqNH3kB1y_ZI097tzxBvhommWO7JrcSY65UapLtGVWvqBJWSyBzhQGcP8mo1acd09F8RjizXC_gg-4yHFMJnwE-rggFsLo4p6U9e"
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
              <div
                onClick={() =>
                  handleSendMessage("Bạn có muốn cùng đi Triển Lãm Gốm Mộc ở Phố Tràng Tiền không? 🍵")
                }
                className="flex items-center p-2 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-rose-50/50 hover:border-rose-200 transition cursor-pointer group"
              >
                <img
                  alt="Triển Lãm Gốm Mộc"
                  className="w-11 h-11 rounded-lg object-cover mr-2.5 shrink-0"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAUDHJ07n4lJEmDfdonaZIX0IoeiwslbCGs6EsvolM2KA-fwZTtjmN45U6I_fr4pw1islG9O2LEMFdiombif9JQQm5SfdTU_VYewmFXIm9uXxzqzkqgey4zvV9JXxWRKWtPdvzZ4gXH1xLgD_zDNp2pczZdp-whXD3PGasP_gyGglrovm4ICpUwxlAkHeLyLQwgH-QixLxeMbb-af3jNFfUX0hoP26_6EEQePsJ"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-800 truncate group-hover:text-brand-600 transition">
                    Triển Lãm Gốm Mộc
                  </h5>
                  <p className="text-[10px] text-slate-500 truncate">Phố Tràng Tiền • Hoàn Kiếm</p>
                  <span className="text-[10px] font-semibold text-brand-600 flex items-center mt-0.5">
                    Mời đến đây <i className="fa-solid fa-arrow-right text-[8px] ml-1"></i>
                  </span>
                </div>
              </div>

              <div
                onClick={() =>
                  handleSendMessage("Cuối tuần này mình ghé Góc Sách & Trà Thảo Mộc ở Quán Thánh nhé?")
                }
                className="flex items-center p-2 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-rose-50/50 hover:border-rose-200 transition cursor-pointer group"
              >
                <img
                  alt="Góc Sách & Trà Thảo Mộc"
                  className="w-11 h-11 rounded-lg object-cover mr-2.5 shrink-0"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDIWXOyKl6iwJFx1SscwVb_O13lO8gOWF0txuZICFd5UelnH_9vMAAftmEBMdNmrmXiVGI5B56Io5eje5ZZQpMXlHbq2WlwWO5FiZiSi3cctWkYOwuDKICg3zkyKXMfgoVkQMd9PokV0bMIcvkeXDsKWYKZ6OpQRGPYKTxSLFvmXyadzmiGfiuaJEeZwNTmgNz0W5QoGLIMwkbMn53omLit-OWQGVQMecJ0YTtp"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-800 truncate group-hover:text-brand-600 transition">
                    Góc Sách &amp; Trà Thảo Mộc
                  </h5>
                  <p className="text-[10px] text-slate-500 truncate">Quán Thánh • Ba Đình</p>
                  <span className="text-[10px] font-semibold text-brand-600 flex items-center mt-0.5">
                    Mời đến đây <i className="fa-solid fa-arrow-right text-[8px] ml-1"></i>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-5 pt-3 mt-auto space-y-2">
            <button
              onClick={() => showToast("Đã mở mẫu báo cáo bảo vệ cộng đồng")}
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition cursor-pointer"
            >
              <i className="fa-regular fa-flag text-xs text-slate-400"></i>
              <span>Báo cáo hành vi không phù hợp</span>
            </button>
            <button
              onClick={() => showToast(`Đã hủy tương hợp với ${activePartner}`)}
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

