// aiIntroData.ts — nội dung + logic cổng truy cập cho trang giới thiệu /ai.
// Tách khỏi AiChatStation.tsx / ai.astro: thuần dữ liệu, không React, không DOM.
// Kế hoạch: tailieu/Ke_hoach_trang_gioi_thieu_AI_landing.md

import { PERSONAS, type PersonaDef } from "./aiPersonaData";

/** Bốn trạng thái của người mở /ai. */
export type AiGate = "signed-out" | "first-run" | "ready" | "banned";

export interface GateInput {
  /** Đã có phiên đăng nhập hợp lệ chưa. */
  signedIn: boolean;
  /**
   * Người dùng đã có khóa E2EE chưa.
   * `null` = không xác định được (bảng chưa migrate / truy vấn lỗi) → KHÔNG chặn oan.
   */
  hasKey: boolean | null;
  /** Tài khoản bị chặn (middleware đã redirect; đây là lớp thứ hai). */
  isBanned?: boolean;
}

/**
 * Quyết định trạng thái trang.
 * Thứ tự ưu tiên: banned > signed-out > first-run > ready.
 * `hasKey === null` được coi là đã có khóa để người dùng cũ không bị đẩy về onboarding
 * chỉ vì một truy vấn lỗi.
 */
export function resolveAiGate({ signedIn, hasKey, isBanned = false }: GateInput): AiGate {
  if (isBanned) return "banned";
  if (!signedIn) return "signed-out";
  if (hasKey === false) return "first-run";
  return "ready";
}

/**
 * Trạm chat (island nặng) chỉ được mount khi thật sự dùng được,
 * hoặc khi người dùng chủ động xin thiết lập khóa / xem lại bản giới thiệu.
 */
export function shouldMountChat(gate: AiGate, opts: { preview?: boolean; start?: boolean } = {}): boolean {
  if (opts.preview) return false;
  if (gate === "ready") return true;
  if (gate === "first-run") return Boolean(opts.start);
  return false;
}

/** `?preview=1` — xem lại trang giới thiệu dù đã có khóa. */
export function previewRequested(url: URL | string): boolean {
  try {
    const params = (typeof url === "string" ? new URL(url, "https://lyc.local") : url).searchParams;
    const raw = params.get("preview");
    return raw === "1" || raw === "true";
  } catch {
    return false;
  }
}

/** `?start=1` — bắt đầu onboarding ngay (chuyển từ landing sang trạm chat). */
export function startRequested(url: URL | string): boolean {
  try {
    const params = (typeof url === "string" ? new URL(url, "https://lyc.local") : url).searchParams;
    const raw = params.get("start");
    return raw === "1" || raw === "true";
  } catch {
    return false;
  }
}

export interface GateCta {
  label: string;
  href: string;
  /** Ghi chú nhỏ dưới nút (vì sao phải làm bước này). */
  note: string;
  icon: string;
}

export interface GateCopy {
  /** Nhãn nhỏ trên hero, kiểu "PUBLIC CHANNEL / GUEST". */
  eyebrow: string;
  kicker: string;
  title: string;
  lede: string;
  primary: GateCta;
  secondary: GateCta;
}

/**
 * Câu chữ theo từng cổng. `signed-out` là mặc định — đây là trải nghiệm
 * thay thế cho popup "YÊU CẦU ĐĂNG NHẬP" cũ.
 */
