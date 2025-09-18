import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu as MenuIcon, X } from "lucide-react";
import type { Variants } from "framer-motion";

function useImageAspectRatio(src?: string) {
  const [ratio, setRatio] = React.useState<number | null>(null); // ratio = width / height
  React.useEffect(() => {
    if (!src) { setRatio(null); return; }
    const img = new Image();
    img.src = src;
    const apply = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setRatio(img.naturalWidth / img.naturalHeight);
      }
    };
    if (img.complete) apply();
    else img.onload = apply;
    return () => { img.onload = null; };
  }, [src]);
  return ratio;
}

/**
 * リラクゼーションサロンの単一ページサイト（スマホ優先）
 * 変更点：
 * - トップ直下に「一言メッセージ」セクション（背景 #C3DBC5）
 * - 施術メニュー：アコーディオン（同時展開は1つのみ、+/- 表示、下部に「メニュー詳細」）
 * - ふわっと優しい開閉アニメーション
 * - 2枚のイメージが端で重なるセクション
 * - 店舗情報（営業時間/定休日/所在地/アクセス/Google Map リンク）
 * - Q&A（アコーディオン）
 * - 【追加】一言メッセージに固定背景画像（パララックス風）
 * - 【追加】各メニューのフルスクリーン詳細モーダル（上半分=ヘッダー＋本文 / 下半分=画像）
 */

// ======================= 設定 =======================
const COMPANY_NAME = "";
const RESERVE_URL = "https://b.hpr.jp/kr/hp/H000170177";

// 配信ベース（/ or /FINE/）に追従するURLを生成
const withBase = (p: string) =>
  new URL(p.replace(/^\/+/i, ""), self.location.origin + import.meta.env.BASE_URL).toString();

// カルーセル画像（差し替え可）
const carouselImages = [
  { src: withBase("assets/top1.jpg"), alt: "" },
  { src: withBase("assets/top2.png"), alt: "" },
  { src: withBase("assets/top3.png"), alt: "" },
];

// スタッフ日記（デモ）
const diaryPosts = [
  { id: 1, title: "9月のおすすめアロマ『ラベンダー』", date: "2025-09-01" },
  { id: 2, title: "むくみ対策ストレッチのコツ", date: "2025-08-25" },
  { id: 3, title: "夏の疲れにヘッドスパが人気", date: "2025-08-18" },
];

// 一言メッセージ：固定背景画像（任意で差し替え可）
const messageBg = withBase("assets/message.png"); // 画像を置かない場合は空文字でもOK
const SOFT_EASE: [number, number, number, number] = [0.25, 0.8, 0.25, 1];

const HeaderHeight = 64; // px
const MENU_BG = withBase("assets/menubg.jpg"); // ハンバーガーメニュー背景

const navItems = [
  { id: "menu", label: "施術メニュー" },
  { id: "info", label: "店舗情報" },
  { id: "qa", label: "Q&A" },
  { id: "blog", label: "スタッフ日記" },
];

/* ======================= 型 ======================= */
export type MenuItem = { label: string; price: string; note?: string };

/** 各グループ末尾に「メニュー詳細」ボタンを置くためのターゲット名（menuDetailMap のキー）を追加 */
export type MenuGroup = { name: string; items: MenuItem[]; detailTarget?: string };

/** カテゴリ下部の「メニュー詳細」を隠したい場合のフラグを追加（例：オイルボディ、マタニティ） */
export type MenuCategory = {
  title: string;
  description?: string;
  items?: MenuItem[];      // 従来互換（中カテゴリなし）
  groups?: MenuGroup[];    // 新規：中カテゴリ（内訳）
  hideCategoryDetail?: boolean;
};

/** 画像のズーム＆表示位置調整用（% 指定のパン＋scale） */
type ImageTransform = {
  scale?: number;                 // 1 = 等倍
  x?: number;                     // 左右移動（%）。正=右、負=左
  y?: number;                     // 上下移動（%）。正=下、負=上
  objectFit?: "cover" | "contain";
  objectPosition?: string;        // 例: "center top"
};

/** 詳細データ（行間／画像調整に対応） */
type MenuDetail = {
  description: string;
  image: string;
  lineHeight?: number;            // 例: 1.9
  imageTransform?: ImageTransform;
};

