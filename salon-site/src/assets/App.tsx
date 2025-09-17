// import React, { useEffect, useMemo, useState } from "react";
// import { AnimatePresence, motion } from "framer-motion";
// import {
//   Menu as MenuIcon,
//   X,
//   CalendarDays,
//   ChevronRight,
//   // MessageCircle,
//   MapPin,
//   Leaf,
// } from "lucide-react";

// /**
//  * リラクゼーションサロンの単一ページサイト（モバイルファースト）
//  * - ヒーロー（トップ画像）は初期表示で画面を完全に覆う（左右余白なし / 100svh）
//  * - 固定ヘッダーは透過でヒーローの上に重ねて表示
//  * - ハンバーガー → 右から左にスライドでメニュー表示
//  * - 画面下部の固定ボタンは廃止
//  * - ヒーロー下部にスタッフ日記の最新タイトルをオーバーレイ
//  */

// const COMPANY_NAME = "";
// const RESERVE_URL = "#reserve";
// const LINE_URL = "#line";

// // カルーセル画像（差し替え可）
// const carouselImages = [
//   { src: "assets/top1.jpg", alt: "" },
//   { src: "assets/top2.png", alt: "" },
//   { src: "assets/top3.png", alt: "" },
// ];

// // スタッフ日記（デモ）
// const diaryPosts = [
//   { id: 1, title: "9月のおすすめアロマ『ラベンダー』", date: "2025-09-01" },
//   { id: 2, title: "むくみ対策ストレッチのコツ", date: "2025-08-25" },
//   { id: 3, title: "夏の疲れにヘッドスパが人気", date: "2025-08-18" },
// ];

// const HeaderHeight = 64; // px
// const LeftLogoVisibleWidth = 56; // メニュー展開時に左に残す幅
// const MENU_BG = "assets/top1.jpg";

// const navItems = [
//   { id: "menu", label: "MENU" },
//   { id: "access", label: "アクセス" },
//   { id: "flow", label: "フローチャート" },
//   { id: "qa", label: "Q&A" },
//   { id: "diary", label: "スタッフ日記" },
//   { id: "line", label: "LINE" },
// ];

// const menuData = [
//   {
//     title: "ドライヘッド",
//     items: [
//       { label: "30分", price: "¥3,880" },
//       { label: "60分", price: "¥6,100" },
//       { label: "90分", price: "¥9,800" },
//     ],
//   },
//   {
//     title: "リフレ",
//     items: [
//       { label: "30分", price: "¥3,500" },
//       { label: "45分", price: "¥4,800" },
//     ],
//   },
//   {
//     title: "ボディ",
//     items: [
//       { label: "40分", price: "¥4,200" },
//       { label: "60分", price: "¥5,800" },
//     ],
//   },
//   {
//     title: "オイルボディ",
//     items: [
//       { label: "ロミロミ", price: "¥4,200" },
//       { label: "アロマ", price: "¥5,800" },
//     ],
//   },
//   {
//     title: "インディバ",
//     items: [
//       { label: "40分", price: "¥4,200" },
//       { label: "60分", price: "¥5,800" },
//     ],
//   },
//   {
//     title: "マタニティ",
//     items: [
//       { label: "40分", price: "¥4,200" },
//       { label: "60分", price: "¥5,800" },
//     ],
//   },
//   {
//     title: "オプション",
//     items: [
//       { label: "40分", price: "¥4,200" },
//       { label: "60分", price: "¥5,800" },
//     ],
//   },
// ];

// export default function RelaxationSalonSite() {
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [index, setIndex] = useState(0);
//   const [isAutoPlay, setIsAutoPlay] = useState(true);
//   const [deferSections, setDeferSections] = useState(false);

//   const slides = useMemo(
//     () => carouselImages.filter((s) => s.src && s.src.trim().length > 0),
//     []
//   );
//   const safeIndex = slides.length ? index % slides.length : 0;

//   // 画像プリロード（白フラッシュ/読み込み遅延対策）
//   const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
//   useEffect(() => {
//     slides.forEach((s) => {
//       const img = new Image();
//       img.src = s.src;
//       if (img.complete) {
//         setLoadedMap((m) => ({ ...m, [s.src]: true }));
//       } else {
//         img.onload = () => setLoadedMap((m) => ({ ...m, [s.src]: true }));
//       }
//     });
//   }, [slides]);