export const GATE_COPY: Record<AiGate, GateCopy> = {
  "signed-out": {
    eyebrow: "PUBLIC CHANNEL / GUEST SESSION",
    kicker: "EST. 1995 · 4 PERSONAS · ZERO-KNOWLEDGE",
    title: "Cyber_Cat AI",
    lede:
      "Một trạm trò chuyện với bốn nhân cách AI sống trong chiếc máy tính năm 1995 — mèo vàng linh vật, giáo sư mỹ thuật, hacker Y2K và một DJ synthwave. Mọi hội thoại được mã hóa ngay trên trình duyệt của bạn trước khi rời khỏi máy, nên trạm AI cần một tài khoản để giữ khóa mã hóa của riêng bạn.",
    primary: {
      label: "ĐĂNG NHẬP ĐỂ MỞ TRẠM",
      href: "/login?next=%2Fai",
      note: "Chỉ cần tài khoản Google — miễn phí, không nhận email quảng cáo.",
      icon: "🔑",
    },
    secondary: {
      label: "XEM TRIỂN LÃM TRƯỚC",
      href: "/gallery",
      note: "Không cần đăng nhập. Trạm AI sẽ đợi bạn ở đây.",
      icon: "🖼",
    },
  },
  "first-run": {
    eyebrow: "AUTHORIZED SESSION / FIRST BOOT",
    kicker: "KHÓA MÃ HÓA CHƯA ĐƯỢC THIẾT LẬP",
    title: "Ba bước, một tách trà",
    lede:
      "Bạn đã đăng nhập. Còn một bước nữa: tạo mật khẩu mã hóa của riêng bạn. Mật khẩu này biến thành khóa AES-GCM 256 ngay trong trình duyệt — chúng tôi không thấy được mật khẩu, nên cũng không thể đọc hội thoại của bạn.",
    primary: {
      label: "BẮT ĐẦU THIẾT LẬP KHÓA",
      href: "/ai?start=1",
      note: "Mất khoảng 30 giây. Hãy lưu lại khóa khôi phục được cấp sau đó.",
      icon: "🔓",
    },
    secondary: {
      label: "ĐỌC CƠ CHẾ MÃ HÓA",
      href: "/ai-security",
      note: "Giải thích đầy đủ: PBKDF2, AES-GCM và giới hạn lưu trữ.",
      icon: "📜",
    },
  },
  ready: {
    eyebrow: "AUTHORIZED SESSION / TERMINAL READY",
    kicker: "TRẠM ĐÃ SẴN SÀNG",
    title: "Terminal đang mở",
    lede:
      "Khóa mã hóa của bạn đã được thiết lập trước đó. Mở trạm để mở khóa phiên, hoặc xem lại bản giới thiệu này bất cứ lúc nào — bốn nhân cách AI vẫn ngồi đó chờ bạn.",
    primary: {
      label: "MỞ TRẠM TRÒ CHUYỆN",
      href: "/ai",
      note: "Bạn sẽ được hỏi mật khẩu mã hóa để mở khóa phiên.",
      icon: "▶",
    },
    secondary: {
      label: "XEM BẢN GIỚI THIỆU",
      href: "/ai?preview=1",
      note: "Trang bạn đang đọc — chia sẻ được cho người mới.",
      icon: "ℹ",
    },
  },
  banned: {
    eyebrow: "ACCESS DENIED / ACCOUNT LOCKED",
    kicker: "TÀI KHOẢN ĐANG BỊ CHẶN",
    title: "Cổng này đã đóng",
    lede:
      "Tài khoản gắn với phiên hiện tại không được phép dùng tính năng AI. Các phiên đã mã hóa trước đó vẫn nằm nguyên trong kho, nhưng không thể mở từ đây. Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ quản trị viên.",
    primary: {
      label: "LIÊN HỆ QUẢN TRỊ VIÊN",
      href: "mailto:nongtiensonpro@gmail.com",
      note: "Ghi kèm email đăng nhập để được đối chiếu nhanh.",
      icon: "✉",
    },
    secondary: {
      label: "VỀ TRANG CHỦ",
      href: "/",
      note: "Triển lãm và tạp chí vẫn mở với mọi người.",
      icon: "🏠",
    },
  },
};

/** Bốn chỉ số trên hero — giữ số nhỏ và đúng, không phải marketing. */
export const AI_INTRO_STATS = [
  { value: "04", label: "AI PERSONAS" },
  { value: "256", label: "BIT AES-GCM" },
  { value: "06", label: "THÁNG LƯU TRỮ" },
  { value: "00", label: "ADMIN ĐỌC ĐƯỢC" },
];

/** Dòng log trong cửa sổ BIOS ở hero (mô phỏng, không phải dữ liệu thật). */
export const AI_BOOT_LOG = [
  { tag: "BOOT", text: "CAT_AI.EXE v1995", status: "OK" },
  { tag: "LOAD", text: "PERSONA_PACK (4/4)", status: "OK" },
  { tag: "KDF", text: "PBKDF2-SHA256 250K", status: "OK" },
  { tag: "CIPHER", text: "AES-GCM 256", status: "OK" },
  { tag: "LINK", text: "GEMINI STREAM", status: "OK" },
  { tag: "STORE", text: "ZERO-KNOWLEDGE VAULT", status: "SEALED" },
];

