export const LANGUAGE_OPTIONS = [
  { code: "zh-CN", label: "中文" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "ru", label: "Русский" },
  { code: "ar", label: "العربية" },
  { code: "hi", label: "हिन्दी" },
  { code: "pt", label: "Português" },
  { code: "it", label: "Italiano" },
  { code: "tr", label: "Türkçe" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "vi", label: "Tiếng Việt" },
  { code: "th", label: "ไทย" },
] as const;

export type SupportedLocale = (typeof LANGUAGE_OPTIONS)[number]["code"];

export const DEFAULT_LOCALE: SupportedLocale = "zh-CN";
export const LANGUAGE_STORAGE_KEY = "qixin.locale";

const SUPPORTED_LOCALE_SET = new Set<string>(LANGUAGE_OPTIONS.map((item) => item.code));

const BASE_LOCALE_MAP: Record<string, SupportedLocale> = {
  zh: "zh-CN",
  en: "en",
  es: "es",
  fr: "fr",
  de: "de",
  ja: "ja",
  ko: "ko",
  ru: "ru",
  ar: "ar",
  hi: "hi",
  pt: "pt",
  it: "it",
  tr: "tr",
  id: "id",
  vi: "vi",
  th: "th",
};

export const KOAN_KEYS = [
  "wind_banner",
  "water_moon",
  "who_anxious",
  "arise_fade",
  "mountains_rivers",
] as const;

export type KoanKey = (typeof KOAN_KEYS)[number];

type Dictionary = {
  pageTitle: string;
  languageButton: string;
  languageMenuTitle: string;
  idlePlaceholder: string;
  loadingPlaceholder: string;
  connectionError: string;
  koans: Record<KoanKey, string>;
};