//   const latestDiaryTitle = useMemo(() => {
//     const sorted = [...diaryPosts].sort((a, b) => (a.date < b.date ? 1 : -1));
//     return sorted[0]?.title ?? "最新記事を準備中";
//   }, []);

//   // オートプレイ（次画像の読み込みが完了してから切替）
//   useEffect(() => {
//     if (!isAutoPlay || slides.length <= 1) return;
//     const id = setInterval(() => {
//       const next = (safeIndex + 1) % slides.length;
//       const nextSrc = slides[next]?.src;
//       if (nextSrc && loadedMap[nextSrc]) {
//         setIndex(next);
//       } else if (nextSrc) {
//         const img = new Image();
//         img.src = nextSrc;
//         img.onload = () => setIndex(next);
//       }
//     }, 8000);
//     return () => clearInterval(id);
//   }, [isAutoPlay, slides.length, safeIndex, slides, loadedMap]);

//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") setMenuOpen(false);
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, []);

//   useEffect(() => {
//     const t = window.setTimeout(() => setDeferSections(true), 300);
//     return () => window.clearTimeout(t);
//   }, []);

//   useEffect(() => {
//     const media = window.matchMedia("(prefers-reduced-motion: reduce)");
//     if (media.matches) setIsAutoPlay(false);
//   }, []);

//   useEffect(() => {
//     const original = document.body.style.overflow;
//     document.body.style.overflow = menuOpen ? "hidden" : original || "";
//     return () => { document.body.style.overflow = original; };
//   }, [menuOpen]);

//   const scrollTo = (id: string) => {
//     const el = document.getElementById(id);
//     if (el) {
//       setMenuOpen(false);
//       el.scrollIntoView({ behavior: "smooth", block: "start" });
//     }
//   };

//   return (
//     <div className="min-h-dvh bg-emerald-50 text-stone-800">
//       {/* ===== Fixed Header: 透過でヒーロー上に重ねる ===== */}
//       <header
//         className="fixed top-0 left-0 right-0 z-50 bg-transparent border-transparent"
//         style={{ height: HeaderHeight, paddingTop: "env(safe-area-inset-top)" }}
//       >
//         <div className="max-w-screen-md mx-auto h-full px-4 flex items-center justify-between">
//           {/* Left: Logo */}
//           {/* <a
//             href="#top"
//             className="flex items-center gap-2 shrink-0"
//             onClick={(e) => {
//               e.preventDefault();
//               scrollTo("top");
//             }}
//           >
//             <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-200 text-emerald-700 shadow-sm">
//               <Leaf className="h-5 w-5" aria-hidden />
//             </span>
//             <span className="sr-only">トップへ戻る</span>
//           </a> */}

//           {/* Center: Company Name */}
//           <div className="text-base font-semibold tracking-wide text-white">
//             {COMPANY_NAME}
//           </div>

//           {/* Right: Hamburger */}
//           <button
//             aria-label="メニューを開く"
//             className="p-2 rounded-xl hover:bg-emerald-100 active:scale-[0.98] transition"
//             onClick={() => setMenuOpen(true)}
//           >
//             <MenuIcon className="h-6 w-6 text-white" />
//           </button>
//         </div>
//       </header>

//       {/* ===== HERO: 画面全体を覆うフルブリード（左右余白なし） ===== */}
//       <section
//         id="top"
//         className="relative w-screen h-[100svh] overflow-hidden"
//         style={{ paddingTop: 0 }}
//       >
//         {/* 背景：黒下地（白フラッシュ防止） */}
//         <div
//           className="absolute inset-0 bg-black"
//           onMouseEnter={() => setIsAutoPlay(false)}
//           onMouseLeave={() => setIsAutoPlay(true)}
//         >
//           {/* アクティブ1枚だけをマウントしてクロスフェード（新規はズームアウト） */}
//           <AnimatePresence mode="sync">
//             {slides[safeIndex] && (
//               <motion.img
//                 key={slides[safeIndex].src}
//                 src={slides[safeIndex].src}
//                 alt={slides[safeIndex].alt}
//                 className="absolute inset-0 h-full w-full object-cover"
//                 initial={{ opacity: 0, scale: 1.1 }} // 新しく入る画像：少し大きく
//                 animate={{ opacity: 1, scale: 1 }} // ゆっくり 1.05 → 1
//                 exit={{ opacity: 0, scale: 1 }} // 退場はズームなし
//                 transition={{
//                   opacity: { duration: 1, ease: "easeInOut" },
//                   scale: { duration: 4, ease: "easeOut" },
//                 }}
//                 style={{ willChange: "opacity, transform" }}
//                 loading="eager"
//                 decoding="async"
//               />
//             )}
//           </AnimatePresence>
//         </div>

