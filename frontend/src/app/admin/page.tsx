"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { ToastBanner } from "@/components/ToastBanner";
import { ApiClientError, apiFetch, getStoredUser, resolveMediaUrl } from "@/lib/api";

type AdminTab = "stats" | "users" | "kyc" | "posts" | "reports" | "catalog";

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  pendingKyc: number;
  totalMatches: number;
  totalPosts: number;
  pendingReports: number;
  totalRevenueVnd: number;
  chartData: Array<{ label: string; value: number }>;
  auditLogs: Array<{
    id: number;
    hanhDong: string;
    doiTuong: string;
    idDoiTuong: number;
    lyDo: string | null;
    ngayTao: string;
  }>;
}

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("stats");
  const [isAdmin, setIsAdmin] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<
    Array<{
      id: number;
      email: string;
      hoTen: string;
      vaiTro: string;
      trangThai: string;
      trangThaiKyc: string;
    }>
  >([]);
  const [kycList, setKycList] = useState<
    Array<{
      id: number;
      idTaiKhoan: number;
      hoTen: string;
      anhCccd: string;
      anhSelfie: string;
      trangThai: string;
      lyDoTuChoi: string | null;
    }>
  >([]);
  const [posts, setPosts] = useState<
    Array<{
      id: number;
      authorName: string;
      noiDung: string | null;
      trangThai: string;
      ngayDang: string;
    }>
  >([]);
  const [reports, setReports] = useState<
    Array<{
      id: number;
      loaiDoiTuong: string;
      lyDo: string;
      trangThai: string;
      idDoiTuongViPham: number;
    }>
  >([]);
  const [catalog, setCatalog] = useState<{
    packages: Array<{ id: number; tenGoi: string; soTien: number; soXu: number; bonusXu: number }>;
    vouchers: Array<{ id: number; tenVatPham: string; giaXu: number; maCode: string; soLuongConLai: number; trangThai: string }>;
    items: Array<{ id: number; tenVatPham: string; giaXu: number; loaiHieuUng: string; trangThai: string }>;
  }>({ packages: [], vouchers: [], items: [] });

  const [newVoucher, setNewVoucher] = useState({
    tenVatPham: "",
    giaXu: "250",
    maCode: "",
    doiTac: "",
    soLuongConLai: "20",
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadAll = useCallback(async () => {
    try {
      const [st, us, ky, ps, rp, cat] = await Promise.all([
        apiFetch<AdminStats>("/admin/stats"),
        apiFetch<{ users: typeof users }>("/admin/users"),
        apiFetch<typeof kycList>("/admin/kyc"),
        apiFetch<typeof posts>("/admin/posts"),
        apiFetch<typeof reports>("/admin/reports"),
        apiFetch<typeof catalog>("/admin/catalog"),
      ]);
      setStats(st);
      setUsers(us.users || []);
      setKycList(ky || []);
      setPosts(ps || []);
      setReports(rp || []);
      setCatalog(cat);
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
        setIsAdmin(false);
      }
    }
  }, []);

  useEffect(() => {
    const u = getStoredUser();
    if (u && u.vaiTro !== "ADMIN") {
      setIsAdmin(false);
      return;
    }
    void loadAll();
  }, [loadAll]);

  const handleBanToggle = async (userId: number, currentStatus: string) => {
    try {
      if (currentStatus === "BANNED") {
        await apiFetch(`/admin/users/${userId}/unban`, { method: "POST" });
        showToast("Đã mở khóa tài khoản!");
      } else {
        await apiFetch(`/admin/users/${userId}/ban`, {
          method: "POST",
          body: JSON.stringify({ lyDo: "Vi phạm tiêu chuẩn cộng đồng Amoura" }),
        });
        showToast("Đã khóa tài khoản & thu hồi token!");
      }
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Thao tác thất bại");
    }
  };

  const handleKycDecision = async (kycId: number, decision: "APPROVED" | "REJECTED") => {
    try {
      await apiFetch(`/admin/kyc/${kycId}/review`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          lyDoTuChoi: decision === "REJECTED" ? "Ảnh chưa rõ nét, vui lòng chụp lại" : undefined,
        }),
      });
      showToast(decision === "APPROVED" ? "Đã cấp tick xanh KYC!" : "Đã từ chối hồ sơ KYC");
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Duyệt KYC thất bại");
    }
  };

  const handleDeletePost = async (postId: number) => {
    try {
      await apiFetch(`/admin/posts/${postId}?reason=Vi+pham+noi+dung`, {
        method: "DELETE",
      });
      showToast("Đã xóa mềm bài viết vi phạm!");
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể xóa bài viết");
    }
  };

  const handleResolveReport = async (
    reportId: number,
    action: "BAN_USER" | "DELETE_CONTENT" | "REJECT_REPORT"
  ) => {
    try {
      await apiFetch(`/admin/reports/${reportId}/resolve`, {
        method: "POST",
        body: JSON.stringify({ action, lyDo: "Đã kiểm tra xử lý theo quy định" }),
      });
      showToast("Đã xử lý ticket báo cáo!");
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Xử lý báo cáo thất bại");
    }
  };

  const handleCreateVoucher = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/admin/catalog/vouchers", {
        method: "POST",
        body: JSON.stringify({
          tenVatPham: newVoucher.tenVatPham,
          giaXu: Number(newVoucher.giaXu),
          maCode: newVoucher.maCode,
          doiTac: newVoucher.doiTac,
          soLuongConLai: Number(newVoucher.soLuongConLai),
        }),
      });
      setNewVoucher({ tenVatPham: "", giaXu: "250", maCode: "", doiTac: "", soLuongConLai: "20" });
      showToast("Đã thêm Voucher mới lên hệ thống!");
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : "Không thể tạo Voucher");
    }
  };

  const handleExportCsv = () => {
    if (!stats) return;
    const csv = [
      "ChiSo,GiaTri",
      `TongTaiKhoan,${stats.totalUsers}`,
      `DangHoatDong,${stats.activeUsers}`,
      `BiKhoa,${stats.bannedUsers}`,
      `KycChoDuyet,${stats.pendingKyc}`,
      `TongTuongHop,${stats.totalMatches}`,
      `TongBaiViet,${stats.totalPosts}`,
      `BaoCaoChoXuLy,${stats.pendingReports}`,
      `DoanhThuVND,${stats.totalRevenueVnd}`,
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "amoura-admin-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Đã xuất file báo cáo CSV!");
  };

  if (!isAdmin) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto my-16 p-8 rounded-3xl bg-surface-container-lowest border border-rose-200 text-center space-y-4">
          <span className="material-symbols-outlined text-primary text-[48px]">gpp_bad</span>
          <h1 className="text-xl font-bold text-on-surface">
            Khu vực dành riêng cho Quản trị viên (ADMIN)
          </h1>
          <p className="text-sm text-on-surface-variant">
            Vui lòng đăng nhập bằng tài khoản Quản trị viên (ví dụ <code>admin@amoura.vn</code>) để truy cập bảng điều hành.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/dang-nhap" className="px-5 py-2.5 rounded-full bg-primary text-on-primary text-xs font-bold">
              Đăng nhập Admin
            </Link>
            <Link href="/trang-chu" className="px-5 py-2.5 rounded-full bg-surface-container text-xs font-semibold">
              Về Trang chủ
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell searchPlaceholder="Tìm kiếm trong hệ thống quản trị...">
      <ToastBanner message={toast} icon="admin_panel_settings" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-space-xl py-space-lg space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-xl text-headline-xl font-bold text-on-surface">
              Bảng Điều Hành Quản Trị Amoura
            </h1>
            <p className="text-xs text-secondary mt-0.5">
              Quản lý Người dùng (UC24), Duyệt KYC (UC25), Kiểm duyệt Feed (UC26), Báo cáo (UC27), Thống kê (UC28) &amp; Cửa hàng (UC29)
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            Xuất báo cáo CSV
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: "stats" as const, label: "Thống kê & Nhật ký (UC28)" },
            { key: "users" as const, label: `Người dùng (${users.length})` },
            { key: "kyc" as const, label: `Duyệt KYC (${kycList.length})` },
            { key: "posts" as const, label: `Kiểm duyệt Feed (${posts.length})` },
            { key: "reports" as const, label: `Báo cáo vi phạm (${reports.length})` },
            { key: "catalog" as const, label: "Gói nạp & Vật phẩm (UC29)" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                tab === t.key
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container-lowest text-on-surface-variant hover:bg-secondary-container"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "stats" && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30">
                <span className="text-xs text-secondary">Tổng người dùng</span>
                <p className="text-2xl font-extrabold text-on-surface mt-1">{stats.totalUsers}</p>
              </div>
              <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30">
                <span className="text-xs text-secondary">Tổng cặp Match</span>
                <p className="text-2xl font-extrabold text-primary mt-1">{stats.totalMatches}</p>
              </div>
              <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30">
                <span className="text-xs text-secondary">Doanh thu Nạp Xu</span>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {Number(stats.totalRevenueVnd).toLocaleString("vi-VN")}đ
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30">
                <span className="text-xs text-secondary">KYC &amp; Report chờ duyệt</span>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">
                  {stats.pendingKyc + stats.pendingReports}
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-3xl border border-outline-variant/30">
              <h2 className="text-sm font-bold text-on-surface mb-4">Biểu đồ vận hành hệ thống</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#c81e4a" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {tab === "users" && (
          <div className="bg-surface-container-lowest rounded-3xl p-5 border border-outline-variant/30 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-outline-variant/30 text-secondary">
                  <th className="py-2">ID</th>
                  <th>Họ tên</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>KYC</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-outline-variant/15">
                    <td className="py-2.5 font-bold">#{u.id}</td>
                    <td>{u.hoTen}</td>
                    <td>{u.email}</td>
                    <td>{u.vaiTro}</td>
                    <td>{u.trangThaiKyc}</td>
                    <td>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          u.trangThai === "BANNED"
                            ? "bg-rose-100 text-primary"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {u.trangThai}
                      </span>
                    </td>
                    <td>
                      {u.vaiTro !== "ADMIN" && (
                        <button
                          type="button"
                          onClick={() => handleBanToggle(u.id, u.trangThai)}
                          className="px-3 py-1 rounded-full bg-surface-container hover:bg-primary hover:text-white font-semibold cursor-pointer"
                        >
                          {u.trangThai === "BANNED" ? "Mở khóa" : "Khóa tài khoản"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "kyc" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {kycList.map((k) => (
              <div
                key={k.id}
                className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">
                    #{k.id} • {k.hoTen}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-primary text-xs font-bold">
                    {k.trangThai}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-surface-container-low truncate">
                    CCCD: {resolveMediaUrl(k.anhCccd) || k.anhCccd}
                  </div>
                  <div className="p-2 rounded-xl bg-surface-container-low truncate">
                    Selfie: {resolveMediaUrl(k.anhSelfie) || k.anhSelfie}
                  </div>
                </div>
                {k.trangThai === "PENDING" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleKycDecision(k.id, "APPROVED")}
                      className="flex-1 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Phê duyệt
                    </button>
                    <button
                      type="button"
                      onClick={() => handleKycDecision(k.id, "REJECTED")}
                      className="flex-1 py-2 rounded-full bg-rose-100 text-primary text-xs font-bold cursor-pointer"
                    >
                      Từ chối
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "posts" && (
          <div className="space-y-3">
            {posts.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-bold text-on-surface">
                    #{p.id} • {p.authorName} ({p.trangThai})
                  </p>
                  <p className="text-sm text-on-surface-variant mt-1">{p.noiDung || "(Bài viết chỉ có ảnh)"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePost(p.id)}
                  className="px-4 py-1.5 rounded-full bg-rose-100 text-primary text-xs font-bold shrink-0 cursor-pointer"
                >
                  Xóa bài viết
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "reports" && (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-primary">
                    Ticket #{r.id} • {r.loaiDoiTuong} #{r.idDoiTuongViPham} ({r.trangThai})
                  </p>
                  <p className="text-sm text-on-surface mt-1">{r.lyDo}</p>
                </div>
                {r.trangThai === "PENDING" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r.id, "BAN_USER")}
                      className="px-3 py-1.5 rounded-full bg-primary text-white text-xs font-bold cursor-pointer"
                    >
                      Khóa User
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r.id, "DELETE_CONTENT")}
                      className="px-3 py-1.5 rounded-full bg-amber-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Xóa nội dung
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r.id, "REJECT_REPORT")}
                      className="px-3 py-1.5 rounded-full bg-surface-container text-xs font-semibold cursor-pointer"
                    >
                      Bỏ qua
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "catalog" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleCreateVoucher}
              className="p-5 rounded-3xl bg-surface-container-lowest border border-outline-variant/30 space-y-3"
            >
              <h3 className="text-sm font-bold text-on-surface">Thêm Voucher Đối Tác Mới</h3>
              <input
                required
                placeholder="Tên voucher (VD: Voucher Starbucks 50K)"
                value={newVoucher.tenVatPham}
                onChange={(e) => setNewVoucher({ ...newVoucher, tenVatPham: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Mã Code (VD: AMOURA-SB50)"
                  value={newVoucher.maCode}
                  onChange={(e) => setNewVoucher({ ...newVoucher, maCode: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-low text-xs"
                />
                <input
                  placeholder="Đối tác (VD: Starbucks)"
                  value={newVoucher.doiTac}
                  onChange={(e) => setNewVoucher({ ...newVoucher, doiTac: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-low text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Giá Xu"
                  value={newVoucher.giaXu}
                  onChange={(e) => setNewVoucher({ ...newVoucher, giaXu: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-low text-xs"
                />
                <input
                  type="number"
                  required
                  placeholder="Số lượng kho"
                  value={newVoucher.soLuongConLai}
                  onChange={(e) => setNewVoucher({ ...newVoucher, soLuongConLai: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-low text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Lưu &amp; Phát hành Voucher
              </button>
            </form>

            <div className="p-5 rounded-3xl bg-surface-container-lowest border border-outline-variant/30 space-y-2">
              <h3 className="text-sm font-bold text-on-surface">
                Danh sách Voucher ({catalog.vouchers.length}) &amp; Vật phẩm ({catalog.items.length})
              </h3>
              <div className="max-h-64 overflow-y-auto space-y-2 text-xs">
                {catalog.vouchers.map((v) => (
                  <div key={v.id} className="p-2.5 rounded-xl bg-surface-container-low flex justify-between">
                    <span>
                      <strong>{v.tenVatPham}</strong> ({v.maCode})
                    </span>
                    <span className="text-primary font-bold">
                      {v.giaXu} Xu • Kho: {v.soLuongConLai}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