const dictionaries: Record<SupportedLocale, Dictionary> = {
  "zh-CN": {
    pageTitle: "栖心 - The Inner Anchor",
    languageButton: "语言",
    languageMenuTitle: "选择语言",
    idlePlaceholder: "观照此刻...",
    loadingPlaceholder: "聆听中...",
    connectionError: "无法连接。请稍后再试。",
    koans: {
      wind_banner: "风吹幡动。是风动，还是幡动？",
      water_moon: "观此烦恼，如观水中月。何处是根？",
      who_anxious: "焦虑者何人？",
      arise_fade: "念起念灭，执于何处？",
      mountains_rivers: "山河大地，从何处来？",
    },
  },
  en: {
    pageTitle: "Qixin - The Inner Anchor",
    languageButton: "Language",
    languageMenuTitle: "Choose Language",
    idlePlaceholder: "Be here now...",
    loadingPlaceholder: "Listening...",
    connectionError: "Unable to connect. Please try again later.",
    koans: {
      wind_banner: "Wind moves the banner. Is it the wind, or the banner?",
      water_moon: "Observe this worry like the moon in water. Where is its root?",
      who_anxious: "Who is anxious?",
      arise_fade: "Thoughts arise and fade. Where do you cling?",
      mountains_rivers: "Mountains and rivers, from where do they come?",
    },
  },
  es: {
    pageTitle: "Qixin - El Ancla Interior",
    languageButton: "Idioma",
    languageMenuTitle: "Elegir idioma",
    idlePlaceholder: "Observa este instante...",
    loadingPlaceholder: "Escuchando...",
    connectionError: "No se pudo conectar. Inténtalo de nuevo más tarde.",
    koans: {
      wind_banner: "El viento mueve el estandarte. ¿Se mueve el viento o el estandarte?",
      water_moon: "Mira esta inquietud como la luna en el agua. ¿Dónde está su raíz?",
      who_anxious: "¿Quién está ansioso?",
      arise_fade: "Los pensamientos surgen y cesan. ¿A qué te aferras?",
      mountains_rivers: "Montañas y ríos, ¿de dónde vienen?",
    },
  },
  fr: {
    pageTitle: "Qixin - L'Ancre Intérieure",
    languageButton: "Langue",
    languageMenuTitle: "Choisir la langue",
    idlePlaceholder: "Contemple cet instant...",
    loadingPlaceholder: "À l'écoute...",
    connectionError: "Connexion impossible. Veuillez réessayer plus tard.",
    koans: {
      wind_banner: "Le vent fait bouger la bannière. Est-ce le vent ou la bannière ?",
      water_moon: "Observe ce trouble comme la lune dans l'eau. Où est sa racine ?",
      who_anxious: "Qui est anxieux ?",
      arise_fade: "Les pensées naissent et s'éteignent. Où t'attaches-tu ?",
      mountains_rivers: "Montagnes et rivières, d'où viennent-elles ?",
    },
  },
  de: {
    pageTitle: "Qixin - Der Innere Anker",
    languageButton: "Sprache",
    languageMenuTitle: "Sprache wählen",
    idlePlaceholder: "Betrachte diesen Moment...",
    loadingPlaceholder: "Höre zu...",
    connectionError: "Verbindung fehlgeschlagen. Bitte später erneut versuchen.",
    koans: {
      wind_banner: "Der Wind bewegt das Banner. Bewegt sich der Wind oder das Banner?",
      water_moon: "Betrachte diese Sorge wie den Mond im Wasser. Wo ist ihre Wurzel?",
      who_anxious: "Wer ist ängstlich?",
      arise_fade: "Gedanken entstehen und vergehen. Woran hältst du fest?",
      mountains_rivers: "Berge und Flüsse, woher kommen sie?",
    },
  },
  ja: {
    pageTitle: "栖心 - The Inner Anchor",
    languageButton: "言語",
    languageMenuTitle: "言語を選択",
    idlePlaceholder: "この瞬間を観る...",
    loadingPlaceholder: "聴いています...",
    connectionError: "接続できません。しばらくしてから再試行してください。",
    koans: {
      wind_banner: "風が幡を動かす。動くのは風か、幡か。",
      water_moon: "この悩みを水面の月のように観よ。根はどこにある。",
      who_anxious: "不安なのは誰か。",
      arise_fade: "念は起こり滅する。何に執するのか。",
      mountains_rivers: "山河大地は、どこから来るのか。",
    },
  },
  ko: {
    pageTitle: "Qixin - 내면의 닻",
    languageButton: "언어",
    languageMenuTitle: "언어 선택",
    idlePlaceholder: "지금 이 순간을 비춰보세요...",
    loadingPlaceholder: "듣는 중...",
    connectionError: "연결할 수 없습니다. 잠시 후 다시 시도하세요.",
    koans: {
      wind_banner: "바람이 깃발을 흔든다. 움직이는 것은 바람인가, 깃발인가?",
      water_moon: "이 번뇌를 물속의 달처럼 보라. 뿌리는 어디에 있는가?",
      who_anxious: "불안한 이는 누구인가?",
      arise_fade: "생각은 일어나고 사라진다. 어디에 집착하는가?",
      mountains_rivers: "산과 강은 어디에서 오는가?",
    },
  },
  ru: {
    pageTitle: "Qixin - Внутренний Якорь",
    languageButton: "Язык",
    languageMenuTitle: "Выберите язык",
    idlePlaceholder: "Наблюдай этот миг...",
    loadingPlaceholder: "Слушаю...",
    connectionError: "Не удалось подключиться. Попробуйте позже.",
    koans: {
      wind_banner: "Ветер колышет знамя. Движется ветер или знамя?",
      water_moon: "Смотри на тревогу, как на луну в воде. Где её корень?",
      who_anxious: "Кто тревожится?",
      arise_fade: "Мысли возникают и исчезают. За что ты держишься?",
      mountains_rivers: "Горы и реки, откуда они приходят?",
    },
  },
  ar: {
    pageTitle: "Qixin - المرساة الداخلية",
    languageButton: "اللغة",
    languageMenuTitle: "اختر اللغة",
    idlePlaceholder: "تأمل هذه اللحظة...",
    loadingPlaceholder: "جارٍ الإصغاء...",
    connectionError: "تعذر الاتصال. يرجى المحاولة لاحقًا.",
    koans: {
      wind_banner: "الريح تحرك الراية. أهي الريح التي تتحرك أم الراية؟",
      water_moon: "انظر إلى هذا القلق كقمر في الماء. أين جذره؟",
      who_anxious: "من هو القَلِق؟",
      arise_fade: "الأفكار تنشأ وتزول. أين تعلّقك؟",
      mountains_rivers: "الجبال والأنهار، من أين جاءت؟",
    },
  },
  hi: {
    pageTitle: "Qixin - आंतरिक आधार",
    languageButton: "भाषा",
    languageMenuTitle: "भाषा चुनें",
    idlePlaceholder: "इस क्षण को देखो...",
    loadingPlaceholder: "सुन रहा हूँ...",
    connectionError: "कनेक्ट नहीं हो सका। कृपया बाद में फिर प्रयास करें।",
    koans: {
      wind_banner: "हवा ध्वज को हिलाती है। हिलता कौन है, हवा या ध्वज?",
      water_moon: "इस चिंता को जल में चाँद की तरह देखो। इसकी जड़ कहाँ है?",
      who_anxious: "चिंतित कौन है?",
      arise_fade: "विचार उठते और मिटते हैं। तुम कहाँ आसक्त हो?",
      mountains_rivers: "पर्वत और नदियाँ कहाँ से आती हैं?",
    },
  },
  pt: {
    pageTitle: "Qixin - Âncora Interior",
    languageButton: "Idioma",
    languageMenuTitle: "Escolher idioma",
    idlePlaceholder: "Observe este momento...",
    loadingPlaceholder: "Ouvindo...",
    connectionError: "Não foi possível conectar. Tente novamente mais tarde.",
    koans: {
      wind_banner: "O vento move a bandeira. Move-se o vento ou a bandeira?",
      water_moon: "Observe esta inquietação como a lua na água. Onde está a raiz?",
      who_anxious: "Quem está ansioso?",
      arise_fade: "Pensamentos surgem e se vão. Onde você se apega?",
      mountains_rivers: "Montanhas e rios, de onde vêm?",
    },
  },
  it: {
    pageTitle: "Qixin - L'Ancora Interiore",
    languageButton: "Lingua",
    languageMenuTitle: "Scegli lingua",
    idlePlaceholder: "Osserva questo istante...",
    loadingPlaceholder: "In ascolto...",
    connectionError: "Impossibile connettersi. Riprova più tardi.",
    koans: {
      wind_banner: "Il vento muove il vessillo. Si muove il vento o il vessillo?",
      water_moon: "Guarda questa inquietudine come la luna nell'acqua. Dov'è la radice?",
      who_anxious: "Chi è in ansia?",
      arise_fade: "I pensieri sorgono e svaniscono. A cosa ti aggrappi?",
      mountains_rivers: "Monti e fiumi, da dove vengono?",
    },
  },
  tr: {
    pageTitle: "Qixin - İç Çapa",
    languageButton: "Dil",
    languageMenuTitle: "Dil seç",
    idlePlaceholder: "Bu ana bak...",
    loadingPlaceholder: "Dinleniyor...",
    connectionError: "Bağlantı kurulamadı. Lütfen daha sonra tekrar deneyin.",
    koans: {
      wind_banner: "Rüzgar sancağı hareket ettirir. Hareket eden rüzgar mı, sancak mı?",
      water_moon: "Bu kaygıyı sudaki ay gibi izle. Kökü nerede?",
      who_anxious: "Kaygılı olan kim?",
      arise_fade: "Düşünceler doğar ve söner. Neye tutunuyorsun?",
      mountains_rivers: "Dağlar ve nehirler, nereden gelir?",
    },
  },
  id: {
    pageTitle: "Qixin - Jangkar Batin",
    languageButton: "Bahasa",
    languageMenuTitle: "Pilih bahasa",
    idlePlaceholder: "Amati saat ini...",
    loadingPlaceholder: "Mendengarkan...",
    connectionError: "Tidak dapat terhubung. Silakan coba lagi nanti.",
    koans: {
      wind_banner: "Angin menggerakkan panji. Yang bergerak angin atau panji?",
      water_moon: "Amati resah ini seperti bulan di air. Di mana akarnya?",
      who_anxious: "Siapa yang cemas?",
      arise_fade: "Pikiran muncul dan lenyap. Pada apa engkau melekat?",
      mountains_rivers: "Gunung dan sungai, dari mana datangnya?",
    },
  },
  vi: {
    pageTitle: "Qixin - Mỏ Neo Nội Tâm",
    languageButton: "Ngôn ngữ",
    languageMenuTitle: "Chọn ngôn ngữ",
    idlePlaceholder: "Quán chiếu khoảnh khắc này...",
    loadingPlaceholder: "Đang lắng nghe...",
    connectionError: "Không thể kết nối. Vui lòng thử lại sau.",
    koans: {
      wind_banner: "Gió lay cờ. Động là gió hay là cờ?",
      water_moon: "Nhìn nỗi phiền này như trăng trong nước. Gốc ở đâu?",
      who_anxious: "Ai đang lo âu?",
      arise_fade: "Niệm khởi niệm diệt. Con bám vào đâu?",
      mountains_rivers: "Núi sông đất trời từ đâu mà đến?",
    },
  },
  th: {
    pageTitle: "Qixin - สมอภายในใจ",
    languageButton: "ภาษา",
    languageMenuTitle: "เลือกภาษา",
    idlePlaceholder: "พิจารณาขณะนี้...",
    loadingPlaceholder: "กำลังฟัง...",
    connectionError: "ไม่สามารถเชื่อมต่อได้ กรุณาลองใหม่ภายหลัง",
    koans: {
      wind_banner: "ลมพัดธงไหว ที่ไหวคือลมหรือธง?",
      water_moon: "ดูความกังวลนี้ดุจจันทร์ในน้ำ รากอยู่ที่ใด?",
      who_anxious: "ผู้กังวลคือใคร?",
      arise_fade: "ความคิดเกิดแล้วดับ ยึดอยู่ที่ใด?",
      mountains_rivers: "ภูผาแม่น้ำผืนดิน มาจากแห่งใด?",
    },
  },
};

export function resolveLocale(value?: string | null): SupportedLocale {
  if (!value) {
    return DEFAULT_LOCALE;
  }

  if (SUPPORTED_LOCALE_SET.has(value)) {
    return value as SupportedLocale;
  }

  const [base] = value.split("-");
  if (!base) {
    return DEFAULT_LOCALE;
  }

  return BASE_LOCALE_MAP[base] ?? DEFAULT_LOCALE;
}

export function getDictionary(locale: SupportedLocale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}