//         {/* 上部フェード（読みやすさ向上） */}
//         <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />

//         {/* ヒーロー左上 1/4位置のロゴ */}
//         <a
//           href="#top"
//           className="absolute left-3 top-[25svh] z-20 md:left-6"
//           aria-label="トップへ"
//         >
//           <img
//             src="assets/logo.png" // ← ロゴ画像のパスに合わせて変更
//             alt="リラクゼーションサロン FINE ロゴ"
//             className="h-15 w-auto md:h-16 lg:h-20 drop-shadow-md"
//             loading="eager"
//             decoding="async"
//           />
//         </a>

//         {/* キャプションのみ（ドットは削除） */}
//         <div className="absolute bottom-3 left-3 right-3 flex items-center justify-start">
//           <div className="text-white/95 text-sm drop-shadow-sm">
//             {slides[safeIndex]?.alt || ""}
//           </div>
//         </div>

//         {/* スタッフ日記（ヒーロー下部にオーバーレイ） */}
//         <div className="absolute bottom-3 left-3 right-3">
//           <div className="rounded-2xl bg-transparent backdrop-blur-0 p-4 shadow-none flex items-center gap-3">
//             {/* <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
//               <MessageCircle className="h-5 w-5" aria-hidden />
//             </div> */}
//             <div className="min-w-0">
//               <p className="text-sm text-white/90">スタッフ日記・最新</p>
//               <p className="text-sm font-semibold leading-snug truncate text-white">
//                 {latestDiaryTitle}
//               </p>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* ===== Main Content（以降は通常の幅・左右余白あり） ===== */}
//       <main className="max-w-screen-md mx-auto px-4 pb-16">
//         {/* MENU */}
//         {deferSections && (
//           <>
//             <Section id="menu" title="MENU">
//               <div className="space-y-3">
//                 {menuData.map((m) => (
//                   <MenuAccordion
//                     key={m.title}
//                     title={m.title}
//                     items={m.items}
//                   />
//                 ))}
//               </div>
//               <p className="text-xs text-stone-500 mt-2">
//                 ※ 表示価格は税込。指名料・延長は別途。
//               </p>
//             </Section>

//             {/* アクセス */}
//             <Section id="access" title="アクセス">
//               <div className="flex items-start gap-3">
//                 <div className="shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
//                   <MapPin className="h-5 w-5" />
//                 </div>
//                 <div className="text-sm leading-relaxed">
//                   〒000-0000 東京都○○区△△1-2-3 2F
//                   <br />
//                   ○○駅 東口から徒歩3分
//                   <div className="mt-2 flex gap-2">
//                     <a
//                       href="#"
//                       className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs shadow hover:opacity-90"
//                     >
//                       Googleマップで開く
//                     </a>
//                     <a
//                       href="#contact"
//                       onClick={(e) => {
//                         e.preventDefault();
//                         window.alert(
//                           "アクセスの詳細はお問い合わせください（ダミー）"
//                         );
//                       }}
//                       className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-700 text-xs"
//                     >
//                       道順を問い合わせ
//                     </a>
//                   </div>
//                 </div>
//               </div>
//             </Section>

//             {/* Q&A */}
//             <Section id="qa" title="Q&A">
//               <div className="divide-y divide-emerald-100 rounded-2xl bg-white shadow-md">
//                 <QA
//                   q="当日の予約はできますか？"
//                   a="空き枠があれば可能です。お電話が確実です。"
//                 />
//                 <QA
//                   q="男性も利用できますか？"
//                   a="可能です。メニューにより制限がある場合は表記します。"
//                 />
//                 <QA
//                   q="クレジットカードは使えますか？"
//                   a="各種カード/電子マネーに対応しています。"
//                 />
//               </div>
//             </Section>