export interface PersonaBrief {
  id: string;
  name: string;
  role: string;
  icon: string;
  desc: string;
  /** Ba câu mở đầu gợi ý — người mới thường không biết nên hỏi gì. */
  starters: string[];
}

/** Câu hỏi mẫu theo persona (id phải khớp PERSONAS). */
const STARTERS: Record<string, string[]> = {
  cybercat: [
    "Trang này có gì đáng xem nhất?",
    "Vaporwave khác Synthwave ở đâu?",
    "Làm sao để gửi tranh lên triển lãm?",
  ],
  art_critic: [
    "Bố cục bức tranh này có ổn không?",
    "Bảng màu neon pastel gồm những sắc độ nào?",
    "Vì sao tượng cổ Hy Lạp xuất hiện trong Vaporwave?",
  ],
  hacker: [
    "Windows 95 lưu cấu hình ở đâu?",
    "Giải thích tiếng modem dial-up 56k",
    "Vì sao CRT lại có scanline?",
  ],
  synth_dj: [
    "Gợi ý 5 album synthwave kinh điển",
    "Viết cho tôi một bài thơ neon ngắn",
    "City Pop Nhật thập niên 80 có gì đặc biệt?",
  ],
};

/** Bản rút gọn của PERSONAS + câu hỏi mẫu, dùng cho lưới thẻ ở section 01. */
export const PERSONA_BRIEFS: PersonaBrief[] = PERSONAS.map((persona: PersonaDef) => ({
  id: persona.id,
  name: persona.name,
  role: persona.role,
  icon: persona.icon,
  desc: persona.desc,
  starters: STARTERS[persona.id] ?? [],
}));

export interface OnboardStep {
  number: string;
  icon: string;
  title: string;
  copy: string;
  detail: string;
}

export const ONBOARD_STEPS: OnboardStep[] = [
  {
    number: "01",
    icon: "🔑",
    title: "Đăng nhập bằng Google",
    copy: "Một cú nhấp, không mật khẩu riêng, không xác minh số điện thoại.",
    detail: "Trang đăng nhập liệt kê rõ dữ liệu được nhận từ Google trước khi bạn đồng ý.",
  },
  {
    number: "02",
    icon: "🔒",
    title: "Tạo mật khẩu mã hóa",
    copy: "Mật khẩu này chỉ nằm trong RAM của trình duyệt bạn.",
    detail:
      "Nó được kéo dài bằng PBKDF2 250.000 vòng rồi dùng để bọc khóa chính. Server chỉ giữ bản đã bọc.",
  },
  {
    number: "03",
    icon: "🐱",
    title: "Mở khóa và trò chuyện",
    copy: "Phiên sau chỉ cần nhập lại mật khẩu để mở khóa.",
    detail: "Mỗi tin nhắn được mã hóa trước khi gửi đi; đóng tab là khóa rời khỏi bộ nhớ.",
  },
];

export interface SecurityLayer {
  layer: string;
  icon: string;
  title: string;
  copy: string;
  tone: string;
}

export const SECURITY_LAYERS: SecurityLayer[] = [
  {
    layer: "LAYER 01",
    icon: "🧮",
    title: "PBKDF2 · 250.000 vòng",
    copy:
      "Mật khẩu không bao giờ được gửi đi. Nó chỉ tồn tại trong trình duyệt và bị kéo dài thành khóa, nên đoán mò là vô vọng.",
    tone: "pink",
  },
  {
    layer: "LAYER 02",
    icon: "🔐",
    title: "AES-GCM 256",
    copy:
      "Tiêu đề phiên và toàn bộ nội dung tin nhắn được mã hóa trước khi rời khỏi máy bạn. Cơ sở dữ liệu chỉ thấy các khối đã niêm phong.",
    tone: "blue",
  },
  {
    layer: "LAYER 03",
    icon: "👁",
    title: "Zero-knowledge",
    copy:
      "Quản trị viên không có khóa, không có mật khẩu, và không có đường vòng. Không đọc được nghĩa là không đọc được.",
    tone: "green",
  },
  {
    layer: "LAYER 04",
    icon: "📅",
    title: "Giới hạn 6 tháng",
    copy:
      "Lịch sử được giữ tối đa sáu tháng theo tài khoản rồi bị xóa — bớt dữ liệu tồn đọng là một biện pháp bảo vệ.",
    tone: "purple",
  },
];

