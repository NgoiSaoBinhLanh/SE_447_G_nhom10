"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ToastBanner } from "@/components/ToastBanner";
import { ApiClientError, apiFetch } from "@/lib/api";

interface QuestionItem {
  id: number;
  thuTu?: number;
  axis: string;
  group: string;
  question: string;
  options: { key: "A" | "B" | "C" | "D"; title: string; subtitle: string; trait: string }[];
}

const FALLBACK_QUESTIONS: QuestionItem[] = Array.from({ length: 20 }, (_, i) => {
  const num = i + 1;
  const axes = [
    "Hướng ngoại (E) vs Hướng nội (I)",
    "Thực tế (S) vs Trực giác (N)",
    "Lý trí (T) vs Cảm xúc (F)",
    "Nguyên tắc (J) vs Linh hoạt (P)",
  ];
  return {
    id: num,
    axis: axes[i % 4],
    group: "Phong cách hẹn hò & Giao tiếp",
    question: `Câu ${num}: Khi bắt đầu trò chuyện với một người mới tương hợp trên Amoura, bạn thường ưu tiên điều gì nhất?`,
    options: [
      {
        key: "A",
        title: "Chủ động gửi câu hỏi phá băng hài hước ngay sau khi match",
        subtitle: "Tạo bầu không khí cởi mở và tự nhiên từ phút đầu tiên",
        trait: "E",
      },
      {
        key: "B",
        title: "Đọc kỹ sở thích đối phương rồi mới mở lời tinh tế",
        subtitle: "Tìm điểm chạm cảm xúc sâu sắc trước khi bắt chuyện",
        trait: "I",
      },
    ],
  };
});

