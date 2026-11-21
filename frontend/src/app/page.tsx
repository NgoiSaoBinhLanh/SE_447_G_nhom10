import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="bg-surface font-sans text-on-surface antialiased selection:bg-primary-fixed selection:text-primary min-h-screen">
      {/* 1. HEADER / NAVIGATION */}
      <header className="w-full bg-white/95 backdrop-blur-md border-b border-outline-variant/30 sticky top-0 z-50">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo Amoura CupidConnect */}
          <Link className="flex items-center gap-2.5 group" href="/trang-chu">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary to-secondary-container flex items-center justify-center shadow-md shadow-primary/25 transition-transform duration-300 group-hover:scale-105">
              <span
                className="material-symbols-outlined text-white text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-extrabold tracking-tight text-primary leading-none">
                Amoura
              </span>
              <span className="text-[10px] font-bold text-on-surface-variant tracking-wider uppercase mt-0.5">
                CupidConnect
              </span>
            </div>
          </Link>

          {/* Menu links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[15px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/trang-chu"
            >
              Trang chủ
            </Link>
            <Link
              className="text-primary font-bold text-[15px] px-3.5 py-2 rounded-full bg-primary/10 transition-colors"
              href="/"
            >
              Giới thiệu
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[15px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/tim-kiem"
            >
              Khám phá
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[15px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container inline-flex items-center gap-1"
              href="/nhan-tin"
            >
              <span>Trò chuyện</span>
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            </Link>
            <Link
              className="text-on-surface-variant hover:text-primary font-semibold text-[15px] px-3.5 py-2 rounded-full transition-colors hover:bg-surface-container"
              href="/ho-so"
            >
              Hồ sơ
            </Link>
          </nav>

          {/* CTA Buttons */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              className="text-[14px] font-semibold text-on-surface hover:text-primary px-4 py-2 rounded-full hover:bg-surface-container transition-colors"
              href="/dang-nhap"
            >
              Đăng nhập
            </Link>
            <Link
              className="text-[14px] font-bold text-white px-5 py-2.5 rounded-full bg-gradient-to-r from-primary to-primary-container shadow-md shadow-primary/30 hover:opacity-95 transition-all duration-200"
              href="/dang-ky"
            >
              Đăng ký
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full">
        {/* 2. HERO BANNER THEO MẪU YMEETME */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-surface-container-low/40 to-surface pt-10 sm:pt-14 pb-16 lg:pb-24 border-b border-outline-variant/25">
          {/* Đường dây trang trí neon kết nối tinh tế như mẫu */}
          <div className="hidden lg:block absolute top-0 right-[28%] w-[2px] h-full bg-gradient-to-b from-emerald-400 via-primary-fixed to-amber-300 opacity-60 pointer-events-none">
            <div className="w-3.5 h-3.5 rounded-full border-2 border-emerald-500 bg-white absolute top-6 -left-[5px]"></div>
            <div className="w-3 h-3 rounded-full border-2 border-amber-400 bg-white absolute bottom-12 -left-[4px]"></div>
          </div>
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Hero Left Column */}
              <div className="lg:col-span-6 flex flex-col items-start z-10">
                <h1 className="text-3xl sm:text-4xl md:text-[46px] lg:text-[50px] font-extrabold text-on-surface leading-[1.2] tracking-tight mb-4">
                  Hẹn hò{" "}
                  <span className="text-primary underline decoration-primary/30 decoration-4 underline-offset-4">
                    an toàn - hiệu&nbsp;
                  </span>
                  <div>
                    <span className="text-primary underline decoration-primary/30 decoration-4 underline-offset-4">
                      <br />
                    </span>
                  </div>
                  <div>
                    <span className="text-primary underline decoration-primary/30 decoration-4 underline-offset-4">
                      quả
                    </span>
                    .<br />
                    <br />
                    <div>
                      Đăng ký{" "}
                      <span className="text-primary font-black">miễn phí</span>.
                      <br />
                      <br />
                    </div>
                    <div>
                      Trò chuyện{" "}
                      <span className="text-primary font-black">dễ dàng</span>.
                    </div>
                  </div>
                </h1>
                <p className="text-base sm:text-lg text-on-surface-variant font-medium mb-8">
                  Kết nối với{" "}
                  <strong className="text-on-surface font-extrabold underline decoration-primary decoration-2 underline-offset-2">
                    3.000.000+
                  </strong>{" "}
                  người độc thân trên toàn quốc.
                </p>
                {/* 3 Nút đăng ký nhanh dạng pill */}
                <div className="flex flex-col gap-3.5 w-full sm:w-[360px]">
                  {/* Nút Google */}
                  <Link
                    className="group w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-white border border-outline-variant/60 shadow-sm hover:shadow-md hover:border-outline-variant transition-all text-on-surface font-semibold text-sm"
                    href="/dang-nhap"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        fill="#EA4335"
                      />
                    </svg>
                    <span>Tiếp tục với Google</span>
                  </Link>

                  {/* Nút Số điện thoại (Gradient Đỏ/Hồng nổi bật) */}
                  <Link
                    className="group w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-gradient-to-r from-primary via-primary-container to-secondary-container shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/35 transition-all text-white font-bold text-sm"
                    href="/dang-ky"
                  >
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      phone
                    </span>
                    <span>Tiếp tục với số điện thoại</span>
                  </Link>

                  {/* Nút Facebook (Màu xanh dương) */}
                  <Link
                    className="group w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-[#1877F2] hover:bg-[#166fe5] shadow-sm hover:shadow-md transition-all text-white font-semibold text-sm"
                    href="/dang-nhap"
                  >
                    <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <span>Tiếp tục với Facebook</span>
                  </Link>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant font-medium">
                  <span className="material-symbols-outlined text-primary text-[16px]">
                    verified
                  </span>
                  <span>100% tài khoản đã qua xác thực sinh trắc học</span>
                </div>
              </div>

              {/* Hero Right Column: Minh họa 3D Isometric & Huy hiệu hẹn hò sáng tạo */}
              <div className="lg:col-span-6 relative flex items-center justify-center min-h-[420px] lg:min-h-[480px]">
                {/* Khung lục giác / Đám mây gradient hồng cam bao quanh */}
                <div className="relative w-[340px] sm:w-[420px] h-[360px] sm:h-[440px]">
                  {/* Polygon Background Shape */}
                  <div className="absolute inset-0 rounded-[48px] bg-gradient-to-tr from-primary/90 via-primary-container to-secondary-container p-1 shadow-[0_24px_60px_-15px_rgba(175,34,68,0.45)]">
                    <div className="w-full h-full rounded-[44px] bg-gradient-to-b from-[#2b1055]/30 via-primary/30 to-secondary-container/40 backdrop-blur-sm overflow-hidden relative">
                      {/* Decor grid/stars */}
                      <div className="absolute top-8 left-8 w-2 h-2 rounded-full bg-white/70 animate-ping"></div>
                      <div className="absolute top-24 right-12 w-2.5 h-2.5 rounded-full bg-white/60"></div>
                      <div className="absolute bottom-16 left-12 w-3 h-3 rounded-full bg-amber-300/80"></div>
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.2),transparent_70%)]"></div>

                      {/* 3D Rocket Space illustration */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                        {/* Speech bubble HELLO */}
                        <div className="absolute top-6 right-10 z-20 px-3.5 py-1.5 rounded-2xl bg-white text-primary font-black text-xs shadow-lg uppercase tracking-wider transform rotate-6 border border-pink-100 flex items-center gap-1 animate-bounce">
                          <span>HELLO! 👋</span>
                        </div>

                        {/* 3D Couple on Rocket Center Piece */}
                        <div className="relative flex flex-col items-center">
                          {/* Tên lửa màu tím - hồng neon */}
                          <div className="w-36 h-56 sm:w-44 sm:h-64 relative flex items-center justify-center">
                            <div className="absolute inset-x-8 inset-y-2 bg-gradient-to-t from-indigo-700 via-primary to-pink-400 rounded-full transform -rotate-45 shadow-2xl flex items-center justify-center border-2 border-white/40">
                              {/* Wings */}
                              <div className="absolute -left-5 bottom-8 w-8 h-14 bg-secondary rounded-l-full transform -rotate-12"></div>
                              <div className="absolute -right-5 bottom-8 w-8 h-14 bg-secondary rounded-r-full transform rotate-12"></div>
                              {/* Thrust flame */}
                              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-8 h-12 bg-gradient-to-b from-amber-300 via-orange-500 to-transparent rounded-b-full blur-[1px]"></div>
                            </div>

                            {/* 3D Avatar Boy */}
                            <div className="absolute top-10 left-2 sm:left-4 z-10 flex flex-col items-center transform hover:scale-105 transition-transform">
                              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden ring-4 ring-white shadow-xl bg-blue-100">
                                <img
                                  alt="Avatar Male"
                                  className="w-full h-full object-cover"
                                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCj8xeicjsLG1jwQ9gyqhGD3-CKVQoIp59Dc580DulX3ofBT3NKgCQCCAFmP2Z9Gz1-qnJdNGVdolLrFEwlz0yjt8r3DcMzRLIwv94PwpjwF2mFSVpiAKEw-IkN2RurN2y9H9X2Y4DUnDh3CNpgc45oByq2TeqCKhqTWst668fhejg7t1AbTdXacJL4KduUJ4CHayrL5WjJGRTS0WCgpNZkfUkVIm-R0qUPl7A9htCZ"
                                />
                              </div>
                              <span className="mt-1 px-2 py-0.5 rounded-full bg-white/95 text-[10px] font-bold text-on-surface shadow">
                                Minh Khang, 27
                              </span>
                            </div>

                            {/* 3D Avatar Girl */}
                            <div className="absolute top-2 right-2 sm:right-4 z-10 flex flex-col items-center transform hover:scale-105 transition-transform">
                              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden ring-4 ring-white shadow-xl bg-pink-100">
                                <img
                                  alt="Avatar Female"
                                  className="w-full h-full object-cover"
                                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAbcUM4CuhX6zLfcSVmDITtWxjVQzGaKqCu6nHqhKYCuPPGcaidOo2dSyQT9jgEED-vdqMg4Wp_MWO7sUQS6ZJjDMKjD64UO4TJmpH-TbgYeCgJVecRhBUsmpeh-5k-71U0CN1YzNcJspOz3F0czxrecIF3nH8uXpz0bK0dJ8qQP_h0HwIrk9VtaYTII5PuRgfhw1NU_hAcCT-X2JYyN8WgheO1HsgxYP2YO2mZzJA1"
                                />
                              </div>
                              <span className="mt-1 px-2 py-0.5 rounded-full bg-white/95 text-[10px] font-bold text-primary shadow">
                                Bảo Ngọc, 24
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Badge trái tim bay nổi (Góc trái trên) */}
                  <div className="absolute -top-4 -left-6 z-20 bg-white p-2.5 rounded-2xl shadow-xl border border-pink-100 flex items-center gap-2 transform -rotate-6">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-white">
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        favorite
                      </span>
                    </div>
                    <div className="pr-1">
                      <p className="text-[11px] font-extrabold text-on-surface leading-tight">Matched!</p>
                      <p className="text-[9px] text-on-surface-variant">Tương thích 96%</p>
                    </div>
                  </div>

                  {/* Badge Cảm xúc Emoji hôn gió (Góc phải dưới) */}
                  <div className="absolute -bottom-4 right-10 z-20 bg-white px-3 py-2 rounded-2xl shadow-xl border border-pink-100 flex items-center gap-2 transform rotate-6">
                    <span className="text-xl">😘</span>
                    <span className="text-xs font-bold text-primary">Vừa thích bạn!</span>
                  </div>

                  {/* Badge Tinh cầu nhỏ (Góc trái trên ngoài) */}
                  <div className="absolute top-1/2 -left-8 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 p-0.5 shadow-lg">
                    <div className="w-full h-full rounded-full bg-surface-container-lowest flex items-center justify-center">
                      <span
                        className="material-symbols-outlined text-primary text-[20px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        volunteer_activism
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PHẦN TESTIMONIALS */}
        <section className="py-16 md:py-24 bg-surface-container-low/50">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-on-surface tracking-tight">
                Người dùng nói gì về Amoura CupidConnect
              </h2>
              <p className="text-sm md:text-base text-on-surface-variant mt-2 font-normal">
                Hàng ngàn câu chuyện tình đẹp đã nở hoa từ những kết nối chân thành đầu tiên.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Testimonial 1 */}
              <div className="rounded-3xl bg-white p-7 border border-outline-variant/30 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-serif text-2xl font-bold mb-5 shadow-sm shadow-primary/20">
                    “
                  </div>
                  <h3 className="text-base font-extrabold text-on-surface mb-1">Thanks</h3>
                  <p className="text-xs font-semibold text-on-surface-variant mb-4">
                    Sơn Tùng, 26 tuổi
                  </p>
                  <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                    Nhờ Amoura mà tôi đã tìm được một nửa của mình, tụi mình yêu nhau được 6 tháng
                    rồi nên không quên quay lại review vote 5 sao! :)
                  </p>
                </div>
                <div className="flex items-center text-amber-400 gap-0.5 pt-3 border-t border-outline-variant/20">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="rounded-3xl bg-white p-7 border border-outline-variant/30 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#0070f3] text-white flex items-center justify-center font-serif text-2xl font-bold mb-5 shadow-sm">
                    “
                  </div>
                  <h3 className="text-base font-extrabold text-on-surface mb-1">Cảm ơn nhiều ạ</h3>
                  <p className="text-xs font-semibold text-on-surface-variant mb-4">
                    Như Quỳnh, 23 tuổi
                  </p>
                  <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                    Cảm ơn rất nhiều, thật sự cảm ơn app đã giúp mình gặp được người tuyệt vời nhất
                    với mình. Tính năng gọi video an toàn làm mình an tâm hơn nhiều.
                  </p>
                </div>
                <div className="flex items-center text-amber-400 gap-0.5 pt-3 border-t border-outline-variant/20">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="rounded-3xl bg-white p-7 border border-outline-variant/30 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-serif text-2xl font-bold mb-5 shadow-sm shadow-primary/20">
                    “
                  </div>
                  <h3 className="text-base font-extrabold text-on-surface mb-1">Amazing experience</h3>
                  <p className="text-xs font-semibold text-on-surface-variant mb-4">
                    Phương Uyên, 25 tuổi
                  </p>
                  <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                    Tôi đã tìm thấy một nửa của mình trên Amoura CupidConnect. Cảm ơn app và những
                    người đã tạo ra ứng dụng này rất nhiều vì sự tinh tế.
                  </p>
                </div>
                <div className="flex items-center text-amber-400 gap-0.5 pt-3 border-t border-outline-variant/20">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
              </div>

              {/* Testimonial 4 */}
              <div className="rounded-3xl bg-white p-7 border border-outline-variant/30 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-full bg-[#0070f3] text-white flex items-center justify-center font-serif text-2xl font-bold mb-5 shadow-sm">
                    “
                  </div>
                  <h3 className="text-base font-extrabold text-on-surface mb-1">5 sao chất lượng</h3>
                  <p className="text-xs font-semibold text-on-surface-variant mb-4">
                    Tuấn Anh, 29 tuổi
                  </p>
                  <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                    Nhờ app mà tôi tìm được người bạn gái đồng điệu về âm nhạc và lối sống. Xác thực
                    khuôn mặt kỹ càng nên không lo gặp tài khoản ảo lừa gạt!
                  </p>
                </div>
                <div className="flex items-center text-amber-400 gap-0.5 pt-3 border-t border-outline-variant/20">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className="material-symbols-outlined text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Slider Carousel Indicator Dots */}
            <div className="flex items-center justify-center gap-2 mt-10">
              <span className="w-8 h-1.5 rounded-full bg-outline-variant/50"></span>
              <span className="w-8 h-1.5 rounded-full bg-outline-variant/50"></span>
              <span className="w-8 h-1.5 rounded-full bg-primary"></span>
              <span className="w-8 h-1.5 rounded-full bg-outline-variant/50"></span>
              <span className="w-8 h-1.5 rounded-full bg-outline-variant/50"></span>
            </div>
          </div>
        </section>

        {/* 4. KHỐI TẢI APP */}
        <section className="py-16 md:py-24 bg-white border-b border-outline-variant/25 overflow-hidden">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Cột Trái */}
              <div className="lg:col-span-6 flex flex-col items-start">
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-on-surface leading-[1.25] tracking-tight mb-8">
                  Tải app Amoura ngay để làm quen với những người trong khu vực của bạn!
                </h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  {/* Mã QR */}
                  <div className="p-3 rounded-2xl bg-white border-2 border-outline-variant/40 shadow-sm shrink-0">
                    <svg className="w-28 h-28" fill="currentColor" viewBox="0 0 100 100">
                      <path d="M0,0 h30 v30 h-30 z M5,5 v20 h20 v-20 z M10,10 h10 v10 h-10 z" />
                      <path d="M70,0 h30 v30 h-30 z M75,5 v20 h20 v-20 z M80,10 h10 v10 h-10 z" />
                      <path d="M0,70 h30 v30 h-30 z M5,75 v20 h20 v-20 z M10,80 h10 v10 h-10 z" />
                      <rect height="6" width="6" x="36" y="6" />
                      <rect height="6" width="12" x="48" y="6" />
                      <rect height="6" width="8" x="36" y="18" />
                      <rect height="6" width="10" x="52" y="18" />
                      <rect height="6" width="8" x="6" y="36" />
                      <rect height="8" width="6" x="18" y="48" />
                      <rect height="6" width="6" x="36" y="36" />
                      <rect height="6" width="8" x="46" y="36" />
                      <rect height="8" width="6" x="58" y="36" />
                      <rect height="6" width="8" x="70" y="36" />
                      <rect height="6" width="10" x="84" y="36" />
                      <rect height="8" width="10" x="36" y="48" />
                      <rect height="12" width="6" x="52" y="48" />
                      <rect height="6" width="8" x="64" y="48" />
                      <rect height="6" width="14" x="78" y="48" />
                      <rect height="8" width="6" x="36" y="62" />
                      <rect height="6" width="12" x="46" y="66" />
                      <rect height="6" width="14" x="64" y="62" />
                      <rect height="6" width="10" x="84" y="66" />
                      <rect height="6" width="8" x="36" y="78" />
                      <rect height="10" width="8" x="48" y="84" />
                      <rect height="8" width="6" x="62" y="78" />
                      <rect height="8" width="10" x="74" y="78" />
                      <rect height="6" width="18" x="74" y="90" />
                      <circle cx="50" cy="50" fill="#af2244" r="7" />
                    </svg>
                  </div>
                  {/* Hai nút Store */}
                  <div className="flex flex-col gap-3">
                    <Link
                      className="inline-flex items-center gap-3 px-5 py-2.5 rounded-xl bg-black text-white hover:bg-zinc-800 transition-all shadow-sm"
                      href="/dang-ky"
                    >
                      <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
                        <path
                          d="M3.61 2.37l10.97 10.97-3.26 3.26L2.34 3.73c.33-.77.92-1.28 1.27-1.36z"
                          fill="#EA4335"
                        />
                        <path
                          d="M18.87 11.23l-3.32-1.92-2.97 2.97 2.97 2.97 3.34-1.93c.96-.56.96-1.53-.02-2.09z"
                          fill="#4285F4"
                        />
                        <path
                          d="M2.34 20.27l8.98-12.87 3.26 3.26-10.97 10.97c-.35-.08-.94-.59-1.27-1.36z"
                          fill="#FBBC04"
                        />
                        <path
                          d="M14.58 13.34l-10.97 10.97c.7.28 1.58.11 2.24-.27l9.7-5.6-3.26-3.26-.01-.01z"
                          fill="#34A853"
                        />
                      </svg>
                      <div className="text-left">
                        <span className="block text-[10px] text-zinc-400 font-medium uppercase leading-none">
                          TẢI ỨNG DỤNG TRÊN
                        </span>
                        <span className="text-sm font-bold tracking-tight leading-tight">
                          Google Play
                        </span>
                      </div>
                    </Link>

                    <Link
                      className="inline-flex items-center gap-3 px-5 py-2.5 rounded-xl bg-black text-white hover:bg-zinc-800 transition-all shadow-sm"
                      href="/dang-ky"
                    >
                      <svg className="w-6 h-6 fill-white shrink-0" viewBox="0 0 24 24">
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.75 1.04-1.8 1.01-2.87-1 .04-2.17.67-2.8 1.41-.56.64-1.04 1.71-.97 2.76 1.13.09 2.15-.55 2.76-1.3" />
                      </svg>
                      <div className="text-left">
                        <span className="block text-[10px] text-zinc-400 font-medium uppercase leading-none">
                          TẢI VỀ TRÊN
                        </span>
                        <span className="text-sm font-bold tracking-tight leading-tight">
                          App Store
                        </span>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Cột Phải: Mockup Điện Thoại */}
              <div className="lg:col-span-6 relative flex items-center justify-center pt-6 lg:pt-0">
                <div className="relative w-full max-w-[500px] h-[520px] flex items-center justify-center">
                  {/* Mockup 1: Khám Phá */}
                  <Link
                    href="/tim-kiem"
                    className="relative z-20 w-[240px] sm:w-[260px] h-[480px] bg-white rounded-[38px] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.18)] border-4 border-zinc-800 block cursor-pointer transition-transform hover:scale-[1.02]"
                  >
                    <div className="w-20 h-4 bg-zinc-800 rounded-full mx-auto mb-1.5"></div>
                    <div className="w-full h-[calc(100%-24px)] rounded-[28px] bg-surface flex flex-col overflow-hidden relative border border-outline-variant/30">
                      <div className="px-3 pt-2 pb-1.5 flex items-center justify-between border-b border-outline-variant/20 bg-white">
                        <span className="text-xs font-bold text-on-surface">Khám phá</span>
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px]">tune</span>
                          <span className="material-symbols-outlined text-[16px]">notifications</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 px-3 py-1 bg-white text-[10px] font-bold border-b border-outline-variant/10">
                        <span className="text-primary border-b-2 border-primary pb-0.5">HOT</span>
                        <span className="text-on-surface-variant">Top người dùng</span>
                        <span className="text-on-surface-variant">Ảnh mới</span>
                      </div>
                      <div className="relative flex-1 m-2 rounded-2xl overflow-hidden shadow-sm">
                        <img
                          alt="Profile"
                          className="w-full h-full object-cover"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBfY7D5qsHheRo9KU6V3E45EFMmsDewCGuGnMR_Yd5Wg96uqUJNnPGuW6PcIcP-bBdohv-ilHPZVw5kAyuAymJ5d2olFvSEjMHomJK_-UYIQEY6MSSCIFzJ46fFtnFYG3_1uAjH6J3dLTls0RXx4-c2Zy4IU4Fj3JfL4_vR9nCEN34jS4TJFeCL9ujLYFYnip2-9R-fS6ppji0eyaZVHA64bOB3dUttyP_BAx6FPo1K"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-amber-400 text-black text-[9px] font-extrabold uppercase">
                          Nổi bật
                        </span>
                        <div className="absolute bottom-2 left-2 right-2 text-white">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-extrabold">Quỳnh Anh</span>
                            <span
                              className="material-symbols-outlined text-emerald-400 text-[13px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              verified
                            </span>
                          </div>
                          <p className="text-[9px] text-white/90">2002 • Hà Nội</p>
                        </div>
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[9px] font-bold text-white">
                          100%
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-4 py-2 bg-white">
                        <button className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-red-500 shadow-sm">
                          <span className="material-symbols-outlined text-[18px]">close</span>
                        </button>
                        <button className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-primary-container text-white flex items-center justify-center shadow-md shadow-primary/30">
                          <span
                            className="material-symbols-outlined text-[20px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            favorite
                          </span>
                        </button>
                        <button className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-amber-500 shadow-sm">
                          <span
                            className="material-symbols-outlined text-[18px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            star
                          </span>
                        </button>
                      </div>
                    </div>
                  </Link>

                  {/* Mockup 2: Trò chuyện */}
                  <Link
                    href="/nhan-tin"
                    className="absolute right-2 sm:right-6 top-6 z-10 w-[220px] sm:w-[240px] h-[450px] bg-white rounded-[36px] p-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.12)] border-4 border-zinc-700 block cursor-pointer transition-transform hover:scale-[1.02]"
                  >
                    <div className="w-18 h-3.5 bg-zinc-700 rounded-full mx-auto mb-1"></div>
                    <div className="w-full h-[calc(100%-20px)] rounded-[26px] bg-white flex flex-col overflow-hidden border border-outline-variant/30 text-[10px]">
                      <div className="px-3 pt-2 pb-1.5 flex items-center justify-between border-b border-outline-variant/20">
                        <span className="font-extrabold text-on-surface text-xs">Trò chuyện</span>
                        <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                          search
                        </span>
                      </div>
                      <div className="m-2 p-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-white font-bold flex items-center justify-between text-[9px] shadow-sm">
                        <span>Ưu đãi MIỄN PHÍ mỗi ngày!</span>
                        <span className="px-1.5 py-0.5 rounded bg-white text-orange-600 text-[8px]">
                          Sử dụng
                        </span>
                      </div>
                      <div className="px-2 py-1 flex items-center gap-2 overflow-x-hidden border-b border-outline-variant/10">
                        <div className="flex flex-col items-center">
                          <div className="w-9 h-9 rounded-full ring-2 ring-primary p-0.5">
                            <img
                              alt="User"
                              className="w-full h-full object-cover rounded-full"
                              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAyWvrVTMMhRR69JzdFcBxJwR9fRZKzIGkPop36ucQBkLHSMSKv47gQ27_HdEHDsDauKjWqoxQVKpNj6Z3Q9lURuFrZUYHnNR1eXHG4nPbFCSpXhbyhX0SBvmOJ2DeZAdM7VVMJPVD0VVQlCF85yXMvqP-Ice9dcFpvgt0bubQJKJNw38eApXJla9EfSWg_f1Cw3y4iWwNiBiackDXZAju_uKU3KUVR_2dEfm5RPoDL"
                            />
                          </div>
                          <span className="text-[8px] mt-0.5 font-semibold text-on-surface">Minh Yến</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-9 h-9 rounded-full ring-2 ring-primary p-0.5">
                            <img
                              alt="User"
                              className="w-full h-full object-cover rounded-full"
                              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnYo2ieEMHHXMbJpb92LPQLnmyoB8yc7vaz-9sHMhVLQvkf9nCmSjtTAz0PyrWe3v81zUkxwXudSft62Fl6UjGAytjRbxJyEXnJeGrpdw1VHpXErGlabTtFDsmmLUv6iyhCevsilOol_eTAb340mt_uJc9UQX1cPBY1T0_WBDbvEjhmjWZF59MmLiwMAJNivgdBzWtPnEwsIaAaYNFvhxmB7ELwHFr88iILSJTsxjw"
                            />
                          </div>
                          <span className="text-[8px] mt-0.5 font-semibold text-on-surface">Huyền Diệu</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-9 h-9 rounded-full ring-2 ring-primary p-0.5">
                            <img
                              alt="User"
                              className="w-full h-full object-cover rounded-full"
                              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDCvJM3hkotfBUtHOs7o9yRciM9Fv-vpjw6Jt5a905jrjPr34xa9r5L8qNeN7W3jowavGDR0ckqcgYZfw28ac1HZAF3cH5QT-EDAi0MaDZAmfl-knhEvygeQfq-XnNgZZQz-6mGdsFkpsqqCCWAnetodWjgf1phCblBL8OXwowSYkozfTaKkjdNDsprkcWvq8z6P1NZQ_TUGAoKYWj5kDQFPWdhY7rkoaLYvxEKNI5Y"
                            />
                          </div>
                          <span className="text-[8px] mt-0.5 font-semibold text-on-surface">Bảo Trâm</span>
                        </div>
                      </div>
                      <div className="flex-1 divide-y divide-outline-variant/10 p-1">
                        <div className="p-1.5 flex items-center gap-2 hover:bg-surface-container rounded-lg">
                          <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden shrink-0">
                            <img
                              alt="User"
                              className="w-full h-full object-cover"
                              src="https://lh3.googleusercontent.com/aida-public/AB6AXuASsUJ_Mneci92rqLfuKMqAHrzhD_yBK4MGDZBRNE27oFUJHHtFWRdS-GXQ9qObzFq2KshYjYjBqT3uSYZ57c2JXzOc4dQzIpqIXt32G1L4eIGgZqJRjI0boQrhbeDcZl4IrntkfhjpMGcqmDV0TrOBr4o5V_D6xoqkLJS0omFNDIomYclDGq5fwqKeQDhf4wZVin5j-eYRjCJTwKgBYZ75yuTt-IN-2pMYYBnfum1H"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-on-surface truncate text-[10px]">
                                Thu Quỳnh • 1998
                              </span>
                              <span className="text-[8px] text-on-surface-variant">12:12</span>
                            </div>
                            <p className="text-[8px] text-primary font-medium truncate">
                              Cuộc đối thoại mới bắt đầu...
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 5. FOOTER */}
      <footer className="w-full bg-white pt-14 pb-12 border-t border-outline-variant/30 text-on-surface-variant text-xs">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link className="inline-flex items-center gap-2" href="/trang-chu">
              <span
                className="material-symbols-outlined text-primary text-[24px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                favorite
              </span>
              <span className="text-2xl font-extrabold text-primary tracking-tight">Amoura</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-10">
            {/* Cột 1: Thông tin doanh nghiệp */}
            <div className="lg:col-span-5 pr-4 space-y-2">
              <h3 className="text-xs font-black text-on-surface uppercase tracking-wider mb-2">
                CÔNG TY TNHH AMOURA CONNECT VIỆT NAM
              </h3>
              <p className="leading-relaxed">
                Địa chỉ: Tầng 18, toà nhà Capital Tower, Số 109 Trần Hưng Đạo, Phường Cửa Nam, Quận Hoàn Kiếm, Thành phố Hà Nội.
              </p>
              <p>Điện thoại: 024 66 879 572</p>
              <p>Mã số doanh nghiệp: 0108341206</p>
              <p>Ngày cấp: 27/06/2018.</p>
              <p>Nơi cấp: Sở Kế hoạch và Đầu tư thành phố Hà Nội.</p>
              <p className="pt-2 text-on-surface-variant/80">
                © 2025 Amoura Connect Co., Ltd. All rights reserved.
              </p>
              <div className="pt-3">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-sky-400 bg-sky-50 text-sky-800 text-[11px] font-bold shadow-sm">
                  <span className="material-symbols-outlined text-[18px] text-sky-600">verified</span>
                  <span>ĐÃ THÔNG BÁO BỘ CÔNG THƯƠNG</span>
                </span>
              </div>
            </div>

            {/* Cột 2: Pháp lý */}
            <div className="lg:col-span-2 space-y-2.5">
              <h4 className="text-xs font-black text-on-surface uppercase tracking-wider mb-3">Pháp lý</h4>
              <ul className="space-y-2">
                <li><a className="hover:text-primary transition-colors" href="#">Điều khoản</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Chính sách bảo mật</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Chương trình an toàn</a></li>
              </ul>
            </div>

            {/* Cột 3: Trợ giúp */}
            <div className="lg:col-span-2 space-y-2.5">
              <h4 className="text-xs font-black text-on-surface uppercase tracking-wider mb-3">Trợ giúp</h4>
              <ul className="space-y-2">
                <li><a className="hover:text-primary transition-colors" href="#">Câu hỏi thường gặp</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Hỗ trợ thanh toán</a></li>
                <li>
                  <span>Hotline: </span>
                  <strong className="text-on-surface font-bold">0936332079</strong>
                  <div className="text-[11px] text-on-surface-variant">(Từ 8-22h từ T2 - CN)</div>
                </li>
                <li>
                  <span>Email: </span>
                  <a className="text-primary hover:underline" href="mailto:contact@amoura.love">contact@amoura.love</a>
                </li>
              </ul>
            </div>

            {/* Cột 4: Kết nối */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-black text-on-surface uppercase tracking-wider mb-3">Kết nối</h4>
              <ul className="space-y-2 mb-4">
                <li><a className="hover:text-primary transition-colors" href="#">Liên hệ</a></li>
                <li><a className="hover:text-primary transition-colors" href="#">Blog chia sẻ</a></li>
              </ul>
              <div className="p-3 rounded-xl border border-outline-variant/40 bg-surface-container-low max-w-[220px]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                    <span
                      className="material-symbols-outlined text-[16px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      favorite
                    </span>
                  </div>
                  <div>
                    <p className="font-extrabold text-[11px] text-on-surface leading-tight">Amoura Vietnam</p>
                    <p className="text-[9px] text-on-surface-variant">154K followers</p>
                  </div>
                </div>
                <button className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded bg-[#1877F2] text-white text-[10px] font-bold hover:bg-[#166fe5] transition-colors">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>Follow Page</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* NÚT NỔI GỬI TIN NHẮN / SEND MESSAGE */}
      <div className="fixed bottom-0 right-6 z-50">
        <Link
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-t-xl bg-gradient-to-r from-primary via-primary-container to-secondary-container text-white font-bold text-xs shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          href="/nhan-tin"
        >
          <span className="material-symbols-outlined text-[16px]">chat</span>
          <span>Send message / Hỗ trợ</span>
        </Link>
      </div>
    </div>
  );
}