/** "AI biết gì / không biết gì" — hai cột đối chiếu. */
export const AI_SCOPE = {
  knows: [
    "Những gì bạn gõ trong ô chat của phiên hiện tại",
    "Cấu trúc website: các chuyên mục và đường dẫn công khai",
    "Tên nhân cách và vai trò bạn chọn",
  ],
  notKnows: [
    "Mật khẩu mã hóa của bạn — không bao giờ rời khỏi trình duyệt",
    "Nội dung các phiên khác đã niêm phong",
    "Email, danh tính hay dữ liệu thanh toán của bạn",
  ],
};

export interface FaqItem {
  question: string;
  answer: string;
}

export const AI_FAQ: FaqItem[] = [
  {
    question: "Vì sao phải đăng nhập mới trò chuyện được?",
    answer:
      "Vì khóa mã hóa được gắn với tài khoản. Không có tài khoản thì không có chỗ an toàn để giữ khóa chính đã bọc, và hội thoại sẽ phải lưu ở dạng đọc được. Đăng nhập chỉ cần Google, miễn phí, và chỉ dùng để xác thực phiên.",
  },
  {
    question: "Quên mật khẩu mã hóa thì sao?",
    answer:
      "Quản trị viên không thể khôi phục giúp bạn — đó chính là ý nghĩa của zero-knowledge. Bạn có thể thiết lập lại khóa mới, nhưng các phiên cũ đã niêm phong sẽ không mở được nữa. Hãy lưu khóa khôi phục ở nơi an toàn khi hệ thống cấp.",
  },
  {
    question: "Có ai đọc được hội thoại của tôi không?",
    answer:
      "Về mặt kỹ thuật, không: nội dung đã được mã hóa trước khi gửi, khóa không rời trình duyệt. Google vẫn nhận nội dung câu hỏi ở dạng rõ để sinh câu trả lời — trạm này gọi thẳng mô hình Gemini, nên đừng nhập thông tin nhạy cảm như số giấy tờ hay mật khẩu thật.",
  },
  {
    question: "Dùng trạm AI có tốn tiền không?",
    answer:
      "Không. Website phi thương mại, không có gói trả phí, không quảng cáo. Bạn cũng có thể dán khóa Gemini cá nhân nếu muốn dùng hạn mức riêng — khóa đó chỉ lưu trên máy bạn.",
  },
  {
    question: "AI trả lời có đáng tin tuyệt đối không?",
    answer:
      "Không. Đây là hệ thống AI tạo sinh phục vụ sáng tạo và thử nghiệm nghệ thuật số; câu trả lời có thể sai. Đừng dùng nó thay cho tư vấn y tế, pháp lý hay tài chính chuyên môn. Chi tiết ở trang minh bạch hệ thống AI.",
  },
];

/** Dải CTA cuối trang — chữ đổi theo cổng. */
export function finalCtaFor(gate: AiGate): { heading: string; body: string; label: string; href: string } {
  switch (gate) {
    case "signed-out":
      return {
        heading: "Cổng đã mở. Bạn chỉ cần một tấm vé.",
        body: "Đăng nhập bằng Google, tạo mật khẩu mã hóa, rồi hỏi mèo vàng bất cứ điều gì về website hoặc về thẩm mỹ số thập niên 90.",
        label: "ĐĂNG NHẬP & MỞ TRẠM",
        href: "/login?next=%2Fai",
      };
    case "first-run":
      return {
        heading: "Thiết lập khóa. Rồi trò chuyện.",
        body: "Một mật khẩu, ba mươi giây, và toàn bộ hội thoại về sau đều nằm trong tay bạn.",
        label: "BẮT ĐẦU THIẾT LẬP",
        href: "/ai?start=1",
      };
    case "ready":
      return {
        heading: "Trạm vẫn đang chờ bạn quay lại.",
        body: "Bốn nhân cách AI đang ngồi trong phòng hội thoại. Chỉ cần mở khóa phiên bằng mật khẩu cũ.",
        label: "MỞ TRẠM TRÒ CHUYỆN",
        href: "/ai",
      };
    default:
      return {
        heading: "Trạm AI đã đóng với phiên này.",
        body: "Các khu vực còn lại vẫn mở: triển lãm, tạp chí và hồ sơ nghệ sĩ không yêu cầu tài khoản AI.",
        label: "VỀ TRANG CHỦ",
        href: "/",
      };
  }
}