//             {/* スタッフ日記 */}
//             <Section id="diary" title="スタッフ日記">
//               <div className="space-y-3">
//                 {diaryPosts.map((p) => (
//                   <article
//                     key={p.id}
//                     className="rounded-2xl bg-white p-4 shadow-md"
//                   >
//                     <h3 className="font-semibold">{p.title}</h3>
//                     <p className="text-xs text-stone-500 mt-1">
//                       {formatDate(p.date)}
//                     </p>
//                     <p className="text-sm mt-2 text-stone-700">
//                       （本文ダミー）心と身体をゆるめるワンポイントなどをお届けします。
//                     </p>
//                   </article>
//                 ))}
//               </div>
//             </Section>

//             {/* LINE セクション（任意） */}
//             <Section id="line" title="LINE">
//               <div className="rounded-2xl bg-white p-4 shadow-md flex items-center justify-between gap-4">
//                 <div>
//                   <p className="text-sm">最新情報やクーポンはLINEで配信中。</p>
//                   <a
//                     href={LINE_URL}
//                     className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm shadow hover:opacity-95"
//                   >
//                     友だち追加 <ChevronRight className="h-4 w-4" />
//                   </a>
//                 </div>
//                 <div className="shrink-0 w-28 h-28 bg-emerald-50 rounded-xl grid place-items-center text-emerald-700 text-xs">
//                   QRコード
//                 </div>
//               </div>
//             </Section>
//           </>
//         )}
//       </main>

//       {/* ===== Fullscreen Menu (Hamburger) ===== */}
//       <AnimatePresence>
//         {menuOpen && (
//           <motion.div
//             className="fixed inset-0 z-[60]"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//           >
//             {/* 画面全体を覆うメニュー本体 */}
//             <motion.aside
//               className="absolute inset-0 h-full w-full shadow-xl border-l border-emerald-100 relative overflow-hidden"
//               style={{
//                 // 背景画像の指定（画像がない場合は背景色）
//                 backgroundImage: MENU_BG ? `url(${MENU_BG})` : undefined,
//                 backgroundSize: "cover",
//                 backgroundPosition: "center",
//                 backgroundRepeat: "no-repeat",
//                 backgroundColor: MENU_BG ? undefined : "#ffffff",
//               }}
//               initial={{ x: "100%" }}
//               animate={{ x: 0 }}
//               exit={{ x: "100%" }}
//               transition={{ type: "spring", stiffness: 320, damping: 30 }}
//               aria-label="サイトメニュー"
//             >
//               {/* 画像の上に半透明オーバーレイ（可読性用） */}
//               <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px]" />

//               {/* コンテンツ */}
//               <div className="relative z-10 h-full flex flex-col">
//                 <div className="h-16 px-4 flex items-center justify-between border-b border-emerald-100/60 bg-white/60 backdrop-blur-sm">
//                   <div className="flex items-center gap-2">
//                     <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-200 text-emerald-700">
//                       <Leaf className="h-5 w-5" />
//                     </span>
//                     <span className="font-semibold text-stone-700">
//                       {COMPANY_NAME}
//                     </span>
//                   </div>
//                   <button
//                     aria-label="メニューを閉じる"
//                     className="p-2 rounded-xl hover:bg-emerald-100"
//                     onClick={() => setMenuOpen(false)}
//                   >
//                     <X className="h-6 w-6" />
//                   </button>
//                 </div>

//                 <nav className="p-3">
//                   <ul className="space-y-1">
//                     {navItems.map((item) => (
//                       <li key={item.id}>
//                         <button
//                           onClick={() => scrollTo(item.id)}
//                           className="w-full px-4 py-3 rounded-xl text-left text-[15px] font-medium text-stone-800 hover:bg-emerald-50/70 flex items-center justify-between bg-white/70 backdrop-blur-sm"
//                         >
//                           {item.label}
//                           <ChevronRight className="h-4 w-4" />
//                         </button>
//                       </li>
//                     ))}
//                   </ul>
//                 </nav>