// メニュー詳細（必要に応じて差し替え）
const menuDetailMap: Record<string, MenuDetail> = {
  "ドライヘッドスパ": {
    description:
      "水もオイルも使わないヘッドスパです。\nそのままでもお受けいただけますが\nお着替えもご用意しております。\n眠りを誘う心地よさをぜひ体験してください。",
    image: withBase("assets/headSpaImg.jpg"),
    lineHeight: 1.9,
    imageTransform: { scale: 1.08, x: 0, y: -6, objectFit: "cover" },
  },
  "英国式リフレクソロジー": {
    description:
      "足裏にある、お体の様々な器官へ影響のある反射区を\n指などを使って刺激していきます。\n足裏は痛いというイメージをお持ちの方にこそ、\nぜひ味わって頂きたい奥深い心地よさです。",
    image: withBase("assets/engRefleImg.jpg"),
    imageTransform: { scale: 1.05, x: 2, y: 0 },
  },
  "ボディケア": {
    description:
      "服を着たまま、全身をしっかり揉みほぐします。\nオイルなどは苦手、という方にもおすすめです。\nゆったりとした施術着もご用意しております。",
    image: withBase("assets/bodyCareImg.jpg"),
  },
  "オイルボディ\nアロマテラピートリートメント": {
    description:
      "アロマの香りによるリラクゼーション効果と\nオイルトリートメントによる相乗効果が期待できます。\nアロマはご体調や気分に合わせてブレンド致します。\n心地良いホットストーン付きです。\nショートコースのみホットストーンはついておりません。",
    image: withBase("assets/aromaImg.jpg"),
    imageTransform: { scale: 1.12, y: -4 },
  },
  "オイルボディ\nハワイアンロミロミ": {
    description:
      "その昔、ハワイの王族や貴族の健康・美容法として\n用いられてきた贅沢なトリートメントです。\nホットストーンも併用し、温めながらほぐしていきます。\n※50分コースのみホットストーンはついておりません。",
    image: withBase("assets/romiromiImg.jpg"),
  },
  "インディバ": {
    description:
      "インディバとは、スペインの物理学者である\nホセ・カルベット博士が開発した「高周波温熱機器」です。\n通常、外部からは温めることのできない身体内部に\n電磁波エネルギーを利用して摩擦熱を発生させ\n体内温度を上げることによって血液やリンパの流れを改善し、\n免疫や代謝アップに大きな力を発揮します。",
    image: withBase("assets/indivaImg.jpg"),
    imageTransform: { scale: 1.06, x: -2, y: 1 },
  },
  "マタニティリフレ": {
    description:
      "マタニティの方のためのリフレクソロジーです。\nご懐妊直後から、予定日当日までお受け頂けます。\nマタニティーコースは経験豊富なベテランスタッフが\n子宮や婦人科系の反射区を外して施術を行います。\n※同意書に記入を御願いしております。",
    image: withBase("assets/maternityImg.jpg"),
  },
  "マタニティボディ": {
    description:
      "マタニティの方のためのボディケアです。\nご懐妊直後から、予定日当日までお受け頂けます。\nマタニティコースは経験豊富なベテランスタッフが\n施術を行いますので安心してお受けください。\n※同意書に記入を御願いしております。",
    image: withBase("assets/maternityImg.jpg"),
  },
  "オプション": {
    description:
      "ヘッド・ハンド・延長など、お好みに合わせて気になる部位をメインコースにプラスできます。",
    image: withBase("assets/green_01.jpg"),
    imageTransform: { scale: 1, x: 0, y: 0, objectFit: "contain" },
  },
};

// 万一辞書にないタイトルでも動くように
const defaultDetail = (title: string): MenuDetail => ({
  description: `${title}の詳細は準備中です。\nご希望・お悩みに合わせた施術をご提案します。`,
  image: withBase("assets/light.jpg"),
  lineHeight: 1.9,
});