export default function TracNghiemPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>(FALLBACK_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, "A" | "B" | "C" | "D">>({});
  const [submittedResult, setSubmittedResult] = useState<{
    type: string;
    score: number;
    title?: string;
    description?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{
      questions: Array<{
        id: number;
        thuTu: number;
        trucTinhCach: string;
        nhom: string;
        noiDung: string;
        options: { key: "A" | "B" | "C" | "D"; title: string; subtitle: string; trait: string }[];
      }>;
      latestResult?: {
        loaiTinhCach: string;
        diemSo: number;
        title?: string;
        description?: string;
      };
    }>("/quiz/questions")
      .then((res) => {
        if (res.questions && res.questions.length > 0) {
          setQuestions(
            res.questions.map((q) => ({
              id: q.id,
              thuTu: q.thuTu,
              axis: q.trucTinhCach,
              group: q.nhom,
              question: q.noiDung,
              options: q.options,
            }))
          );
          setCurrentIdx(0);
        }
        if (res.latestResult) {
          setSubmittedResult({
            type: res.latestResult.loaiTinhCach,
            score: res.latestResult.diemSo,
            title: res.latestResult.title,
            description: res.latestResult.description,
          });
        }
      })
      .catch(() => {
        // Fallback questions already loaded
      });
  }, []);

  const currentQ = questions[currentIdx] || questions[0];
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  const handleSelectOption = (optKey: "A" | "B" | "C" | "D") => {
    setErrorMessage(null);
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optKey }));
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    const firstMissingIdx = questions.findIndex((q) => !answers[q.id]);
    if (firstMissingIdx !== -1) {
      setCurrentIdx(firstMissingIdx);
      setErrorMessage(
        `Bạn chưa trả lời đủ ${questions.length} câu hỏi. Vui lòng hoàn thành câu số ${questions[firstMissingIdx].thuTu || questions[firstMissingIdx].id}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{
        loaiTinhCach: string;
        diemSo: number;
        title: string;
        description: string;
      }>("/quiz/submit", {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setSubmittedResult({
        type: res.loaiTinhCach,
        score: res.diemSo,
        title: res.title,
        description: res.description,
      });
      setToast(`Đã lưu kết quả MBTI (${res.loaiTinhCach} - ${res.diemSo}%) vào hồ sơ!`);
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError ? err.message : "Không thể lưu bài trắc nghiệm."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell searchPlaceholder="Tìm kiếm hồ sơ, tính cách MBTI...">
      <ToastBanner message={toast} icon="psychology" />
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-space-xl py-space-lg space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-brand-charcoal">
              Trắc nghiệm Tính cách &amp; Tần số Tâm hồn
            </h1>
            <p className="text-xs text-brand-muted mt-0.5">
              Hoàn thành 20 câu hỏi để nhận huy hiệu MBTI và tăng độ chính xác thuật toán ghép đôi
            </p>
          </div>
          {submittedResult && (
            <div className="px-4 py-2 rounded-full bg-brand-pastel border border-rose-200 text-brand-berry font-bold text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">military_tech</span>
              <span>
                Kết quả: {submittedResult.type} ({submittedResult.score}% Tương hợp)
              </span>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-2xl p-5 border border-brand-border shadow-soft space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-berry animate-ping" />
              <span className="font-bold text-brand-charcoal text-base">
                Câu hỏi {currentQ.thuTu || currentQ.id}{" "}
                <span className="text-brand-muted font-normal text-sm">
                  / {questions.length}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-brand-muted">
                Tỷ lệ hoàn tất:
              </span>
              <span className="font-extrabold text-brand-berry bg-brand-pastel px-2.5 py-0.5 rounded-full text-xs">
                {progressPct}% Hoàn thành
              </span>
            </div>
          </div>
          <div className="relative w-full h-3 bg-brand-pastel rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#C81E4A] via-[#E13B62] to-[#FF6B6B] rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] text-brand-muted pt-0.5">
            <span>Khởi đầu: Khám phá bản thân</span>
            <span className="font-semibold text-brand-berry">
              Đã trả lời: {answeredCount}/{questions.length} câu
            </span>
            <span>Đích đến: Mở khóa Tương hợp</span>
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-brand-berry text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-12 gap-6 items-start">
          {/* Question Card */}
          <section className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-white rounded-[24px] p-6 sm:p-8 border border-brand-border shadow-soft relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-44 h-44 bg-rose-50/50 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-rose-50 mb-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-brand-berry bg-brand-pastel px-3 py-1.5 rounded-full">
                  <span className="material-symbols-outlined text-sm">
                    diversity_1
                  </span>
                  <span>Nhóm câu hỏi: {currentQ.group}</span>
                </div>
                <span className="text-xs font-medium text-brand-muted">
                  Trục đo: {currentQ.axis}
                </span>
              </div>

              <div className="mb-8">
                <h2 className="text-xl lg:text-2xl font-extrabold text-brand-charcoal leading-snug tracking-tight">
                  {currentQ.question}
                </h2>
                <p className="text-xs text-brand-muted mt-2">
                  Hãy lựa chọn phương án phản ánh chân thật nhất mong muốn tự nhiên của bạn, không có đáp án đúng hay sai.
                </p>
              </div>

              <div className="space-y-3.5 mb-8">
                {currentQ.options.map((opt) => {
                  const selected = answers[currentQ.id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(opt.key)}
                      className={`w-full text-left relative flex items-center justify-between p-4 rounded-2xl transition-all duration-200 ${
                        selected
                          ? "border-2 border-brand-berry bg-brand-pastel shadow-sm"
                          : "border border-gray-200/80 bg-white hover:border-rose-300 hover:bg-rose-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${
                            selected
                              ? "bg-gradient-to-tr from-[#C81E4A] to-[#FF6B6B] text-white font-extrabold shadow-sm"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {opt.key}
                        </div>
                        <div>
                          <p
                            className={`text-sm ${
                              selected
                                ? "font-bold text-brand-berry"
                                : "font-semibold text-brand-charcoal"
                            }`}
                          >
                            {opt.title}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              selected ? "text-rose-800/80" : "text-brand-muted"
                            }`}
                          >
                            {opt.subtitle}
                          </p>
                        </div>
                      </div>

                      {selected ? (
                        <div className="w-7 h-7 rounded-full bg-brand-berry text-white flex items-center justify-center shrink-0 ml-4 shadow-sm shadow-rose-300">
                          <span className="material-symbols-outlined text-base">
                            check
                          </span>
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex items-center justify-center shrink-0 ml-4" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-brand-border">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((idx) => Math.max(0, idx - 1))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-brand-charcoal font-semibold text-sm transition-all disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-lg">
                    arrow_back
                  </span>
                  <span>Câu trước</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    title="Cần hoàn thành đủ câu hỏi để nộp bài"
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm transition cursor-pointer ${
                      answeredCount === questions.length
                        ? "bg-tertiary text-white shadow-sm hover:opacity-95"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">
                      fact_check
                    </span>
                    <span>{submitting ? "Đang chấm..." : "Nộp bài & Xem kết quả"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={currentIdx === questions.length - 1}
                    onClick={() =>
                      setCurrentIdx((idx) =>
                        Math.min(questions.length - 1, idx + 1)
                      )
                    }
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#C81E4A] to-[#FF6B6B] hover:opacity-95 text-white font-bold text-sm shadow-md shadow-rose-200 transition-all active:scale-95 disabled:opacity-40"
                  >
                    <span>Câu tiếp theo</span>
                    <span className="material-symbols-outlined text-lg">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl p-4 border border-rose-200/70 flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-brand-berry text-white flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-lg">
                  auto_awesome
                </span>
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold text-brand-berry uppercase tracking-wide">
                  Mẹo ghép đôi cùng tần số
                </h3>
                <p className="text-xs text-brand-charcoal/80 leading-relaxed">
                  Người có câu trả lời tương tự bạn tại Amoura thường có chỉ số tương thích cao hơn{" "}
                  <strong>34%</strong> trong các cuộc hẹn hò trực tiếp tại quán cà phê nghệ thuật.
                </p>
              </div>
            </div>
          </section>

          {/* Right Column: Question Grid & MBTI Live Axes */}
          <aside className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[24px] p-6 border border-brand-border shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-brand-charcoal">
                    Danh sách câu hỏi
                  </h3>
                  <p className="text-[11px] text-brand-muted">
                    Chọn nhanh số câu để xem lại
                  </p>
                </div>
                <span className="text-xs font-bold text-brand-berry bg-brand-pastel px-2.5 py-1 rounded-full">
                  {answeredCount}/{questions.length} đã chọn
                </span>
              </div>

              <div className="flex items-center gap-3 text-[11px] py-1 border-y border-rose-50">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-brand-pastel border border-rose-200 inline-block" />
                  <span className="text-brand-muted">Đã làm</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-brand-berry inline-block" />
                  <span className="text-brand-muted font-medium">Hiện tại</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-gray-100 inline-block" />
                  <span className="text-brand-muted">Chưa làm</span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2.5 pt-1">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isDone = Boolean(answers[q.id]);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={
                        isCurrent
                          ? "h-10 rounded-xl bg-gradient-to-tr from-[#C81E4A] to-[#FF6B6B] text-white font-extrabold text-xs shadow-md shadow-rose-300 ring-2 ring-rose-300 flex items-center justify-center scale-105"
                          : isDone
                          ? "h-10 rounded-xl bg-brand-pastel text-brand-berry font-bold text-xs hover:ring-2 hover:ring-brand-berry/40 transition flex items-center justify-center relative"
                          : "h-10 rounded-xl bg-gray-100 text-gray-500 font-semibold text-xs hover:bg-gray-200 transition flex items-center justify-center"
                      }
                    >
                      {q.thuTu || q.id}
                      {!isCurrent && isDone && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-brand-berry" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-start gap-2 p-2.5 bg-rose-50/60 rounded-xl border border-rose-100 text-[11px] text-brand-muted mt-2">
                <span className="material-symbols-outlined text-rose-500 text-sm mt-0.5">
                  info
                </span>
                <span>
                  Cần trả lời đầy đủ <strong>20/20 câu hỏi</strong> để hệ thống tính toán chính xác 4 trục MBTI và cấp huy hiệu hồ sơ.
                </span>
              </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-brand-border shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-brand-charcoal">
                    Bản đồ 4 trục MBTI
                  </h3>
                  <p className="text-[11px] text-brand-muted">
                    Dữ liệu phân tích thời gian thực
                  </p>
                </div>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  {submittedResult ? "Hoàn tất" : "Đang thu thập"}
                </span>
              </div>

              <div className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-brand-charcoal">Hướng ngoại (E)</span>
                    <span className="text-brand-berry font-bold">
                      68% Hướng nội (I)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                    <div className="bg-gray-300 h-full" style={{ width: "32%" }} />
                    <div
                      className="bg-gradient-to-r from-[#FF6B6B] to-[#C81E4A] h-full"
                      style={{ width: "68%" }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-brand-berry font-bold">
                      72% Trực giác (N)
                    </span>
                    <span className="text-brand-charcoal">Thực tế (S)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                    <div
                      className="bg-gradient-to-r from-[#C81E4A] to-[#FF6B6B] h-full"
                      style={{ width: "72%" }}
                    />
                    <div className="bg-gray-300 h-full" style={{ width: "28%" }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-brand-charcoal">Lý trí (T)</span>
                    <span className="text-brand-berry font-bold">
                      81% Cảm xúc (F)
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                    <div className="bg-gray-300 h-full" style={{ width: "19%" }} />
                    <div
                      className="bg-gradient-to-r from-[#FF6B6B] to-[#C81E4A] h-full"
                      style={{ width: "81%" }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-brand-berry font-bold">
                      58% Nguyên tắc (J)
                    </span>
                    <span className="text-brand-charcoal">Linh hoạt (P)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                    <div
                      className="bg-gradient-to-r from-[#C81E4A] to-[#FF6B6B] h-full"
                      style={{ width: "58%" }}
                    />
                    <div className="bg-gray-300 h-full" style={{ width: "42%" }} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-rose-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-100 to-pink-100 flex items-center justify-center text-brand-berry shrink-0">
                  <span className="material-symbols-outlined text-2xl">
                    military_tech
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-brand-charcoal">
                    Xu hướng dự đoán:{" "}
                    <span className="text-brand-berry font-extrabold">
                      INFJ / ENFJ
                    </span>
                  </p>
                  <p className="text-[11px] text-brand-muted leading-tight mt-0.5">
                    Hoàn thành để mở khóa huy hiệu MBTI chính thức &amp; hiển thị điểm tương hợp trên thẻ khám phá.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