//                 {/* ハンバーガーメニュー内：予約ボタン */}
//                 <div className="mt-auto p-4">
//                   <a
//                     href={RESERVE_URL}
//                     className="inline-flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-emerald-600 text-white shadow hover:opacity-95"
//                   >
//                     <CalendarDays className="h-4 w-4" />
//                     予約する
//                   </a>
//                 </div>

//                 {/* 画面のどこをタップしても閉じられるように、下地クリック領域を配置（任意） */}
//                 <button
//                   aria-label="メニューを閉じる"
//                   className="absolute inset-0 -z-10"
//                   onClick={() => setMenuOpen(false)}
//                   tabIndex={-1}
//                 />
//               </div>
//             </motion.aside>
//           </motion.div>
//         )}
//       </AnimatePresence>

//     </div>
//   );
// }

// /* ---------- 小さめコンポーネント ---------- */
// function Section({
//   id,
//   title,
//   children,
// }: {
//   id: string;
//   title: string;
//   children: React.ReactNode;
// }) {
//   return (
//     <section id={id} className="scroll-mt-20 mt-8">
//       <h2 className="text-lg font-semibold text-stone-700 mb-3 flex items-center gap-2">
//         <span className="h-6 w-1.5 rounded-full bg-emerald-400" />
//         {title}
//       </h2>
//       {children}
//     </section>
//   );
// }

// function MenuAccordion({
//   title,
//   items,
//   note,
// }: {
//   title: string;
//   items: { label: string; price: string }[];
//   note?: string;
// }) {
//   const [open, setOpen] = useState(false);
//   return (
//     <details
//       open={open}
//       onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
//       className="rounded-2xl bg-white shadow-md border border-emerald-100/70 overflow-hidden"
//     >
//       <summary className="list-none cursor-pointer px-4 py-3 flex items-center justify-between hover:bg-emerald-50">
//         <span className="font-semibold text-stone-700">{title}</span>
//         <span className="shrink-0 text-emerald-600 ml-2">
//           {open ? "−" : "+"}
//         </span>
//       </summary>
//       <div className="px-4 pb-3 text-sm">
//         <ul className="divide-y divide-emerald-50">
//           {items.map((it, idx) => (
//             <li key={idx} className="flex items-center justify-between py-2">
//               <span className="text-stone-700">{it.label}</span>
//               <span className="font-semibold text-emerald-700">{it.price}</span>
//             </li>
//           ))}
//         </ul>
//         {note && <p className="mt-2 text-xs text-stone-500">{note}</p>}
//       </div>
//     </details>
//   );
// }

// function FlowStep({
//   n,
//   text,
//   last = false,
// }: {
//   n: number;
//   text: string;
//   last?: boolean;
// }) {
//   return (
//     <li>
//       <div className="flex items-center gap-3">
//         <div className="h-8 w-8 shrink-0 rounded-xl bg-emerald-100 text-emerald-700 grid place-items-center font-semibold">
//           {n}
//         </div>
//         <div className="flex-1 rounded-xl bg-white p-3 shadow-sm border border-emerald-100/60 text-stone-700">
//           {text}
//         </div>
//       </div>
//       {!last && (
//         <div className="flex justify-center my-1">
//           <ChevronRight className="h-4 w-4 text-emerald-400" />
//         </div>
//       )}
//     </li>
//   );
// }

// function QA({ q, a }: { q: string; a: string }) {
//   const [open, setOpen] = useState(false);
//   return (
//     <details
//       open={open}
//       onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
//     >
//       <summary className="list-none cursor-pointer px-4 py-3 flex items-start justify-between hover:bg-emerald-50">
//         <span className="font-medium text-stone-700 pr-4">{q}</span>
//         <span className="shrink-0 text-emerald-600 ml-2">
//           {open ? "−" : "+"}
//         </span>
//       </summary>
//       <div className="px-4 pb-4 text-sm text-stone-700">{a}</div>
//     </details>
//   );
// }

// function formatDate(s: string) {
//   try {
//     const d = new Date(s);
//     const y = d.getFullYear();
//     const m = `${d.getMonth() + 1}`.padStart(2, "0");
//     const day = `${d.getDate()}`.padStart(2, "0");
//     return `${y}年${m}月${day}日`;
//   } catch {
//     return s;
//   }
// }