/* ======================= メニュー（サンプル兼本番） ======================= */
const menuData: MenuCategory[] = [
  // 左上
  {
    title: "ドライヘッドスパ",
    groups: [
      {
        name: "", items: [
          { label: "30分", price: "￥3,840" },
          { label: "50分", price: "￥6,100" },
        ]
      },
    ],
  },
  {
    title: "英国式リフレクソロジー",
    groups: [
      {
        name: "", items: [
          { label: "45分", price: "￥5,980" },
          { label: "60分", price: "￥8,500" },
          { label: "90分", price: "￥11,940" },
          { label: "120分", price: "￥15,080" },
        ]
      },
      { name: "延長", items: [{ label: "15分", price: "￥2,000" }] },
    ],
  },

  // 左中
  {
    title: "ボディケア",
    groups: [
      {
        name: "", items: [
          { label: "60分", price: "￥7,880" },
          { label: "90分", price: "￥11,340" },
          { label: "120分", price: "￥14,490" },
        ]
      },
      { name: "延長", items: [{ label: "15分", price: "￥2,000" }] },
    ],
  },

  // 左下（マタニティ） — カテゴリ下部の詳細は非表示、各グループ末尾に設置
  {
    title: "マタニティ",
    hideCategoryDetail: true,
    groups: [
      {
        name: "リフレクソロジー",
        items: [
          { label: "30分", price: "￥4,180" },
          { label: "30分", price: "￥4,680" },
          { label: "60分", price: "￥8,700" },
          { label: "90分", price: "￥12,440" },
        ],
        detailTarget: "マタニティリフレ",
      },
      {
        name: "ボディケア",
        items: [
          { label: "45分", price: "￥6,200" },
          { label: "60分", price: "￥8,150" },
          { label: "90分", price: "￥11,700" },
        ],
        detailTarget: "マタニティボディ",
      },
      {
        name: "ボディケア＋リフレクソロジー",
        items: [{ label: "90分", price: "￥12,000" }],
      },
    ],
  },

  // 右上（オイルボディ） — カテゴリ下部の詳細は非表示、各グループ末尾に設置
  {
    title: "オイルボディ",
    hideCategoryDetail: true,
    groups: [
      {
        name: "ハワイアン ロミロミ",
        items: [
          { label: "50分", price: "￥7,500" },
          { label: "80分", price: "￥11,520" },
          { label: "110分", price: "￥15,180" },
        ],
        detailTarget: "オイルボディハワイアンロミロミ",
      },
      {
        name: "アロマテラピー トリートメント",
        items: [
          { label: "50分", price: "￥7,500" },
          { label: "80分", price: "￥11,520" },
          { label: "110分", price: "￥15,180" },
        ],
        detailTarget: "オイルボディアロマテラピートリートメント",
      },
      { name: "オイルボディ延長", items: [{ label: "15分", price: "￥2,300" }] },
    ],
  },

  // 右中（インディバ）
  {
    title: "インディバ",
    groups: [
      {
        name: "", items: [
          { label: "60分", price: "￥9,750" },
          { label: "90分", price: "￥14,040" },
          { label: "120分", price: "￥17,940" },
        ]
      },
      { name: "延長", items: [{ label: "15分", price: "￥2,500" }] },
    ],
  },

  // 右下（オプション）
  {
    title: "オプション",
    groups: [
      { name: "インディバ", items: [{ label: "30分", price: "￥5,000" }] },
      { name: "オイルボディ", items: [{ label: "30分", price: "￥4,600" }] },
      { name: "パウダーリフレ", items: [{ label: "30分", price: "￥4,000" }] },
      { name: "オイルリフレ", items: [{ label: "30分", price: "￥4,500" }] },
      { name: "ハンドリフレ", items: [{ label: "20分", price: "￥2,680" }] },
      { name: "首肩リフレ", items: [{ label: "10分", price: "￥1,380" }] },
      { name: "ヘッド", items: [{ label: "20分", price: "￥2,750" }] },
      { name: "ボディケア", items: [{ label: "30分", price: "￥3,950" }] },
    ],
  },
];

// Q&A デモ
const qaItems = [
  { q: "予約をしなくても施術を受けることは出来ますか？", a: "空き枠があればご案内可能です。直前はお電話が確実です。" },
  { q: "施術をしやすい服装や着替えは必要ですか？", a: "動きやすい服装でお越しください。必要に応じてお着替え・紙ショーツ等もご用意しています。" },
  { q: "どんな症状に効果がありますか？", a: "肩こり・首こり・眼精疲労・むくみ・冷え・睡眠の質の向上などリラックス効果が期待できます（治療行為ではありません）。" },
  { q: "妊娠していても施術を受けられますか？", a: "体調を最優先に、横向き・仰向け中心の施術で対応します。メニューにより可否が異なりますので事前にご相談ください。" },
  { q: "駐車場はありますか？", a: "近隣にコインパーキングがございます。場所はご予約時にご案内します。" },
  { q: "駐輪場はありますか？", a: "店舗前または近隣に駐輪スペースをご案内します。混雑時はお声がけください。" },
  { q: "カードでの支払いは可能ですか？", a: "現金・各種クレジットカード・交通系IC・主要QR決済に対応しています。" },
  { q: "それぞれのコースは組み合わせも可能ですか？", a: "可能です。お好みに合わせて時間内での組み合わせ・配分も承ります。" },
  { q: "施術するスタッフに男性はいますか？", a: "在籍状況により異なります。ご希望があれば予約時にお伝えください。" },
  { q: "会員登録は必要ですか？", a: "不要です。初めての方もそのままご予約・ご来店いただけます。" },
];

// ======================= 本体 =======================
export default function RelaxationSalonSite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [deferSections, setDeferSections] = useState(false);
  const [openMenuTitle, setOpenMenuTitle] = useState<string | null>(null); // 同時展開は1つのみ
  const msgRatio = useImageAspectRatio(messageBg);

  // ★詳細（上半分=ヘッダー+本文／下半分=画像）
  const [detail, setDetail] = useState<(MenuDetail & { title: string }) | null>(null);
  const openDetail = (title: string) => {
    const d = menuDetailMap[title] ?? defaultDetail(title);
    setDetail({ title, ...d });
  };

  const slides = useMemo(() => carouselImages.filter((s) => s.src && s.src.trim().length > 0), []);
  const safeIndex = slides.length ? index % slides.length : 0;

  // 画像プリロード
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  useEffect(() => {
    slides.forEach((s) => {
      const img = new Image();
      img.src = s.src;
      if (img.complete) {
        setLoadedMap((m) => ({ ...m, [s.src]: true }));
      } else {
        img.onload = () => setLoadedMap((m) => ({ ...m, [s.src]: true }));
        img.onerror = () => setLoadedMap((m) => ({ ...m, [s.src]: false }));
      }
    });
  }, [slides]);

  const latestDiaryTitle = useMemo(() => {
    const sorted = [...diaryPosts].sort((a, b) => (a.date < b.date ? 1 : -1));
    return sorted[0]?.title ?? "最新記事を準備中";
  }, []);

  // オートプレイ
  useEffect(() => {
    if (!isAutoPlay || slides.length <= 1) return;
    const id = setInterval(() => {
      const next = (safeIndex + 1) % slides.length;
      const nextSrc = slides[next]?.src;
      if (nextSrc && loadedMap[nextSrc] === false) {
        setIndex(next);
        return;
      }
      if (nextSrc && loadedMap[nextSrc]) setIndex(next);
      else if (nextSrc) {
        const img = new Image();
        img.src = nextSrc;
        const fallback = setTimeout(() => setIndex(next), 2000);
        img.onload = () => { clearTimeout(fallback); setIndex(next); };
        img.onerror = () => { clearTimeout(fallback); setIndex(next); };
      }
    }, 8000);
    return () => clearInterval(id);
  }, [isAutoPlay, slides.length, safeIndex, slides, loadedMap]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (detail) setDetail(null);
        else setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, menuOpen]);

  useEffect(() => {
    const t = window.setTimeout(() => setDeferSections(true), 200);
    return () => window.clearTimeout(t);
  }, []);

  // メニュー表示/詳細表示中は背面スクロールを止める
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = (menuOpen || !!detail) ? "hidden" : original || "";
    return () => { document.body.style.overflow = original; };
  }, [menuOpen, detail]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      setMenuOpen(false);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-dvh bg-[#C3DBC5] text-[#374037] overflow-x-hidden">
      {/* ===== Fixed Header ===== */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent border-transparent" style={{ height: HeaderHeight, paddingTop: "env(safe-area-inset-top)" }}>
        <div className="max-w-screen-md mx-auto h-full px-4 flex items-center justify-between">
          <div className="text-base font-semibold tracking-wide text-white">{COMPANY_NAME}</div>
          <button aria-label="メニューを開く" className="p-2 rounded-xl hover:bg-white/10 active:scale-[0.98] transition" onClick={() => setMenuOpen(true)}>
            <MenuIcon className="h-6 w-6 text-white" />
          </button>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <section id="top" className="relative w-screen h-[100svh] overflow-hidden" style={{ paddingTop: 0 }}>
        <div className="absolute inset-0 bg-black" onMouseEnter={() => setIsAutoPlay(false)} onMouseLeave={() => setIsAutoPlay(true)}>
          <AnimatePresence mode="sync">
            {slides[safeIndex] && (
              <motion.img
                key={slides[safeIndex].src}
                src={slides[safeIndex].src}
                alt={slides[safeIndex].alt}
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1 }}
                transition={{ opacity: { duration: 1, ease: "easeInOut" }, scale: { duration: 8, ease: "linear" } }}
                style={{ willChange: "opacity, transform" }}
                loading="eager"
                decoding="async"
              />
            )}
          </AnimatePresence>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />

        {/* ロゴ（中央配置・画面幅の50%） */}
        <a
          href="#top"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          aria-label="トップへ"
        >
          <img
            src={withBase("assets/logo.png")}
            alt="ロゴ"
            className="w-[50vw] h-auto drop-shadow-md"
            loading="eager"
            decoding="async"
          />
        </a>

        {/* スタッフ日記（予約ボタンの上に表示） */}
        <div className="absolute left-3 right-3 bottom-20 sm:bottom-24 z-20">
          <div className="rounded-2xl bg-transparent backdrop-blur-0 p-4 shadow-none flex items-center gap-3">
            <div className="min-w-0">
              <p className="text-sm text-white/90">スタッフ日記・最新</p>
              <p className="text-sm font-semibold leading-snug truncate text-white">
                {latestDiaryTitle}
              </p>
            </div>
          </div>
        </div>

        {/* 予約ボタン */}
        <div className="absolute left-3 right-3 bottom-3 z-20">
          <a href={RESERVE_URL} className="block w-full text-center rounded-2xl border border-white/90 bg-transparent text-white font-semibold py-3 hover:bg-white/10 focus:bg-white/10 focus:outline-none active:scale-[0.99] transition shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]">
            ネット予約はこちら
          </a>
        </div>
      </section>

      {/* ===== Main Content ===== */}
      <main className="max-w-screen-md mx-auto pb-16">
        {deferSections && (
          <>
            {/* 一言メッセージ（中央配置・広めの領域／固定背景） */}
            {/* <Section id="message" title="">
              <div
                className="relative px-5 py-12 sm:py-16 flex items-center justify-center"
                style={{
                  minHeight: "56vh",
                  backgroundColor: "#C3DBC5",
                  backgroundImage: messageBg ? `url(${messageBg})` : undefined,
                  backgroundSize: "contain",
                  // backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                  backgroundAttachment: messageBg ? ("fixed" as const) : undefined,
                }}
              >
                <div className="relative z-10 w-full text-white" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}>
                  <OneWordMessageTyping
                    line1="「来てよかった」"
                    line2="そう言って頂けるサロンであるために"
                  />
                </div>
              </div>
            </Section> */}
            <Section id="message" title="">
              <div
                className="relative w-full bg-[#C3DBC5] bg-no-repeat bg-center bg-contain"
                style={{
                  // 画像の幅/高さで自動計算（比率が未取得の瞬間は16/9で仮置き）
                  aspectRatio: msgRatio ?? 16 / 9,
                  backgroundImage: messageBg ? `url(${messageBg})` : undefined,
                }}
              >
                {/* テキストは高さに影響を与えないよう絶対配置に移動 */}
                <div className="absolute inset-0 flex items-center justify-center px-5 py-12 sm:py-16">
                  <div className="relative z-10 w-full text-white" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}>
                    <OneWordMessageTyping
                      line1="「来てよかった」"
                      line2="そう言って頂けるサロンであるために"
                    />
                  </div>
                </div>
              </div>
            </Section>

            {/* 施術メニュー（アコーディオン：大→中→小） */}
            <Section id="menu" title="施術メニュー">
              <div className="space-y-3">
                {menuData.map((cat) => (
                  <MenuAccordion3
                    key={cat.title}
                    category={cat}
                    isOpen={openMenuTitle === cat.title}
                    onToggle={() =>
                      setOpenMenuTitle((prev) => (prev === cat.title ? null : cat.title))
                    }
                    onOpenDetail={openDetail}
                  />
                ))}
              </div>
              <p className="text-xs mt-2">※ 表示価格は税込。指名料・延長は別途。</p>
            </Section>

            {/* イメージ画像（端が重なるデザイン） */}
            <Section id="images" title="">
              <div className="relative w-full h-[500px] sm:h-72 overflow-hidden">
                {/* イメージ1（右側） */}
                <img
                  src={withBase("assets/light.jpg")}
                  alt="イメージ1"
                  className="absolute right-0 bottom-[30px] w-[62%] max-w-none h-auto shadow-md object-cover"
                />
                {/* イメージ2（左側） */}
                <img
                  src={withBase("assets/green_01.jpg")}
                  alt="イメージ2"
                  className="absolute left-0 bottom-1 w-[50%] max-w-none h-auto shadow-md object-cover"
                  style={{ transform: "translateX(-4%)" }}
                />
              </div>
            </Section>

            {/* 店舗情報 */}
            <Section id="info" title="店舗情報">
              <div className="bg-white shadow-md p-4 space-y-4 text-sm">
                <div>
                  <h3 className="font-semibold">営業時間・定休日</h3>
                  <p className="mt-1 leading-relaxed">
                    12:00～20:00（当日最終受付19時）<br />
                    毎週月曜定休（祝日も含む）<br />
                    年末年始など臨時休業あり。HP上でお知らせします。
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div>
                    <h3 className="font-semibold">所在地</h3>
                    <p className="mt-1 leading-relaxed">
                      〒252-0303 神奈川県相模原市南区相模大野6丁目19-11<br />
                      大野レジデンスA202
                    </p>
                  </div>
                </div>
                {/* グーグルマップ */}
                <MapEmbed src={"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d286.99391960021654!2d139.4340180420257!3d35.529849058870326!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6018fec67cbe8583%3A0x719d610da43bd9e0!2z44CSMjUyLTAzMDMg56We5aWI5bed55yM55u45qih5Y6f5biC5Y2X5Yy655u45qih5aSn6YeO77yW5LiB55uu77yR77yZ4oiS77yR77yRIOWkp-mHjuODrOOCuOODh-ODs-OCue-8oQ!5e0!3m2!1sja!2sjp!4v1757504162469!5m2!1sja!2sjp"} />

                <div>
                  <h3 className="font-semibold">アクセス</h3>
                  <p className="mt-1 leading-relaxed">
                    相模大野駅より徒歩5分、銀座大野商店街入ってすぐの<br />
                    駐車場を超えたところを左折。<br />
                    大野レジデンスA棟というアパートの二階になります。
                  </p>
                </div>
              </div>
            </Section>

            {/* Q&A */}
            <Section id="qa" title="Q&A">
              <div className="divide-y divide-emerald-100 bg-white shadow-md">
                {qaItems.map((it, i) => (
                  <QA key={i} q={it.q} a={it.a} />
                ))}
              </div>
            </Section>
          </>
        )}
      </main>

      {/* ===== Menu Detail: Fullscreen（★フェード／上半分=ヘッダー+本文・下半分=画像） ===== */}
      <AnimatePresence>
        {detail && (
          <>
            {/* 背景の薄暗い幕（タップで閉じる） */}
            <motion.button
              type="button"
              aria-label="詳細を閉じる"
              className="fixed inset-0 z-[70] bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: SOFT_EASE }}
              onClick={() => setDetail(null)}
            />

            {/* 本体：フルスクリーン（フェードのみ） */}
            <motion.div
              className="fixed inset-0 z-[71] grid grid-rows-2"
              role="dialog"
              aria-modal="true"
              aria-label={`${detail.title}の詳細`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: SOFT_EASE }}
              style={{ backgroundColor: "#374037" }}  // 全体の基調色（落ち着いた緑）
            >
              {/* === 上半分：ヘッダー＋本文 === */}
              <div className="min-h-0 flex flex-col">
                {/* ヘッダー（本文と同色の緑） */}
                <div
                  className="relative flex items-center justify-center h-14 sm:h-16 border-b border-black/10"
                  style={{ paddingTop: "env(safe-area-inset-top)", backgroundColor: "#374037", color: "#FFF" }}
                >
                  <h3 className="text-base sm:text-lg font-semibold">{detail.title}</h3>
                  <button
                    onClick={() => setDetail(null)}
                    aria-label="閉じる"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg:black/5 active:scale-[0.98] transition"
                    style={{ color: "#FFF" }}
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* 本文（中央揃え／任意改行／行間可変） */}
                <div className="flex-1 overflow-y-auto px-0 sm:px-8 py-4">
                  <p
                    className="text-center whitespace-pre-line text-[11px] sm:text-base"
                    style={{ lineHeight: detail.lineHeight ?? 3.9, color: "#FFF" }}
                  >
                    {detail.description}
                  </p>
                </div>
              </div>

              {/* === 下半分：イメージ画像（ズーム・位置調整可） === */}
              <div className="relative overflow-hidden">
                <img
                  src={detail.image}
                  alt={`${detail.title}のイメージ`}
                  className="absolute inset-0 w-full h-full"
                  style={{
                    objectFit: detail.imageTransform?.objectFit ?? "cover",
                    objectPosition: detail.imageTransform?.objectPosition,
                    transform: `translate(${detail.imageTransform?.x ?? 0}%, ${detail.imageTransform?.y ?? 0}%) scale(${detail.imageTransform?.scale ?? 1})`,
                    transformOrigin: "center center",
                  }}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Fullscreen Menu (Hamburger) ===== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }}>
            <motion.aside
              className="absolute inset-0 h-full w-full shadow-xl border-l border-emerald-100 relative overflow-hidden"
              style={{
                backgroundImage: MENU_BG ? `url(${MENU_BG})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundColor: MENU_BG ? undefined : "#ffffff",
              }}
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              aria-label="サイトメニュー"
            >
              <div className="relative z-10 h-full flex flex-col">
                <div className="h-16 px-4 flex items-center justify-between border-b border-transparent bg-transparent">
                  <span className="font-semibold">{COMPANY_NAME}</span>
                  <button aria-label="メニューを閉じる" className="p-2 rounded-xl hover:bg-white/10" onClick={() => setMenuOpen(false)}>
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <nav className="p-3">
                  <ul className="space-y-9">
                    {navItems.map((item) => (
                      <li key={item.id}>
                        <button onClick={() => scrollTo(item.id)} className="w-full px-4 py-3 rounded-xl text-center text-[15px] font-medium hover:bg-emerald-50/20 transition">
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="p-4 pt-12">
                  <div className="grid grid-cols-2 gap-2">
                    <a href="tel:0123456789" className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-white/80 shadow hover:bg-white">電話</a>
                    <a href={RESERVE_URL} className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg:white/80 shadow hover:bg-white">ネット予約</a>
                  </div>
                </div>
                <button aria-label="メニューを閉じる" className="absolute inset-0 -z-10" onClick={() => setMenuOpen(false)} tabIndex={-1} />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 小さめコンポーネント ---------- */
function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  // 画面の下1/3を“無効ゾーン”にする設定
  const VIEWPORT_TRIGGER = {
    once: true,
    amount: 0.01,
    margin: "0px 0px -15% 0px",
  };
  return (
    <section id={id} className="scroll-mt-20 mb-10">
      {/* タイトルが先に浮かび上がる */}
      {title && (
        <div className="mb-9">
          <motion.h2
            className="mb-[4px] text-center text-2xl sm:text-3xl font-bold tracking-wide"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_TRIGGER}
            transition={{ duration: 0.9, ease: SOFT_EASE }}
            style={{ willChange: "opacity, transform" }}
          >
            {title}
          </motion.h2>

          {/* 白い細線：画面幅の1/2、左→右に伸びる（両端フェード） */}
          <motion.div
            className="mx-auto h-[2px] w-[50vw] max-w-[680px] rounded-full bg-white"
            initial={{ scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={VIEWPORT_TRIGGER}
            transition={{ delay: 0.15, duration: 1.1, ease: SOFT_EASE }}
            style={{
              originX: 0,
              willChange: "transform, opacity",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
              maskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            }}
          />
        </div>
      )}

      {/* コンテンツは少し遅れて表示 */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_TRIGGER}
        transition={{ delay: 0.6, duration: 1.0, ease: SOFT_EASE }}
        style={{ willChange: "opacity, transform" }}
      >
        {children}
      </motion.div>
    </section>
  );
}

/* ===== 3階層アコーディオン（大→中→小） ===== */
function MenuAccordion3({
  category,
  isOpen,
  onToggle,
  onOpenDetail,
}: {
  category: MenuCategory;
  isOpen: boolean;
  onToggle: () => void;
  onOpenDetail: (title: string) => void;
}) {
  // groups 未指定でも従来 items をそのまま表示できるように正規化
  const normalizeGroups = (c: MenuCategory): MenuGroup[] => {
    if (c.groups && c.groups.length) return c.groups;
    return [{ name: "", items: c.items ?? [] }]; // 中カテゴリなし → 無名グループ
  };

  const groups = normalizeGroups(category);
  const anyGroupHasDetail = groups.some((g) => !!g.detailTarget);

  return (
    <div
      className="bg-[#C3DBC5] border border-emerald-100/70 overflow-hidden"
      style={{ marginTop: 0 }}
    >
      {/* 大カテゴリ */}
      <button
        onClick={onToggle}
        className="w-full list-none cursor-pointer px-12 py-5 flex items-center justify-between hover:bg-emerald-50"
      >
        <span className="font-semibold" style={{ fontSize: 18 }}>
          {category.title}
        </span>
        <span className="shrink-0 ml-2" style={{ fontSize: 18 }}>
          {isOpen ? "－" : "+"}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-8 text-sm">
              {/* 中カテゴリ（内訳） */}
              {groups.map((grp, gi) => (
                <div key={(grp.name || "default") + gi}>
                  {grp.name && (
                    <h4 className="text-[18px] font-bold opacity-70 mt-2">{grp.name}</h4>
                  )}

                  <ul className="divide-y divide-emerald-50">
                    {grp.items.map((it, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between py-5 pl-[5.5rem] pr-[1rem]"
                      >
                        <span style={{ fontSize: 18 }}>{it.label}</span>
                        <span className="font-semibold" style={{ fontSize: 18 }}>
                          {it.price}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* グループ末尾の詳細ボタン（任意） */}
                  {grp.detailTarget && (
                    <div className="p-3 pr-[1rem] text-right">
                      <button
                        onClick={() => onOpenDetail(grp.detailTarget!)}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-mt bg-[#374037] text-white shadow hover:opacity-95 active:scale-[0.99] transition"
                        style={{ fontSize: 20 }}
                        aria-label={`${grp.detailTarget}の詳細を表示`}
                      >
                        メニュー詳細
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {category.description && (
                <p className="text-xs text-gray-600">{category.description}</p>
              )}

              {/* カテゴリ下部の詳細ボタン（グループ詳細を使う場合は非表示） */}
              {!category.hideCategoryDetail && !anyGroupHasDetail && (
                <div className="p-3 text-right">
                  <button
                    onClick={() => onOpenDetail(category.title)}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-mt bg-[#374037] text-white shadow hover:opacity-95 active:scale-[0.99] transition"
                    style={{ fontSize: 20 }}
                    aria-label={`${category.title}の詳細を表示`}
                  >
                    メニュー詳細
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function QA({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-start justify-between hover:bg-emerald-50"
      >
        <span className="font-medium pr-4 text-left">{q}</span>
        <span className="shrink-0 ml-2">{open ? "?" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="qa"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 text-sm">{a}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MapEmbed({ src }: { src: string }) {
  const style: React.CSSProperties = { border: 0 };
  return (
    <div className="w-full h-64 md:h-80 rounded-xl overflow-hidden shadow">
      <iframe
        src={src}
        width="100%"
        height="100%"
        style={style}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Google Map"
      />
    </div>
  );
}

/** タイピング風（1文字ずつフェードイン） */
function OneWordMessageTyping({
  line1,
  line2,
}: {
  line1: string;
  line2: string;
}) {
  // 各文字の出現間隔（ゆっくり）
  const CHAR_STAGGER = 0.07; // 秒
  const LINE_GAP = 0.6; // 1行目→2行目の間隔

  // 2行目の開始遅延＝1行目の文字数×間隔＋少し間
  const delayLine2 = Array.from(line1).length * CHAR_STAGGER + LINE_GAP;

  const linesContainer: Variants = {
    hidden: {},
    show: {
      transition: {
        // 行コンテナ（TypingLine）自体の切替は即時、各行の中で文字がstaggerされる
      },
    },
  };

  return (
    <motion.div
      className="w-full max-w-screen-md text-center"
      variants={linesContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      aria-label="一言メッセージ"
    >
      <TypingLine
        text={line1}
        baseDelay={0}
        charStagger={CHAR_STAGGER}
        className="font-semibold leading-relaxed"
        style={{ fontSize: 19 }}
      />
      <TypingLine
        text={line2}
        baseDelay={delayLine2}
        charStagger={CHAR_STAGGER}
        className="mt-3 font-medium leading-relaxed"
        style={{ fontSize: 19 }}
      />
    </motion.div>
  );
}

/** 1行分：文字を分解して順番にフェードイン */
function TypingLine({
  text,
  baseDelay = 0,
  charStagger = 0.06,
  className,
  style,
}: {
  text: string;
  baseDelay?: number; // 行の開始遅延
  charStagger?: number; // 文字ごとの遅延
  className?: string;
  style?: React.CSSProperties;
}) {
  const lineVariants: Variants = {
    hidden: { opacity: 1 }, // 行自体は表示、子（文字）で制御
    show: {
      transition: {
        staggerChildren: charStagger,
        delayChildren: baseDelay,
      },
    },
  };

  const charVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        duration: 0.28,
        ease: "easeOut",
      },
    },
  };

  // 空白も維持したいので普通の space は &nbsp; に
  const chars = Array.from(text).map((ch) => (ch === " " ? "\u00A0" : ch));

  return (
    <motion.p className={className} style={style} variants={lineVariants}>
      {chars.map((ch, i) => (
        <motion.span key={i} variants={charVariants}>
          {ch}
        </motion.span>
      ))}
    </motion.p>
  );
}
