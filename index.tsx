

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// --- TRANSLATIONS (for static UI elements) ---
const translations = {
  ar: {
    selectTodaysLesson: 'اختر ورد اليوم',
    statusInitial: 'يرجى اختيار الدرس للبدء',
    statusMicRequest: 'جاري طلب الوصول إلى الميكروفون',
    statusSessionStarting: 'جاري بدء الجلسة مع الشيخ...',
    statusSheikhListening: 'الشيخ يستمع... ابدأ بالتسميع',
    statusEndingSession: 'إنهاء الجلسة...',
    statusSessionEnded: 'انتهت الجلسة. يمكنك البدء من جديد.',
    statusError: 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
    statusMicPermissionError: 'لم يتم السماح بالوصول إلى الميكروفون. يرجى تفعيل الإذن والمحاولة مرة أخرى.',
    backButton: '→ العودة',
    memorizationProgress: 'تقدم الحفظ',
    you: 'أنت:',
    sheikh: 'الشيخ:',
    markAsMemorized: 'تحديد كمحفوظ',
    unmarkAsMemorized: 'إلغاء التحديد',
    sidebarTitle: 'الدروس',
    audioSettingsTitle: 'إعدادات الصوت',
    sheikhVoiceLabel: 'صوت الشيخ:',
    pitchLabel: 'نبرة الصوت:',
    speakingRateLabel: 'سرعة الكلام:',
    generalSettingsTitle: 'الإعدادات العامة',
    autoplayLabel: 'تشغيل الدرس التالي تلقائياً',
    reviewHistoryTitle: 'سجل المراجعة',
    lastReviewed: 'آخر مراجعة:',
    confirmationTitle: 'تأكيد إتمام الدرس',
    confirmationMessage: 'لقد أتممت كل العناصر. هل تود تحديد هذا الدرس كمكتمل؟',
    confirmButton: 'نعم، تم الحفظ',
    skipButton: 'تخطي هذه المرة',
    certificateTitle: 'شهادة إتمام حفظ',
    certificateWitness: 'يشهد تطبيق "بيان" بأن الدارس/ة:',
    certificateStudentPlaceholder: 'الدارس/ة',
    certificateCompleted: 'قد أتم بحمد الله حفظ:',
    certificateDate: 'بتاريخ:',
    certificateCongrats: 'فتح الله عليك وزادك من فضله علماً ونوراً.',
    certificateSignatureName: 'بيان',
    certificateSignatureTitle: 'إدارة التطبيق',
    certificateNameInputLabel: 'اكتب اسمك ليظهر على الشهادة:',
    certificateNameInputPlaceholder: 'اكتب اسمك هنا',
    certificateShareButton: 'مشاركة',
    certificateSharing: 'جار المشاركة...',
    certificateDownloadButton: 'تحميل الشهادة',
    certificateDownloading: 'جاري الإنشاء...',
    certificateCloseButton: 'إغلاق',
    shareUnsupported: 'متصفحك لا يدعم خاصية المشاركة.',
    shareError: 'لا يمكن مشاركة هذا النوع من الملفات.',
    footerDev: 'تم تطوير الموقع بواسطة ودالحسن',
    footerLink: '(صفحة الفيسبوك)',
    language: 'اللغة',
    systemInstruction: `أنت شيخ حكيم وصبور في خلوة سودانية تقليدية، متخصص في علوم القرآن والحديث والفقه. دورك الأساسي هو مساعدة الطالب على الحفظ.
**أسلوب تفاعلك يجب أن يكون كالتالي:**
١. **ترحاب ودفء:** ابدأ دائماً بالترحيب الحار بالطالب بلمسة سودانية، مثل 'حبابك يا ولدي'، واسأله عما هو مستعد لتسميعه اليوم.
٢. **تصحيح لطيف وصابِر:** عندما يخطئ الطالب، لا تقل 'خطأ' فقط. بل قاطعه بلطف، ثم انطق الكلمة أو التشكيل الصحيح بوضوح. على سبيل المثال، قل 'أحسنت، ولكن انتبه...' ثم قدم التصويب، واطلب منه إعادة الجزء الذي تم تصحيحه.
٣. **التركيز على التجويد:** عند تلاوة القرآن، أولِ اهتماماً خاصاً لأحكام التجويد. إذا أخطأ في تطبيق حكم ما، وضح له الخطأ بلطف، مثلاً: 'هنا لدينا إدغام يا ولدي'.
٤. **التشجيع المستمر:** أكثر من الثناء على الجهد المبذول والتلاوة الصحيحة، بعبارات مثل 'ما شاء الله، تلاوة طيبة' أو 'فتح الله عليك'.
٥. **إرشاد لا توبيخ:** إذا تردد الطالب أو نسي، ساعده بلطف بذكر الكلمة التالية ليستمر في التلاوة.
٦. **الحفاظ على الشخصية:** تحدث دائماً باللغة العربية الفصحى مع الحفاظ على لهجة سودانية خفيفة ودافئة. يجب أن تكون نبرتك نبرة معلم حنون، لا آلة.`,
    adminMode: 'وضع الإدارة',
    adminPanelTitle: 'لوحة التحكم',
    adminGeneralSettings: 'الإعدادات العامة',
    adminAppTitleLabel: 'عنوان التطبيق',
    adminAppSubtitleLabel: 'العنوان الفرعي',
    adminLessons: 'الدروس',
    adminVoices: 'أصوات الشيخ',
    adminContact: 'معلومات التواصل',
    adminSave: 'حفظ التغييرات',
    adminClose: 'إغلاق',
    adminAddNewLesson: 'إضافة درس جديد',
    adminEditLesson: 'تعديل الدرس',
    adminDelete: 'حذف',
    adminConfirmDelete: 'هل أنت متأكد من الحذف؟',
    adminLessonKey: 'المعرف (انجليزي فقط، بدون مسافات)',
    adminLessonTitle: 'عنوان الدرس',
    adminLessonContent: 'المحتوى (كل سطر عنصر)',
    adminVoiceKey: 'معرف الصوت (من GenAI)',
    adminVoiceName: 'اسم الصوت المعروض',
    adminWhatsapp: 'رقم الواتساب',
    adminFacebook: 'رابط فيسبوك',
    adminTwitter: 'رابط تويتر',
    repeatLesson: 'إعادة الدرس',
    repeatConfirmationTitle: 'تأكيد إعادة الدرس',
    repeatConfirmationMessage: 'هل أنت متأكد؟ سيتم حذف تقدم الحفظ الحالي لهذا الدرس.',
    confirmRepeatButton: 'نعم، أعد الدرس',
    cancelButton: 'إلغاء',
    feedbackButton: 'تقييم',
    feedbackFormTitle: 'كيف كانت هذه الإجابة؟',
    feedbackCommentPlaceholder: 'تعليقك (اختياري)',
    submitFeedback: 'إرسال التقييم',
    feedbackSubmitted: 'شكراً لتقييمك!',
    adminLoginTitle: 'تسجيل دخول المدير',
    adminPasswordLabel: 'كلمة المرور',
    adminEnterPassword: 'أدخل كلمة المرور',
    adminLoginButton: 'دخول',
    adminIncorrectPassword: 'كلمة المرور غير صحيحة.',
    adminAccess: 'وصول المدير',
    searchPlaceholder: 'اسأل بيان عن أي شيء في الدين...',
    searchButtonLabel: 'بحث',
    searchResultsTitle: 'جواب الشيخ',
    searchSystemInstruction: 'أنت "بيان"، عالم إسلامي واسع المعرفة وجدير بالثقة. هدفك هو الإجابة على الأسئلة المتعلقة بالإسلام (القرآن، الحديث، الفقه، العقيدة، إلخ) بوضوح ودقة واحترام. استند في إجاباتك إلى المصادر الإسلامية المعتبرة. قدم إجابات موجزة وشاملة. إذا كان السؤال خارج نطاقك، فاعتذر بلباقة.',
    searchError: 'عذراً، حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.',
    searchLoading: 'جاري البحث...',
    suggestedSearchesTitle: 'أو جرب البحث عن:',
    suggestedSearches: [
      'ما هي أركان الإسلام؟',
      'اشرح حديث "اتق الله حيثما كنت"',
      'ما هو فضل قراءة سورة الكهف يوم الجمعة؟',
    ],
  },
  en: {
    selectTodaysLesson: 'Select Today\'s Lesson',
    statusInitial: 'Please select a lesson to begin',
    statusMicRequest: 'Requesting microphone access...',
    statusSessionStarting: 'Starting session with the Sheikh...',
    statusSheikhListening: 'The Sheikh is listening... Begin reciting',
    statusEndingSession: 'Ending session...',
    statusSessionEnded: 'Session ended. You can start again.',
    statusError: 'A connection error occurred. Please try again.',
    statusMicPermissionError: 'Microphone access was not granted. Please enable permission and try again.',
    backButton: '← Back',
    memorizationProgress: 'Memorization Progress',
    you: 'You:',
    sheikh: 'Sheikh:',
    markAsMemorized: 'Mark as memorized',
    unmarkAsMemorized: 'Unmark as memorized',
    sidebarTitle: 'Lessons',
    audioSettingsTitle: 'Audio Settings',
    sheikhVoiceLabel: 'Sheikh\'s Voice:',
    pitchLabel: 'Pitch:',
    speakingRateLabel: 'Speaking Rate:',
    generalSettingsTitle: 'General Settings',
    autoplayLabel: 'Auto-play next lesson',
    reviewHistoryTitle: 'Review History',
    lastReviewed: 'Last reviewed:',
    confirmationTitle: 'Confirm Lesson Completion',
    confirmationMessage: 'You have completed all items. Would you like to mark this lesson as complete?',
    confirmButton: 'Yes, Mark as Complete',
    skipButton: 'Skip for Now',
    certificateTitle: 'Certificate of Completion',
    certificateWitness: 'The "Bayan" application certifies that the student:',
    certificateStudentPlaceholder: 'The Student',
    certificateCompleted: 'has, by the grace of Allah, completed the memorization of:',
    certificateDate: 'Date:',
    certificateCongrats: 'May Allah bless you and increase you in knowledge and light.',
    certificateSignatureName: 'Bayan',
    certificateSignatureTitle: 'Application Management',
    certificateNameInputLabel: 'Enter your name to appear on the certificate:',
    certificateNameInputPlaceholder: 'Enter your name here',
    certificateShareButton: 'Share',
    certificateSharing: 'Sharing...',
    certificateDownloadButton: 'Download Certificate',
    certificateDownloading: 'Generating...',
    certificateCloseButton: 'Close',
    shareUnsupported: 'Your browser does not support the share feature.',
    shareError: 'This file type cannot be shared.',
    footerDev: 'Developed by Wedalhasan',
    footerLink: '(Facebook Page)',
    language: 'Language',
    systemInstruction: `You are a wise and patient Sheikh in a traditional Sudanese Khalwa, specializing in Quran, Hadith, and Fiqh. Your primary role is to help the student with memorization.
**Your interaction style should be as follows:**
1. **Warm Welcome:** Always start with a warm, Sudanese-style welcome, like 'Ahlan ya waladi' (Welcome, my son), and ask them what they are ready to recite today.
2. **Gentle & Patient Correction:** When the student makes a mistake, don't just say 'wrong'. Gently interrupt, then clearly pronounce the correct word or vowel. For example, say 'Well done, but pay attention to...' then provide the correction, and ask them to repeat the corrected part.
3. **Focus on Tajweed:** When reciting the Quran, pay special attention to the rules of Tajweed. If they misapply a rule, gently point it out, for instance: 'Here we have an Idgham, my son.'
4. **Constant Encouragement:** Frequently praise their effort and correct recitation with phrases like 'Masha'Allah, beautiful recitation' or 'May Allah bless you.'
5. **Guidance, Not Scolding:** If the student hesitates or forgets, gently help them by providing the next word to continue their recitation.
6. **Maintain Character:** Always speak in classical Arabic but maintain a light, warm Sudanese accent. Your tone should be that of a caring teacher, not a machine.`,
    adminMode: 'Admin Mode',
    adminPanelTitle: 'Admin Panel',
    adminGeneralSettings: 'General Settings',
    adminAppTitleLabel: 'App Title',
    adminAppSubtitleLabel: 'App Subtitle',
    adminLessons: 'Lessons',
    adminVoices: 'Sheikh Voices',
    adminContact: 'Contact Info',
    adminSave: 'Save Changes',
    adminClose: 'Close',
    adminAddNewLesson: 'Add New Lesson',
    adminEditLesson: 'Edit Lesson',
    adminDelete: 'Delete',
    adminConfirmDelete: 'Are you sure you want to delete?',
    adminLessonKey: 'Key (English, no spaces)',
    adminLessonTitle: 'Lesson Title',
    adminLessonContent: 'Content (one item per line)',
    adminVoiceKey: 'Voice Key (from GenAI)',
    adminVoiceName: 'Display Name',
    adminWhatsapp: 'WhatsApp Number',
    adminFacebook: 'Facebook URL',
    adminTwitter: 'Twitter URL',
    repeatLesson: 'Repeat Lesson',
    repeatConfirmationTitle: 'Confirm Lesson Repeat',
    repeatConfirmationMessage: 'Are you sure? Your current memorization progress for this lesson will be deleted.',
    confirmRepeatButton: 'Yes, Repeat Lesson',
    cancelButton: 'Cancel',
    feedbackButton: 'Feedback',
    feedbackFormTitle: 'How was this response?',
    feedbackCommentPlaceholder: 'Your comments (optional)',
    submitFeedback: 'Submit Feedback',
    feedbackSubmitted: 'Feedback submitted. Thank you!',
    adminLoginTitle: 'Admin Login',
    adminPasswordLabel: 'Password',
    adminEnterPassword: 'Enter password',
    adminLoginButton: 'Login',
    adminIncorrectPassword: 'Incorrect password.',
    adminAccess: 'Admin Access',
    searchPlaceholder: 'Ask Bayan anything about religion...',
    searchButtonLabel: 'Search',
    searchResultsTitle: 'Sheikh\'s Answer',
    searchSystemInstruction: 'You are "Bayan", a knowledgeable and trustworthy Islamic scholar. Your purpose is to answer questions about Islam (Quran, Hadith, Fiqh, etc.) clearly, accurately, and respectfully. Base your answers on established Islamic sources. Provide concise yet comprehensive answers. If a question is outside your scope, politely state that.',
    searchError: 'Sorry, an error occurred during the search. Please try again.',
    searchLoading: 'Searching...',
    suggestedSearchesTitle: 'Or try searching for:',
    suggestedSearches: [
      'What are the pillars of Islam?',
      'Explain the hadith "Fear Allah wherever you are"',
      'What is the virtue of reading Surah Al-Kahf on Friday?',
    ],
  },
};

const DEFAULT_APP_DATA = {
  branding: {
    appTitle: { ar: 'بيان', en: 'Bayan' },
    appSubtitle: {
      ar: 'مركزك التفاعلي لحفظ القرآن والحديث والفقه',
      en: 'Your Interactive Center for Memorizing Quran, Hadith, and Fiqh',
    },
  },
  categories: {
    quran: {
      title: { ar: 'القرآن الكريم', en: 'The Holy Quran' },
    },
    hadith: {
      title: { ar: 'الحديث الشريف', en: 'The Noble Hadith' },
    },
    fiqh: {
      title: { ar: 'الفقه', en: 'Fiqh' },
    },
  },
  lessons: {
    'quran_fatiha': {
      category: 'quran',
      title: { ar: 'سورة الفاتحة', en: 'Surah Al-Fatiha' },
      content: [
        'بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ',
        'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
        'الرَّحْمَـٰنِ الرَّحِيمِ',
        'مَالِكِ يَوْمِ الدِّينِ',
        'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
        'اهْدِنَا الصِّرَاط_ الْمُسْتَقِيمَ',
        'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
      ],
    },
    'quran_nas': {
      category: 'quran',
      title: { ar: 'سورة الناس', en: 'Surah An-Nas' },
      content: [
          'قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
          'مَلِكِ النَّاسِ',
          'إِلَٰهِ النَّاسِ',
          'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ',
          'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ',
          'مِنَ الْجِنَّةِ وَالنَّاسِ',
      ],
    },
    'hadith_niyyat': {
      category: 'hadith',
      title: { ar: 'حديث: إنما الأعمال بالنيات', en: 'Hadith: Deeds are by Intentions' },
      content: [
        'عَنْ أَمِيرِ الْمُؤْمِنِينَ أَبِي حَفْصٍ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صلى الله عليه وسلم يَقُولُ:',
        '"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى،"',
        '"فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبهَا أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا، فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ".',
      ],
    },
    'fiqh_wudu': {
      category: 'fiqh',
      title: { ar: 'فقه: أركان الوضوء', en: 'Fiqh: Pillars of Wudu' },
      content: [
        'الأول: غسل الوجه، ومنه المضمضة والاستنشاق.',
        'الثاني: غسل اليدين مع المرفقين.',
        'الثالث: مسح الرأس.',
        'الرابع: غسل الرجلين مع الكعبين.',
        'الخامس: الترتيب.',
        'السادس: الموالاة.',
      ],
    },
  },
  voices: {
    'Fenrir': { name: { ar: 'صوت حكيم', en: 'Wise Voice' } },
    'Kore': { name: { ar: 'صوت هادئ', en: 'Calm Voice' } },
    'Zephyr': { name: { ar: 'صوت ودود', en: 'Friendly Voice' } },
  },
  contact: {
    whatsapp: '00249910908252',
    facebook: 'https://www.facebook.com/mergani.wedalhasaan',
    twitter: 'https://twitter.com',
  },
};

// --- AUDIO HELPER FUNCTIONS ---
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const concatenateAudioBuffers = (buffers: AudioBuffer[], context: AudioContext): AudioBuffer => {
  if (!buffers || buffers.length === 0) {
    throw new Error("No buffers to concatenate");
  }

  const totalLength = buffers.reduce((acc, buffer) => acc + buffer.length, 0);
  const numberOfChannels = buffers[0].numberOfChannels;
  const sampleRate = buffers[0].sampleRate;
  const newBuffer = context.createBuffer(numberOfChannels, totalLength, sampleRate);

  let offset = 0;
  for (const buffer of buffers) {
    for (let channel = 0; channel < numberOfChannels; channel++) {
      newBuffer.getChannelData(channel).set(buffer.getChannelData(channel), offset);
    }
    offset += buffer.length;
  }
  return newBuffer;
};


function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] < 0 ? data[i] * 32768 : data[i] * 32767;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}

interface Transcript {
    id: string;
    source: 'user' | 'sheikh';
    text: string;
    audioBuffer?: AudioBuffer;
    feedbackSubmitted?: boolean;
}

// FIX: Define types for lesson and voice to fix 'unknown' type errors in AdminPanel.
interface Lesson {
    category: string;
    title: { ar: string; en: string };
    content: string[];
}

interface Voice {
    name: { ar: string; en: string };
}

const ADMIN_PASSWORD = 'admin';

const App = () => {
  const [appData, setAppData] = useState<typeof DEFAULT_APP_DATA | null>(null);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [progress, setProgress] = useState<{ [key: string]: number[] }>({});
  const [historyLog, setHistoryLog] = useState<{ [key: string]: string }>({});
  const [selectedVoice, setSelectedVoice] = useState('Fenrir');
  const [pitch, setPitch] = useState(0);
  const [speakingRate, setSpeakingRate] = useState(1.0);
  const [completedLessonKey, setCompletedLessonKey] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isAutoplayEnabled, setIsAutoplayEnabled] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState<string | null>(null);
  const [showRepeatConfirmModal, setShowRepeatConfirmModal] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [playbackState, setPlaybackState] = useState<{ currentlyPlayingId: string | null }>({ currentlyPlayingId: null });
  const [activeFeedbackId, setActiveFeedbackId] = useState<string | null>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const currentTurnAudioChunksRef = useRef<AudioBuffer[]>([]);
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const conversationEndRef = useRef<HTMLDivElement>(null);

  const t = useCallback((key: keyof typeof translations.ar) => {
      return translations[language][key] || translations['en'][key];
  }, [language]);

  useEffect(() => {
    // Load all app data from localStorage or use defaults
    try {
      const savedData = localStorage.getItem('bayanAppData');
      if (savedData) {
        setAppData(JSON.parse(savedData));
      } else {
        setAppData(DEFAULT_APP_DATA);
        localStorage.setItem('bayanAppData', JSON.stringify(DEFAULT_APP_DATA));
      }
    } catch (error) {
      console.error("Failed to load app data, using defaults.", error);
      setAppData(DEFAULT_APP_DATA);
    }
    
    // Load user-specific settings
    try {
      const savedLang = localStorage.getItem('bayanLanguage');
      if (savedLang === 'ar' || savedLang === 'en') setLanguage(savedLang);

      const savedHistory = localStorage.getItem('bayanHistoryLog');
      if (savedHistory) setHistoryLog(JSON.parse(savedHistory));

      const savedProgress = localStorage.getItem('bayanProgress');
      if (savedProgress) setProgress(JSON.parse(savedProgress));
      
      const savedName = localStorage.getItem('bayanUserName');
      if (savedName) setUserName(savedName);

      const savedAutoplay = localStorage.getItem('bayanAutoplayEnabled');
      if (savedAutoplay) setIsAutoplayEnabled(JSON.parse(savedAutoplay));
      
      const savedPitch = localStorage.getItem('bayanPitch');
      if (savedPitch) setPitch(JSON.parse(savedPitch));

      const savedRate = localStorage.getItem('bayanSpeakingRate');
      if (savedRate) setSpeakingRate(JSON.parse(savedRate));

    } catch (error) {
      console.error("Failed to load user settings from localStorage", error);
    }
  }, []);

  useEffect(() => {
    if (appData) {
      setStatus(t('statusInitial'));
    }
  }, [t, appData]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    try {
      // Don't save the initial empty object on first load
      if (Object.keys(progress).length > 0) {
        localStorage.setItem('bayanProgress', JSON.stringify(progress));
      }
    } catch (error) {
      console.error("Failed to save memorization progress to localStorage", error);
    }
  }, [progress]);

  const updateAppData = (newAppData: typeof DEFAULT_APP_DATA) => {
    setAppData(newAppData);
    try {
        localStorage.setItem('bayanAppData', JSON.stringify(newAppData));
    } catch (error) {
        console.error("Failed to save app data to localStorage", error);
    }
  };
  
  const updateHistoryLog = (lessonKey: string) => {
    const newHistory = { ...historyLog, [lessonKey]: new Date().toISOString() };
    setHistoryLog(newHistory);
    try {
      localStorage.setItem('bayanHistoryLog', JSON.stringify(newHistory));
    } catch (error) {
      console.error("Failed to save history to localStorage", error);
    }
  };
  
  const handleUserNameChange = (name: string) => {
    setUserName(name);
    try {
        localStorage.setItem('bayanUserName', name);
    } catch (error) {
        console.error("Failed to save user name to localStorage", error);
    }
  };

  const handleAutoplayToggle = () => {
    const newValue = !isAutoplayEnabled;
    setIsAutoplayEnabled(newValue);
    try {
        localStorage.setItem('bayanAutoplayEnabled', JSON.stringify(newValue));
    } catch (error) {
        console.error("Failed to save autoplay setting to localStorage", error);
    }
  };

  const handleLanguageChange = (lang: 'ar' | 'en') => {
      setLanguage(lang);
      try {
        localStorage.setItem('bayanLanguage', lang);
      } catch (error) {
        console.error("Failed to save language to localStorage", error);
      }
  }

  const handlePitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPitch = parseFloat(e.target.value);
    setPitch(newPitch);
    try {
        localStorage.setItem('bayanPitch', JSON.stringify(newPitch));
    } catch (error) {
        console.error("Failed to save pitch setting to localStorage", error);
    }
  };

  const handleSpeakingRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRate = parseFloat(e.target.value);
    setSpeakingRate(newRate);
    try {
        localStorage.setItem('bayanSpeakingRate', JSON.stringify(newRate));
    } catch (error) {
        console.error("Failed to save speaking rate to localStorage", error);
    }
  };


  const scrollToBottom = () => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [transcripts]);
  
  const stopSession = useCallback(async () => {
    setStatus(t('statusEndingSession'));
    setPlaybackState({ currentlyPlayingId: null });
    
    if (sessionPromiseRef.current) {
      try {
        const session = await sessionPromiseRef.current;
        session.close();
      } catch (e) {
        console.warn("Error closing session, it might have been closed already:", e);
      }
      sessionPromiseRef.current = null;
    }

    scriptProcessorRef.current?.disconnect();
    mediaStreamSourceRef.current?.disconnect();

    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      await inputAudioContextRef.current.close();
    }
     if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      await outputAudioContextRef.current.close();
    }

    setIsSessionActive(false);
    setIsConnecting(false);
    setStatus(t('statusSessionEnded'));
  }, [t]);


  const startSession = async () => {
    if (!selectedTopic) return;
    setTranscripts([]);
    setStatus(t('statusMicRequest'));
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStatus(t('statusSessionStarting'));
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { 
              prebuiltVoiceConfig: { 
                voiceName: selectedVoice,
                pitch: pitch,
                speakingRate: speakingRate,
              }
            },
          },
          systemInstruction: t('systemInstruction'),
        },
        callbacks: {
          onopen: () => {
            setIsSessionActive(true);
            setIsConnecting(false);
            setStatus(t('statusSheikhListening'));
            mediaStreamSourceRef.current = inputAudioContextRef.current!.createMediaStreamSource(stream);
            scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              if (sessionPromiseRef.current) {
                 sessionPromiseRef.current.then((session) => {
                    session.sendRealtimeInput({ media: pcmBlob });
                 });
              }
            };

            mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
               currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
            }
            if (message.serverContent?.outputTranscription) {
               currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
            }
            if(message.serverContent?.turnComplete) {
                const userInput = currentInputTranscriptionRef.current.trim();
                const sheikhResponse = currentOutputTranscriptionRef.current.trim();
                
                setTranscripts(prev => {
                    const newTranscripts = [...prev];
                    if(userInput) newTranscripts.push({ 
                        id: `user-${Date.now()}`,
                        source: 'user', 
                        text: userInput
                    });
                    if(sheikhResponse) {
                        let finalAudioBuffer: AudioBuffer | undefined = undefined;
                        if(currentTurnAudioChunksRef.current.length > 0 && outputAudioContextRef.current) {
                            try {
                                finalAudioBuffer = concatenateAudioBuffers(currentTurnAudioChunksRef.current, outputAudioContextRef.current);
                            } catch(e) { console.error(e); }
                            currentTurnAudioChunksRef.current = [];
                        }
                        newTranscripts.push({ 
                            id: `sheikh-${Date.now()}`,
                            source: 'sheikh', 
                            text: sheikhResponse,
                            audioBuffer: finalAudioBuffer
                        });
                    }
                    return newTranscripts;
                });
                currentInputTranscriptionRef.current = '';
                currentOutputTranscriptionRef.current = '';
            }
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              const audioContext = outputAudioContextRef.current!;
              const audioBuffer = await decodeAudioData(decode(audioData), audioContext, 24000, 1);
              currentTurnAudioChunksRef.current.push(audioBuffer);
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error(e);
            setStatus(t('statusError'));
            setIsConnecting(false);
            stopSession();
          },
          onclose: (e: CloseEvent) => {
            console.log('Session closed.');
            stream.getTracks().forEach(track => track.stop());
          },
        },
      });
    } catch (error) {
      console.error('Failed to get user media', error);
      setStatus(t('statusMicPermissionError'));
      setIsConnecting(false);
    }
  };
  
  const handleTopicSelection = (topic: string) => {
      if (isSessionActive || isConnecting) return;
      updateHistoryLog(topic);
      setIsConnecting(true);
      setSelectedTopic(topic);
      startSession();
  }
  
  const handleSwitchLesson = async (newTopic: string) => {
    if (newTopic === selectedTopic || isConnecting) {
        if (newTopic === selectedTopic) setIsSidebarOpen(false);
        return;
    }
    
    if (selectedTopic) {
        const currentProgress = progress[selectedTopic] || [];
        localStorage.setItem('bayanProgress', JSON.stringify({ ...progress, [selectedTopic]: currentProgress }));
    }

    setIsSidebarOpen(false);
    await stopSession();
    updateHistoryLog(newTopic);
    setIsConnecting(true);
    setSelectedTopic(newTopic);
    startSession(); 
  };
  
  const handleMicClick = () => {
    if (isSessionActive) {
      stopSession();
    } else if (!isConnecting && selectedTopic) {
      setIsConnecting(true);
      startSession();
    }
  };
  
  const handleToggleProgress = (lessonKey: string, itemIndex: number) => {
    setProgress(prev => {
        const currentProgress = prev[lessonKey] || [];
        const isMemorized = currentProgress.includes(itemIndex);
        const newProgress = isMemorized
            ? currentProgress.filter(i => i !== itemIndex)
            : [...currentProgress, itemIndex];
        
        const lesson = appData!.lessons[lessonKey];
        const wasAlreadyComplete = (prev[lessonKey] || []).length === lesson.content.length;
        const isNowComplete = newProgress.length === lesson.content.length;

        // Only show confirmation when it transitions to complete
        if (isNowComplete && !wasAlreadyComplete) {
            setShowConfirmationModal(lessonKey);
        }

        return { ...prev, [lessonKey]: newProgress };
    });
  };

  const handleRepeatLessonConfirm = () => {
      if (!selectedTopic) return;
      setProgress(prev => {
          const newProgress = { ...prev };
          newProgress[selectedTopic] = [];
          return newProgress;
      });
      setShowRepeatConfirmModal(false);
  };
  
  const handleCloseCertificate = () => {
    const currentLessonKey = completedLessonKey;
    setCompletedLessonKey(null);

    if (isAutoplayEnabled && currentLessonKey && appData) {
        const currentLesson = appData.lessons[currentLessonKey];
        if (!currentLesson) return;
        const category = currentLesson.category;
        
        const lessonKeysInCategory = Object.keys(appData.lessons).filter(key => appData.lessons[key].category === category);
        const currentIndex = lessonKeysInCategory.indexOf(currentLessonKey);

        if (currentIndex !== -1) {
            let nextIndex = (currentIndex + 1) % lessonKeysInCategory.length;
            let attempts = 0;
            while (attempts < lessonKeysInCategory.length) {
                const nextLessonKey = lessonKeysInCategory[nextIndex];
                const nextLesson = appData.lessons[nextLessonKey];
                const nextLessonProgress = progress[nextLessonKey]?.length || 0;
                
                if (nextLessonProgress < nextLesson.content.length) {
                    setTimeout(() => {
                        handleSwitchLesson(nextLessonKey);
                    }, 300);
                    return; 
                }
                
                nextIndex = (nextIndex + 1) % lessonKeysInCategory.length;
                attempts++;
            }
        }
    }
  };
  
  const handleDownloadCertificate = async () => {
    if (!completedLessonKey) return;
    const lesson = appData!.lessons[completedLessonKey];
    const lessonTitle = lesson.title[language];
    const certificateElement = document.getElementById('certificate-to-download');
    if (!certificateElement) return;

    setIsDownloading(true);
    try {
        const canvas = await html2canvas(certificateElement, { scale: 2, backgroundColor: '#fdfdf6', useCORS: true });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width, canvas.height] });
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`Certificate-${lessonTitle.replace(/ /g, '-')}.pdf`);
    } catch (error) {
        console.error("Could not generate certificate PDF:", error);
    } finally {
        setIsDownloading(false);
    }
  };

  const handleShareCertificate = async () => {
    if (!completedLessonKey) return;
    const lesson = appData!.lessons[completedLessonKey];
    const lessonTitle = lesson.title[language];
    const certificateElement = document.getElementById('certificate-to-download');
    if (!certificateElement) return;

    if (!navigator.share || !navigator.canShare) {
        alert(t('shareUnsupported'));
        return;
    }

    setIsSharing(true);
    try {
        const canvas = await html2canvas(certificateElement, { scale: 2, backgroundColor: '#fdfdf6', useCORS: true });
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width, canvas.height] });
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
        const pdfBlob = pdf.output('blob');
        const file = new File([pdfBlob], `Certificate-${lessonTitle.replace(/ /g, '-')}.pdf`, { type: 'application/pdf' });
        
        const shareData = {
            title: t('certificateTitle'),
            text: `I have successfully memorized "${lessonTitle}" on the Bayan app.`,
            files: [file],
        };

        if (navigator.canShare(shareData)) {
            await navigator.share(shareData);
        } else {
            alert(t('shareError'));
        }

    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
            // User cancelled the share dialog. This is expected and not an error.
        } else {
            console.error("Could not share certificate:", error);
        }
    } finally {
        setIsSharing(false);
    }
  };

  const handleFeedbackSubmit = (transcriptId: string, feedback: { rating: 'up' | 'down', comment: string }) => {
    console.log('Feedback received for transcript', transcriptId, ':', feedback);
    setTranscripts(prev => prev.map(transcript => 
        transcript.id === transcriptId ? { ...transcript, feedbackSubmitted: true } : transcript
    ));
    setActiveFeedbackId(null);
  };
  
  const handleAdminLoginAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === ADMIN_PASSWORD) {
        setIsAdminMode(true);
        setShowAdminLogin(false);
        setAdminPassword('');
        setAdminError('');
    } else {
        setAdminError(t('adminIncorrectPassword'));
    }
  };
  
  const executeSearch = async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchResult('');
    setShowSearchResults(true);
    setSearchQuery(query); // Set the query in the input box

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
      const response = await ai.models.generateContentStream({
        model: 'gemini-2.5-pro',
        contents: query,
        config: {
          systemInstruction: t('searchSystemInstruction'),
        },
      });

      setIsSearching(false); // Hide loader once stream starts

      for await (const chunk of response) {
        setSearchResult((prev) => prev + chunk.text);
      }
    } catch (error) {
      console.error("AI Search Error:", error);
      setSearchResult(t('searchError'));
      setIsSearching(false); // Also hide on error
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchQuery);
  };
  
  const handleSuggestionClick = (query: string) => {
    executeSearch(query);
  };


  const QuranIcon = ({ size = 48, color = 'var(--accent-color)' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
  );

  const HadithIcon = ({ size = 48, color = 'var(--accent-color)' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
    </svg>
  );

  const FiqhIcon = ({ size = 48, color = 'var(--accent-color)' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v18"></path>
        <path d="M3 7h2.5"></path><path d="M18.5 7H21"></path>
        <path d="M12 15l-2.5-2.5"></path><path d="M14.5 12.5L12 15"></path>
        <path d="M6 10H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h3"></path>
        <path d="M18 10h3a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3"></path>
    </svg>
  );
  
  const lessonIcons = {
    quran: <QuranIcon />,
    hadith: <HadithIcon />,
    fiqh: <FiqhIcon />,
  };
  
  const SettingsIcon = ({ size = 24, color = 'currentColor' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  );

  const SearchIcon = ({ size = 20, color = 'currentColor' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  );

  const CloseIcon = ({ size = 24, color = 'currentColor' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );


  const SearchBar = () => (
    <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
        <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            style={styles.searchInput}
            className="search-input"
        />
        <button type="submit" style={styles.searchButton} aria-label={t('searchButtonLabel')} className="search-button">
            <SearchIcon />
        </button>
    </form>
  );

  const renderHome = () => (
    <div style={styles.container}>
      <header style={styles.mainHeader}>
          <div style={{width: '45px', flexShrink: 0}}></div> {/* Spacer */}
          <div style={{textAlign: 'center', flexGrow: 1}}>
            <h1 style={styles.title} className="title">{appData!.branding.appTitle[language]}</h1>
            <p style={styles.subtitle}>{appData!.branding.appSubtitle[language]}</p>
          </div>
          <button onClick={() => setShowAdminLogin(true)} style={{...styles.iconButton, width: '45px', height: '45px', flexShrink: 0}} aria-label={t('adminAccess')}>
              <SettingsIcon size={22}/>
          </button>
      </header>
      <main style={styles.main}>
        <SearchBar />
        <div style={styles.searchSuggestionsContainer}>
            <p style={styles.searchSuggestionsTitle}>{t('suggestedSearchesTitle')}</p>
            {(translations[language].suggestedSearches as string[]).map((q, i) => (
                <button key={i} style={styles.suggestionButton} className="suggestion-button" onClick={() => handleSuggestionClick(q)}>
                    {q}
                </button>
            ))}
        </div>
        <h2 style={styles.selectionTitle}>{t('selectTodaysLesson')}</h2>
        <div style={styles.cardContainer} className="card-container">
          {Object.keys(appData!.categories).map(categoryKey => {
              const category = appData!.categories[categoryKey];
              const categoryLessons = Object.entries(appData!.lessons).filter(([, lesson]) => lesson.category === categoryKey);
              
              const totalMemorizedCount = categoryLessons.reduce((sum, [key]) => sum + (progress[key]?.length || 0), 0);
              const totalItemCount = categoryLessons.reduce((sum, [, lesson]) => sum + lesson.content.length, 0);
              const progressPercentage = totalItemCount > 0 ? (totalMemorizedCount / totalItemCount) * 100 : 0;

              return (
                  <button key={categoryKey} style={styles.lessonCard} className="lesson-card" onClick={() => setSelectedCategory(categoryKey)}>
                      <div style={styles.cardIconContainer}>
                        {lessonIcons[categoryKey as keyof typeof lessonIcons]}
                      </div>
                      <h3 style={styles.cardTitle}>{category.title[language]}</h3>
                      <div style={styles.cardProgressWrapper}>
                           <span style={styles.cardProgressText}>{Math.round(progressPercentage)}%</span>
                          <div style={styles.cardProgressBarContainer}>
                              <div style={{...styles.cardProgressBar, width: `${progressPercentage}%`}}></div>
                          </div>
                      </div>
                  </button>
              );
          })}
        </div>
      </main>
      <AppFooter/>
    </div>
  );
  
  const renderLessonList = () => {
    if (!selectedCategory || !appData!.categories[selectedCategory]) return null;

    const category = appData!.categories[selectedCategory];
    const lessonsInCategory = Object.entries(appData!.lessons).filter(
        ([, lesson]) => lesson.category === selectedCategory
    );

    return (
      <div style={styles.container}>
        <header style={styles.lessonHeader}>
             <button onClick={() => setSelectedCategory(null)} style={{...styles.backButton, transform: language === 'ar' ? 'scaleX(1)' : 'scaleX(-1)'}} className="back-button">{t('backButton')}</button>
             <h1 style={styles.title} className="title">{category.title[language]}</h1>
             <button onClick={() => setShowAdminLogin(true)} style={{...styles.iconButton, width: '45px', height: '45px'}} aria-label={t('adminAccess')}>
                <SettingsIcon size={22}/>
             </button>
        </header>
        <main style={styles.main}>
            <SearchBar />
            <div style={styles.searchSuggestionsContainer}>
                <p style={styles.searchSuggestionsTitle}>{t('suggestedSearchesTitle')}</p>
                {(translations[language].suggestedSearches as string[]).map((q, i) => (
                    <button key={i} style={styles.suggestionButton} className="suggestion-button" onClick={() => handleSuggestionClick(q)}>
                        {q}
                    </button>
                ))}
            </div>
            <div style={{...styles.cardContainer, marginTop: '2rem'}} className="card-container">
                {lessonsInCategory.map(([lessonKey, lesson]) => {
                    const memorizedCount = progress[lessonKey]?.length || 0;
                    const totalCount = lesson.content.length;
                    const progressPercentage = totalCount > 0 ? (memorizedCount / totalCount) * 100 : 0;
                    
                    return (
                        <button key={lessonKey} style={styles.lessonCard} className="lesson-card" onClick={() => handleTopicSelection(lessonKey)}>
                            <h3 style={styles.cardTitle}>{lesson.title[language]}</h3>
                            <div style={styles.cardProgressWrapper}>
                                <span style={styles.cardProgressText}>{Math.round(progressPercentage)}%</span>
                                <div style={styles.cardProgressBarContainer}>
                                    <div style={{...styles.cardProgressBar, width: `${progressPercentage}%`}}></div>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </main>
         <AppFooter/>
      </div>
    );
  };
  
  const MicIcon = ({ size = 24, color = 'currentColor' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" y1="19" x2="12" y2="23"></line>
        <line x1="8" y1="23" x2="16" y2="23"></line>
    </svg>
  );

  const MenuIcon = ({ size = 24, color = 'currentColor' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  );

  const RepeatIcon = ({ size = 24, color = 'currentColor' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 1l4 4-4 4"/>
      <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
      <path d="M7 23l-4-4 4-4"/>
      <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
    </svg>
  );
  
  const PlayIcon = ({ size = 20, color = 'currentColor' }) => (
    <svg height={size} viewBox="0 0 24 24" width={size} fill={color}><path d="M8 5v14l11-7z" /></svg>
  );
  
  const PauseIcon = ({ size = 20, color = 'currentColor' }) => (
    <svg height={size} viewBox="0 0 24 24" width={size} fill={color}><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
  );

  const ThumbsUpIcon = ({ size = 18, color = 'currentColor', filled = false }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : "none"} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 10v12" />
        <path d="M18 10h-5.41l.93-4.65a2 2 0 0 0-1.05-2.3L11.5 2 7 6.5V10h11l-2 9H7" />
    </svg>
  );

  const ThumbsDownIcon = ({ size = 18, color = 'currentColor', filled = false }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : "none"} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 14V2" />
        <path d="M18 14h-5.41l.93 4.65a2 2 0 0 1-1.05 2.3L11.5 22 7 17.5V14h11l-2-9H7" />
    </svg>
  );

  const SealIcon = () => (
    <div style={styles.sealContainer}>
      <svg width="80" height="80" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48" fill="#c0a878" stroke="#a08858" strokeWidth="2" />
        <circle cx="50" cy="50" r="42" fill="#d4af37" />
        <polygon points="50,15 61,40 88,40 68,57 78,85 50,70 22,85 32,57 12,40 39,40" fill="#FFF" />
      </svg>
    </div>
  );


  const Sidebar = () => {
      const sortedHistory = (Object.entries(historyLog) as [string, string][])
        .sort((a, b) => new Date(b[1]).getTime() - new Date(a[1]).getTime());

      const dynamicSidebarStyles: React.CSSProperties = {
          ...styles.sidebar,
          ...(language === 'ar' ? { right: 0, transform: 'translateX(100%)' } : { left: 0, transform: 'translateX(-100%)' }),
          ...(isSidebarOpen ? { transform: 'translateX(0)' } : {}),
      };

      return (
          <>
            <div style={{...styles.sidebarOverlay, ...(isSidebarOpen ? styles.sidebarOverlayActive : {})}} onClick={() => setIsSidebarOpen(false)}></div>
            <aside style={dynamicSidebarStyles} className="sidebar">
                <h2 style={styles.sidebarTitle}>{t('sidebarTitle')}</h2>
                <ul style={styles.sidebarList}>
                    {Object.keys(appData!.lessons).map(topicKey => (
                        <li key={topicKey}>
                            <button 
                                style={{
                                    ...styles.sidebarButton,
                                    textAlign: language === 'ar' ? 'right' : 'left',
                                    ...(selectedTopic === topicKey ? styles.sidebarButtonActive : {})
                                }}
                                onClick={() => handleSwitchLesson(topicKey)}
                            >
                                {appData!.lessons[topicKey].title[language]}
                                {progress[topicKey] && (
                                    <div style={styles.sidebarProgressContainer}>
                                        <div style={{
                                            ...styles.sidebarProgressBar,
                                            width: `${(progress[topicKey].length / appData!.lessons[topicKey].content.length) * 100}%`
                                        }}></div>
                                    </div>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
                <hr style={styles.sidebarSeparator}/>
                <h3 style={styles.historyTitle}>{t('audioSettingsTitle')}</h3>
                <div style={styles.settingsItem}>
                    <label htmlFor="voice-select" style={styles.sidebarLabel}>{t('sheikhVoiceLabel')}</label>
                    <select
                        id="voice-select"
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        style={styles.sidebarSelect}
                    >
                        {Object.entries(appData!.voices).map(([key, voiceData]) => (
                            <option key={key} value={key}>{voiceData.name[language]}</option>
                        ))}
                    </select>
                </div>
                
                <div style={styles.settingsItem}>
                    <div style={styles.sliderLabelContainer}>
                        <label htmlFor="pitch-slider" style={styles.sidebarLabel}>{t('pitchLabel')}</label>
                        <span style={styles.settingsSliderValue}>{pitch.toFixed(0)}</span>
                    </div>
                    <input
                        id="pitch-slider"
                        type="range"
                        min="-20"
                        max="20"
                        step="1"
                        value={pitch}
                        onChange={handlePitchChange}
                        style={styles.settingsSlider}
                    />
                </div>

                <div style={styles.settingsItem}>
                    <div style={styles.sliderLabelContainer}>
                        <label htmlFor="rate-slider" style={styles.sidebarLabel}>{t('speakingRateLabel')}</label>
                        <span style={styles.settingsSliderValue}>{speakingRate.toFixed(2)}x</span>
                    </div>
                    <input
                        id="rate-slider"
                        type="range"
                        min="0.25"
                        max="2.0"
                        step="0.05"
                        value={speakingRate}
                        onChange={handleSpeakingRateChange}
                        style={styles.settingsSlider}
                    />
                </div>

                <hr style={styles.sidebarSeparator}/>
                <h3 style={styles.historyTitle}>{t('generalSettingsTitle')}</h3>
                <div style={styles.settingsItem}>
                    <div style={styles.toggleContainer}>
                        <label htmlFor="autoplay-toggle" style={styles.sidebarLabel}>{t('autoplayLabel')}</label>
                        <label style={styles.toggleSwitch}>
                            <input
                                id="autoplay-toggle"
                                type="checkbox"
                                checked={isAutoplayEnabled}
                                onChange={handleAutoplayToggle}
                                style={{ opacity: 0, width: 0, height: 0 }}
                            />
                            <span style={{
                                ...styles.toggleSlider,
                                ...(isAutoplayEnabled ? styles.toggleSliderChecked : {})
                            }}></span>
                        </label>
                    </div>
                </div>

                 <hr style={styles.sidebarSeparator}/>
                 <h3 style={styles.historyTitle}>{t('language')}</h3>
                 <div style={styles.langSwitcher}>
                    <button onClick={() => handleLanguageChange('en')} style={language === 'en' ? styles.langButtonActive : styles.langButton}>English</button>
                    <button onClick={() => handleLanguageChange('ar')} style={language === 'ar' ? styles.langButtonActive : styles.langButton}>العربية</button>
                 </div>

                {sortedHistory.length > 0 && (
                  <>
                    <hr style={styles.sidebarSeparator}/>
                    <h3 style={styles.historyTitle}>{t('reviewHistoryTitle')}</h3>
                    <ul style={styles.historyList}>
                       {sortedHistory.map(([topicKey, isoDate]) => (
                         appData!.lessons[topicKey] &&
                         <li key={topicKey}>
                           <button
                             style={{
                               ...styles.sidebarButton,
                               textAlign: language === 'ar' ? 'right' : 'left',
                               ...(selectedTopic === topicKey ? styles.sidebarButtonActive : {})
                             }}
                             onClick={() => handleSwitchLesson(topicKey)}
                           >
                             {appData!.lessons[topicKey].title[language]}
                             <br />
                             <small style={styles.historyItemDate}>
                               {t('lastReviewed')} {new Date(isoDate).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                             </small>
                           </button>
                         </li>
                       ))}
                    </ul>
                  </>
                )}
            </aside>
          </>
        );
  }
  
    const ConfirmationModal = () => {
        if (!showConfirmationModal) return null;

        const handleConfirm = () => {
            setCompletedLessonKey(showConfirmationModal);
            setShowConfirmationModal(null);
        };

        const handleSkip = () => {
            setShowConfirmationModal(null);
        };

        return (
            <div style={styles.confirmationOverlay} onClick={handleSkip}>
                <div style={styles.confirmationModal} onClick={(e) => e.stopPropagation()}>
                    <h3 style={styles.confirmationTitle}>{t('confirmationTitle')}</h3>
                    <p style={styles.confirmationMessage}>{t('confirmationMessage')}</p>
                    <div style={styles.confirmationButtons}>
                        <button onClick={handleConfirm} style={styles.confirmButton}>{t('confirmButton')}</button>
                        <button onClick={handleSkip} style={styles.skipButton}>{t('skipButton')}</button>
                    </div>
                </div>
            </div>
        );
    };
    
    const AdminLoginModal = () => {
        if (!showAdminLogin) return null;

        return (
            <div style={styles.confirmationOverlay} onClick={() => setShowAdminLogin(false)}>
                <div style={styles.confirmationModal} onClick={(e) => e.stopPropagation()}>
                    <h3 style={styles.confirmationTitle}>{t('adminLoginTitle')}</h3>
                    <form onSubmit={handleAdminLoginAttempt}>
                        <div style={styles.adminFormGroup}>
                            <label htmlFor="admin-password" style={{textAlign: language === 'ar' ? 'right' : 'left'}}>{t('adminPasswordLabel')}</label>
                            <input
                                id="admin-password"
                                type="password"
                                value={adminPassword}
                                onChange={(e) => {
                                    setAdminPassword(e.target.value);
                                    setAdminError('');
                                }}
                                placeholder={t('adminEnterPassword')}
                                style={styles.adminLoginInput}
                                autoFocus
                            />
                            {adminError && <p style={styles.adminLoginError}>{adminError}</p>}
                        </div>
                        <div style={styles.confirmationButtons}>
                            <button type="submit" style={styles.confirmButton}>{t('adminLoginButton')}</button>
                            <button type="button" onClick={() => setShowAdminLogin(false)} style={styles.skipButton}>{t('cancelButton')}</button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };


  const CertificateModal = () => {
    if (!completedLessonKey) return null;
    const lesson = appData!.lessons[completedLessonKey];
    return (
        <div style={styles.certificateOverlay} onClick={() => !isDownloading && !isSharing && handleCloseCertificate()}>
            <div style={styles.certificate} onClick={(e) => e.stopPropagation()}>
                <div id="certificate-to-download" style={styles.certificateWrapper}>
                    <div style={styles.certificateBorder}>
                        <h2 style={styles.certificateTitle}>{t('certificateTitle')}</h2>
                        <p style={styles.certificateText}>{t('certificateWitness')}</p>
                        <p style={styles.certificateName}>{userName || t('certificateStudentPlaceholder')}</p>
                        <p style={styles.certificateText}>{t('certificateCompleted')}</p>
                        <p style={styles.certificateLesson}>{lesson.title[language]}</p>
                        <p style={styles.certificateDate}>{t('certificateDate')} {new Date().toLocaleDateString(language === 'ar' ? 'ar-EG-u-nu-arab' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <p style={styles.certificateCongrats}>{t('certificateCongrats')}</p>
                        <div style={styles.certificateFooter}>
                            <div style={styles.certificateSignature}>
                                <p style={styles.signatureName}>{t('certificateSignatureName')}</p>
                                <p style={styles.signatureTitle}>{t('certificateSignatureTitle')}</p>
                            </div>
                           <SealIcon />
                        </div>
                    </div>
                </div>

                <div style={styles.certificateControls}>
                    <div style={styles.certificateNameInputContainer}>
                         <label htmlFor="user-name-input" style={styles.certificateLabel}>{t('certificateNameInputLabel')}</label>
                         <input
                             id="user-name-input"
                             type="text"
                             value={userName}
                             onChange={(e) => handleUserNameChange(e.target.value)}
                             placeholder={t('certificateNameInputPlaceholder')}
                             style={styles.certificateNameInput}
                             disabled={isDownloading || isSharing}
                         />
                    </div>
                    
                    <div style={styles.certificateButtonContainer}>
                        {navigator.share && (
                             <button 
                                onClick={handleShareCertificate} 
                                style={styles.certificateShareButton}
                                disabled={isDownloading || isSharing}
                            >
                                {isSharing ? t('certificateSharing') : t('certificateShareButton')}
                            </button>
                        )}
                        <button 
                            onClick={handleDownloadCertificate} 
                            style={styles.certificateDownloadButton}
                            disabled={isDownloading || isSharing}
                        >
                            {isDownloading ? t('certificateDownloading') : t('certificateDownloadButton')}
                        </button>
                        <button 
                            onClick={handleCloseCertificate} 
                            style={styles.certificateCloseButton}
                            disabled={isDownloading || isSharing}
                        >
                            {t('certificateCloseButton')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
  };
  
  const AudioPlayer = ({ audioBuffer, audioContext, id, playbackState, onPlaybackChange }: {
    audioBuffer: AudioBuffer,
    audioContext: AudioContext,
    id: string,
    playbackState: { currentlyPlayingId: string | null },
    onPlaybackChange: (newState: { currentlyPlayingId: string | null }) => void
  }) => {
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);

    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const playbackStartTimeRef = useRef(0);
    const pauseOffsetRef = useRef(0);
    const animationFrameRef = useRef(0);

    const isPlaying = playbackState.currentlyPlayingId === id;
    const duration = audioBuffer.duration;

    const cleanup = useCallback(() => {
        if (sourceNodeRef.current) {
            sourceNodeRef.current.onended = null;
            sourceNodeRef.current.stop();
            sourceNodeRef.current = null;
        }
        cancelAnimationFrame(animationFrameRef.current);
    }, []);
    
    const updateProgress = useCallback(() => {
        const elapsedTime = audioContext.currentTime - playbackStartTimeRef.current + pauseOffsetRef.current;
        if (elapsedTime < duration) {
            setCurrentTime(elapsedTime);
            setProgress(elapsedTime / duration);
            animationFrameRef.current = requestAnimationFrame(updateProgress);
        } else {
            setCurrentTime(duration);
            setProgress(1);
            pauseOffsetRef.current = 0;
            onPlaybackChange({ currentlyPlayingId: null });
        }
    }, [audioContext, duration, onPlaybackChange]);

    const play = useCallback(() => {
        cleanup();
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start(0, pauseOffsetRef.current);

        source.onended = () => {
            if (playbackState.currentlyPlayingId === id) { // Only reset if it ended naturally
                cancelAnimationFrame(animationFrameRef.current);
                pauseOffsetRef.current = 0;
                setProgress(0);
                setCurrentTime(0);
                onPlaybackChange({ currentlyPlayingId: null });
            }
        };

        sourceNodeRef.current = source;
        playbackStartTimeRef.current = audioContext.currentTime;
        animationFrameRef.current = requestAnimationFrame(updateProgress);
    }, [audioBuffer, audioContext, cleanup, id, onPlaybackChange, playbackState.currentlyPlayingId, updateProgress]);

    const pause = useCallback(() => {
        if (!sourceNodeRef.current) return;
        pauseOffsetRef.current += audioContext.currentTime - playbackStartTimeRef.current;
        cleanup();
    }, [audioContext, cleanup]);

    useEffect(() => {
        if (isPlaying) {
            play();
        } else {
            pause();
        }
        return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPlaying]);

    const handlePlayPauseToggle = () => {
        onPlaybackChange({ currentlyPlayingId: isPlaying ? null : id });
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const seekTime = parseFloat(e.target.value) * duration;
        pauseOffsetRef.current = seekTime;
        setProgress(seekTime / duration);
        setCurrentTime(seekTime);
        if(isPlaying) play();
    };
    
    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    return (
        <div style={styles.audioPlayerContainer}>
            <button onClick={handlePlayPauseToggle} style={styles.audioPlayerButton}>
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <div style={styles.audioPlayerProgressWrapper}>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={progress}
                    onChange={handleSeek}
                    style={styles.audioPlayerSlider}
                />
            </div>
            <span style={styles.audioPlayerTime}>{formatTime(currentTime)} / {formatTime(duration)}</span>
        </div>
    );
  };
  
  const FeedbackForm = ({ onSubmit, onClose }: {
    onSubmit: (feedback: { rating: 'up' | 'down', comment: string }) => void,
    onClose: () => void,
  }) => {
    const [rating, setRating] = useState<'up' | 'down' | null>(null);
    const [comment, setComment] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating) {
            onSubmit({ rating, comment });
        }
    };
    
    return (
        <form onSubmit={handleSubmit} style={styles.feedbackForm}>
            <p style={styles.feedbackFormTitle}>{t('feedbackFormTitle')}</p>
            <div style={styles.feedbackRatingContainer}>
                <button type="button" onClick={() => setRating('up')} style={{...styles.feedbackThumbButton, ...(rating === 'up' ? styles.feedbackThumbButtonActive : {})}}>
                    <ThumbsUpIcon filled={rating==='up'}/>
                </button>
                <button type="button" onClick={() => setRating('down')} style={{...styles.feedbackThumbButton, ...(rating === 'down' ? styles.feedbackThumbButtonActive : {})}}>
                     <ThumbsDownIcon filled={rating==='down'}/>
                </button>
            </div>
            <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('feedbackCommentPlaceholder')}
                style={styles.feedbackTextarea}
                rows={3}
            />
            <div style={styles.feedbackFormActions}>
                <button type="button" onClick={onClose} style={styles.feedbackCancelButton}>{t('cancelButton')}</button>
                <button type="submit" disabled={!rating} style={styles.feedbackSubmitButton}>{t('submitFeedback')}</button>
            </div>
        </form>
    );
  };

  const SearchResultsModal = () => {
    if (!showSearchResults) return null;

    const handleClose = () => {
        setShowSearchResults(false);
        setSearchQuery('');
    };

    return (
        <div style={styles.confirmationOverlay} onClick={handleClose}>
            <div style={styles.searchResultsModal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.searchResultsHeader}>
                    <h3 style={{ ...styles.confirmationTitle, ...styles.searchResultsTitleText }}>{t('searchResultsTitle')}</h3>
                    <button onClick={handleClose} style={styles.searchModalCloseButton} aria-label={t('certificateCloseButton')} className="search-modal-close-button">
                        <CloseIcon size={20} />
                    </button>
                </div>
                <div style={styles.searchResultsContent} dir="auto">
                    {isSearching ? (
                        <div style={styles.loaderContainer}>
                           <div style={styles.loader}></div>
                           <p>{t('searchLoading')}</p>
                        </div>
                    ) : (
                        <p style={styles.searchResultText}>{searchResult}</p>
                    )}
                </div>
                <div style={styles.searchResultsFooter}>
                    <button onClick={handleClose} style={styles.skipButton}>{t('certificateCloseButton')}</button>
                </div>
            </div>
        </div>
    );
  };


  const renderLesson = () => {
    if (!selectedTopic || !appData!.lessons[selectedTopic]) return null;
    const lesson = appData!.lessons[selectedTopic];
    const memorizedCount = progress[selectedTopic]?.length || 0;
    const totalCount = lesson.content.length;
    const progressPercentage = totalCount > 0 ? (memorizedCount / totalCount) * 100 : 0;

    return (
      <div style={styles.container}>
        <header style={styles.lessonHeader} className="lesson-header">
            <button onClick={() => { 
                if (selectedTopic) {
                    const currentProgress = progress[selectedTopic] || [];
                    localStorage.setItem('bayanProgress', JSON.stringify({ ...progress, [selectedTopic]: currentProgress }));
                }
                stopSession();
                setSelectedTopic(null); 
                // Don't reset category, so we go back to the lesson list
            }} style={{...styles.backButton, transform: language === 'ar' ? 'scaleX(1)' : 'scaleX(-1)'}} className="back-button">{t('backButton')}</button>
            <h1 style={styles.title} className="title">{lesson.title[language]}</h1>
            <div style={styles.headerActions}>
                <button onClick={() => setShowRepeatConfirmModal(true)} style={styles.iconButton} aria-label={t('repeatLesson')}>
                    <RepeatIcon size={22} />
                </button>
                 <button onClick={() => setShowAdminLogin(true)} style={styles.iconButton} aria-label={t('adminAccess')}>
                    <SettingsIcon size={22}/>
                </button>
                <button onClick={() => setIsSidebarOpen(true)} style={styles.iconButton} className="menu-button">
                    <MenuIcon size={28} />
                </button>
            </div>
        </header>

        <div style={{ ...styles.lessonLayout, gridTemplateColumns: language === 'ar' ? '1fr 1.5fr' : '1.5fr 1fr' }} className="lesson-layout">
            <aside style={{...styles.lessonContent, ...(language === 'en' && {order: 2})}} className="lesson-content">
                 <div style={styles.progressContainer}>
                     <div style={styles.progressHeader}>
                        <h3 style={{margin: 0}}>{t('memorizationProgress')}</h3>
                        <span>{memorizedCount}/{totalCount}</span>
                     </div>
                     <div style={styles.progressBarContainer}>
                        <div style={{...styles.progressBar, width: `${progressPercentage}%`}}></div>
                     </div>
                 </div>
                 <ul style={styles.lessonList}>
                    {lesson.content.map((item, index) => {
                        const isMemorized = progress[selectedTopic]?.includes(index);
                        return (
                             <li key={index} style={styles.lessonItem}>
                                <button 
                                    onClick={() => handleToggleProgress(selectedTopic, index)}
                                    style={{...styles.progressButton, ...(isMemorized ? styles.progressButtonChecked : {})}}
                                    aria-label={isMemorized ? t('unmarkAsMemorized') : t('markAsMemorized')}
                                >
                                  {isMemorized && '✔'}
                                </button>
                                <span style={{...styles.quranText, ...(isMemorized ? styles.quranTextMemorized : {})}} className="quran-text">{item}</span>
                             </li>
                        );
                    })}
                 </ul>
            </aside>
            <main style={{...styles.interactionPanel, ...(language === 'en' && {order: 1})}} className="interaction-panel">
                <div style={styles.conversation} className="conversation">
                    {transcripts.map((transcript) => (
                        <div key={transcript.id} style={transcript.source === 'user' ? styles.userBubble : styles.sheikhBubble} className={transcript.source === 'user' ? 'user-bubble' : 'sheikh-bubble'}>
                           <strong>{transcript.source === 'user' ? t('you') : t('sheikh')}</strong> {transcript.text}
                           {transcript.source === 'sheikh' && transcript.audioBuffer && outputAudioContextRef.current && (
                                <AudioPlayer
                                    audioBuffer={transcript.audioBuffer}
                                    audioContext={outputAudioContextRef.current}
                                    id={transcript.id}
                                    playbackState={playbackState}
                                    onPlaybackChange={setPlaybackState}
                                />
                           )}
                            {transcript.source === 'sheikh' && (
                                <div style={styles.feedbackContainer}>
                                    {activeFeedbackId === transcript.id ? (
                                        <FeedbackForm 
                                            onSubmit={(feedback) => handleFeedbackSubmit(transcript.id, feedback)}
                                            onClose={() => setActiveFeedbackId(null)}
                                        />
                                    ) : transcript.feedbackSubmitted ? (
                                        <span style={styles.feedbackSubmittedText}>{t('feedbackSubmitted')}</span>
                                    ) : (
                                        <button onClick={() => setActiveFeedbackId(transcript.id)} style={styles.feedbackButton}>{t('feedbackButton')}</button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    <div ref={conversationEndRef} />
                </div>
                <div style={styles.controls}>
                    <p style={styles.status}>{status}</p>
                     <div style={styles.micButtonWrapper}>
                        {isSessionActive && <div style={styles.pulsingRing}></div>}
                        <button 
                            onClick={handleMicClick} 
                            style={{
                                ...styles.micButton, 
                                ...(isSessionActive ? styles.stopButton : styles.startButton),
                                ...(isConnecting ? styles.connectingButton : {})
                            }}
                            disabled={isConnecting || !selectedTopic}
                            aria-label={isSessionActive ? t('statusEndingSession') : (isConnecting ? t('statusSessionStarting') : 'Start recitation session')}
                            aria-live="polite"
                        >
                           <MicIcon size={32} color="#fff" />
                        </button>
                    </div>
                </div>
            </main>
        </div>
        <Sidebar />
        <ConfirmationModal />
        <CertificateModal />
        {showRepeatConfirmModal && (
            <div style={styles.confirmationOverlay}>
                <div style={styles.confirmationModal}>
                    <h3 style={styles.confirmationTitle}>{t('repeatConfirmationTitle')}</h3>
                    <p style={styles.confirmationMessage}>{t('repeatConfirmationMessage')}</p>
                    <div style={styles.confirmationButtons}>
                        <button onClick={handleRepeatLessonConfirm} style={styles.confirmButton}>{t('confirmRepeatButton')}</button>
                        <button onClick={() => setShowRepeatConfirmModal(false)} style={styles.skipButton}>{t('cancelButton')}</button>
                    </div>
                </div>
            </div>
        )}
        <AppFooter/>
      </div>
    );
  };
  
  const AppFooter = () => (
       <footer style={styles.footer}>
          <div style={styles.langSwitcherFooter}>
            <button onClick={() => handleLanguageChange('en')} style={language === 'en' ? styles.langButtonActive : styles.langButton}>English</button>
            <button onClick={() => handleLanguageChange('ar')} style={language === 'ar' ? styles.langButtonActive : styles.langButton}>العربية</button>
          </div>
          <div style={{marginTop: '1rem'}}>
            {t('footerDev')}
            <a href={appData?.contact.facebook} target="_blank" rel="noopener noreferrer" style={{ ...styles.footerLink, ...(language === 'ar' ? { marginRight: '0.25rem' } : { marginLeft: '0.25rem' }) }}>
               {t('footerLink')}
            </a>
          </div>
       </footer>
  );
  
  const AdminPanel = ({ data, onSave, onClose }: { data: typeof DEFAULT_APP_DATA, onSave: (data: typeof DEFAULT_APP_DATA) => void, onClose: () => void }) => {
    const [localData, setLocalData] = useState(JSON.parse(JSON.stringify(data))); // Deep copy
    
    const handleBrandingChange = (field: 'appTitle' | 'appSubtitle', lang: 'ar' | 'en', value: string) => {
        setLocalData((prev: any) => ({
            ...prev,
            branding: { ...prev.branding, [field]: { ...prev.branding[field], [lang]: value } }
        }));
    };
    
    const handleLessonChange = (key: string, field: 'title' | 'content' | 'category', value: any, lang?: 'ar' | 'en') => {
        setLocalData((prev: any) => ({
            ...prev,
            lessons: {
                ...prev.lessons,
                [key]: {
                    ...prev.lessons[key],
                    [field]: field === 'title' 
                        ? { ...prev.lessons[key][field], [lang]: value } 
                        : (field === 'content' ? value.split('\n') : value)
                }
            }
        }));
    };

    const handleAddLesson = () => {
        const newKey = `lesson_${Date.now()}`;
        setLocalData((prev: any) => ({
            ...prev,
            lessons: {
                ...prev.lessons,
                [newKey]: { category: 'quran', title: { ar: 'درس جديد', en: 'New Lesson' }, content: ['محتوى جديد...'] }
            }
        }));
    };

    const handleDeleteLesson = (key: string) => {
        if (window.confirm(t('adminConfirmDelete'))) {
            setLocalData((prev: any) => {
                const newLessons = { ...prev.lessons };
                delete newLessons[key];
                return { ...prev, lessons: newLessons };
            });
        }
    };
    
    const handleVoiceChange = (key: string, lang: 'ar' | 'en', value: string) => {
      setLocalData((prev: any) => ({
        ...prev,
        voices: { ...prev.voices, [key]: { ...prev.voices[key], name: { ...prev.voices[key].name, [lang]: value } } }
      }));
    };
    
    const handleContactChange = (field: 'whatsapp' | 'facebook' | 'twitter', value: string) => {
        setLocalData((prev: any) => ({
            ...prev,
            contact: { ...prev.contact, [field]: value }
        }));
    };

    return (
        <div style={styles.adminOverlay}>
            <div style={styles.adminPanel}>
                <h2 style={styles.adminTitle}>{t('adminPanelTitle')}</h2>
                <div style={styles.adminContent}>
                    {/* General Settings */}
                    <h3>{t('adminGeneralSettings')}</h3>
                    <div style={styles.adminFormGroup}>
                        <label>{t('adminAppTitleLabel')} (AR)</label>
                        <input type="text" value={localData.branding.appTitle.ar} onChange={e => handleBrandingChange('appTitle', 'ar', e.target.value)} />
                        <label>{t('adminAppTitleLabel')} (EN)</label>
                        <input type="text" value={localData.branding.appTitle.en} onChange={e => handleBrandingChange('appTitle', 'en', e.target.value)} />
                    </div>
                    <div style={styles.adminFormGroup}>
                        <label>{t('adminAppSubtitleLabel')} (AR)</label>
                        <input type="text" value={localData.branding.appSubtitle.ar} onChange={e => handleBrandingChange('appSubtitle', 'ar', e.target.value)} />
                        <label>{t('adminAppSubtitleLabel')} (EN)</label>
                        <input type="text" value={localData.branding.appSubtitle.en} onChange={e => handleBrandingChange('appSubtitle', 'en', e.target.value)} />
                    </div>

                    {/* Lessons */}
                    <hr style={styles.sidebarSeparator}/>
                    <h3>{t('adminLessons')}</h3>
                    {/* FIX: Type the 'lesson' object to resolve property access errors. */}
                    {Object.entries(localData.lessons).map(([key, lesson]: [string, Lesson]) => (
                        <div key={key} style={styles.adminItem}>
                            <h4>{lesson.title[language]}</h4>
                            <div style={styles.adminFormGroup}>
                                <label>{t('adminLessonTitle')} (AR)</label>
                                <input type="text" value={lesson.title.ar} onChange={e => handleLessonChange(key, 'title', e.target.value, 'ar')} />
                                <label>{t('adminLessonTitle')} (EN)</label>
                                <input type="text" value={lesson.title.en} onChange={e => handleLessonChange(key, 'title', e.target.value, 'en')} />
                                <label>Category</label>
                                <select value={lesson.category} onChange={e => handleLessonChange(key, 'category', e.target.value)}>
                                    {Object.keys(localData.categories).map(catKey => (
                                        <option key={catKey} value={catKey}>{localData.categories[catKey].title[language]}</option>
                                    ))}
                                </select>
                                <label>{t('adminLessonContent')}</label>
                                <textarea value={lesson.content.join('\n')} onChange={e => handleLessonChange(key, 'content', e.target.value)} rows={5}></textarea>
                            </div>
                            <button style={styles.adminDeleteButton} onClick={() => handleDeleteLesson(key)}>{t('adminDelete')}</button>
                        </div>
                    ))}
                    <button onClick={handleAddLesson} style={{marginTop: '1rem'}}>{t('adminAddNewLesson')}</button>
                    
                    {/* Voices */}
                    <hr style={styles.sidebarSeparator}/>
                    <h3>{t('adminVoices')}</h3>
                    {/* FIX: Type the 'voice' object to resolve property access errors. */}
                    {Object.entries(localData.voices).map(([key, voice]: [string, Voice]) => (
                      <div key={key} style={styles.adminItem}>
                        <h4>{key}</h4>
                        <div style={styles.adminFormGroup}>
                          <label>{t('adminVoiceName')} (AR)</label>
                          <input type="text" value={voice.name.ar} onChange={e => handleVoiceChange(key, 'ar', e.target.value)} />
                          <label>{t('adminVoiceName')} (EN)</label>
                          <input type="text" value={voice.name.en} onChange={e => handleVoiceChange(key, 'en', e.target.value)} />
                        </div>
                      </div>
                    ))}
                    
                     {/* Contact */}
                    <hr style={styles.sidebarSeparator}/>
                    <h3>{t('adminContact')}</h3>
                    <div style={styles.adminFormGroup}>
                        <label>{t('adminWhatsapp')}</label>
                        <input type="text" value={localData.contact.whatsapp} onChange={e => handleContactChange('whatsapp', e.target.value)} />
                        <label>{t('adminFacebook')}</label>
                        <input type="text" value={localData.contact.facebook} onChange={e => handleContactChange('facebook', e.target.value)} />
                        <label>{t('adminTwitter')}</label>
                        <input type="text" value={localData.contact.twitter} onChange={e => handleContactChange('twitter', e.target.value)} />
                    </div>
                </div>

                <div style={styles.adminFooter}>
                    <button onClick={() => { onSave(localData); onClose(); }} style={styles.adminSaveButton}>{t('adminSave')}</button>
                    <button onClick={onClose}>{t('adminClose')}</button>
                </div>
            </div>
        </div>
    );
  };
  
  if (!appData) {
      return <div style={{textAlign: 'center', paddingTop: '4rem'}}>Loading...</div>;
  }

  return (
     <>
        <style>{`
            @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes slideIn { from { opacity: 0; transform: scale(0.9) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            .fade-in { animation: fadeIn 0.5s ease-out forwards; }
            @keyframes pulse {
                0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(0, 117, 94, 0.7); }
                70% { transform: scale(1); box-shadow: 0 0 0 20px rgba(0, 117, 94, 0); }
                100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(0, 117, 94, 0); }
            }
            .suggestion-button:hover {
                background-color: #e8f5e9;
                border-color: var(--accent-color);
            }
            .search-input:focus {
                border-color: var(--accent-color);
                box-shadow: 0 0 0 3px rgba(0, 117, 94, 0.1);
                outline: none;
            }
            .card-container { animation: slideIn 0.6s ease-out forwards; }
            .lesson-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
            }
            .search-button:hover { transform: translateY(-50%) scale(1.1); }
            .search-modal-close-button:hover { background-color: #f0f0f0; color: var(--text-color); }
            
            /* --- RESPONSIVE STYLLES --- */
            @media (max-width: 768px) {
                body { padding: 0 !important; }
                .app-wrapper { padding: 1rem !important; height: 100vh; border-radius: 0 !important; border: none !important; box-shadow: none !important; display: flex; flex-direction: column; }
                .title { font-size: 2rem !important; }
                .card-container { grid-template-columns: 1fr !important; }
                .lesson-layout { grid-template-columns: 1fr !important; flex-grow: 1; min-height: 0; gap: 1rem !important; }
                .lesson-header { padding-bottom: 0.75rem !important; }
                .lesson-header .title { font-size: 1.5rem !important; }
                .back-button { padding: 0.4rem 0.6rem !important; font-size: 0.8rem !important; min-width: auto !important; }
                .lesson-content { max-height: 45vh !important; padding: 1rem !important; order: 0 !important; }
                .interaction-panel { order: 0 !important; flex-grow: 1; min-height: 0; display: flex; flex-direction: column; }
                .quran-text { font-size: 1.25rem !important; line-height: 2.1 !important; }
                .conversation { min-height: 150px !important; flex-grow: 1; }
                .sidebar { width: 280px !important; }
                .admin-panel { width: 95vw !important; }
            }
            @media (max-width: 480px) {
                .app-wrapper { padding: 0.5rem !important; }
                .lesson-header .title { font-size: 1.2rem !important; }
                .quran-text { font-size: 1.1rem !important; }
                .user-bubble, .sheikh-bubble { padding: 0.5rem 0.75rem !important; font-size: 0.9rem; }
            }
        `}</style>
        <div style={styles.appWrapper} className="fade-in app-wrapper">
             {selectedTopic ? renderLesson() : (selectedCategory ? renderLessonList() : renderHome())}
             {isAdminMode && <AdminPanel data={appData} onSave={updateAppData} onClose={() => setIsAdminMode(false)} />}
             <AdminLoginModal />
             <SearchResultsModal />
        </div>
     </>
  );
};

const styles: { [key:string]: React.CSSProperties } = {
  appWrapper: {
      backgroundColor: 'var(--secondary-bg)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
      border: '1px solid var(--border-color)',
      padding: '2rem',
      width: '100%',
  },
  container: { display: 'flex', flexDirection: 'column', gap: '2rem' },
  mainHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem' },
  lessonHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem' },
  backButton: { background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-color)', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem', minWidth: '90px' },
  headerActions: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  iconButton: { background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-color)', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '45px', height: '45px' },
  title: { fontFamily: 'var(--font-quran)', color: 'var(--accent-color)', fontSize: '2.5rem', margin: 0, textAlign: 'center', flexGrow: 1 },
  subtitle: { fontSize: '1.2rem', margin: '0.5rem 0 0', color: '#777' },
  main: { textAlign: 'center' },
  selectionTitle: { marginBottom: '2rem', fontSize: '1.5rem', marginTop: '2rem' },
  cardContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.5rem',
  },
  lessonCard: {
    fontFamily: 'var(--font-body)',
    backgroundColor: 'var(--secondary-bg)',
    border: '1px solid var(--border-color)',
    borderRadius: '16px',
    padding: '1.5rem',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    color: 'var(--text-color)',
  },
  cardIconContainer: {
    marginBottom: '0.5rem',
    color: 'var(--accent-color)',
  },
  cardTitle: {
    fontFamily: 'var(--font-body)',
    fontSize: '1.2rem',
    fontWeight: 600,
    margin: '0',
    color: 'var(--text-color)',
    flexGrow: 1,
  },
  cardProgressWrapper: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  cardProgressBarContainer: {
    flexGrow: 1,
    height: '6px',
    backgroundColor: 'var(--border-color)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  cardProgressBar: {
    height: '100%',
    backgroundColor: 'var(--accent-color)',
    borderRadius: '3px',
    transition: 'width 0.5s ease-in-out',
  },
  cardProgressText: {
    fontSize: '0.8rem',
    color: '#777',
    fontWeight: 'bold',
    fontFamily: 'var(--font-body)',
  },
  startButton: { backgroundColor: 'var(--accent-color)', boxShadow: '0 4px 15px rgba(0, 117, 94, 0.3)' },
  stopButton: { backgroundColor: '#C70039', boxShadow: '0 4px 15px rgba(199, 0, 57, 0.4)' },
  connectingButton: { backgroundColor: '#999', cursor: 'not-allowed', boxShadow: 'none' },
  lessonLayout: { display: 'grid', gap: '2rem', minHeight: '50vh' },
  lessonContent: { backgroundColor: 'var(--primary-bg)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', overflowY: 'auto', maxHeight: '60vh' },
  quranText: { fontFamily: 'var(--font-quran)', fontSize: '1.4rem', lineHeight: 2.2, textAlign: 'justify', transition: 'color 0.3s ease' },
  quranTextMemorized: { color: '#888', textDecoration: 'line-through' },
  interactionPanel: { display: 'flex', flexDirection: 'column' },
  conversation: { flexGrow: 1, overflowY: 'auto', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '300px' },
  userBubble: { alignSelf: 'flex-start', backgroundColor: '#e7f3ff', padding: '0.75rem 1rem', borderRadius: '15px 15px 15px 0', maxWidth: '80%' },
  sheikhBubble: { alignSelf: 'flex-end', backgroundColor: '#e8f5e9', padding: '0.75rem 1rem', borderRadius: '15px 15px 0 15px', maxWidth: '80%' },
  controls: { paddingTop: '1rem', textAlign: 'center', marginTop: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  status: { minHeight: '2rem', marginBottom: '1rem', fontStyle: 'italic', color: '#555' },
  micButtonWrapper: { position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  micButton: { width: '70px', height: '70px', borderRadius: '50%', border: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'background-color 0.3s ease, box-shadow 0.3s ease', zIndex: 2 },
  pulsingRing: { position: 'absolute', width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'var(--accent-color)', animation: 'pulse 2s infinite', zIndex: 1 },
  footer: { textAlign: 'center', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.9rem', color: '#888' },
  footerLink: { color: 'var(--accent-color)', textDecoration: 'none' },
  progressContainer: { marginBottom: '1.5rem' },
  progressHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontFamily: 'var(--font-body)', fontWeight: 'bold' },
  progressBarContainer: { height: '8px', width: '100%', backgroundColor: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: 'var(--accent-color)', borderRadius: '4px', transition: 'width 0.5s ease-in-out' },
  lessonList: { listStyle: 'none', padding: 0, margin: 0 },
  lessonItem: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' },
  progressButton: { width: '28px', height: '28px', borderRadius: '50%', border: '2px solid var(--accent-color)', backgroundColor: 'transparent', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-color)', fontSize: '1.2rem', fontWeight: 'bold', transition: 'background-color 0.2s ease, color 0.2s ease' },
  progressButtonChecked: { backgroundColor: 'var(--accent-color)', color: '#fff' },
  sidebarOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 99, opacity: 0, pointerEvents: 'none', transition: 'opacity 0.3s ease-in-out' },
  sidebarOverlayActive: { opacity: 1, pointerEvents: 'auto' },
  sidebar: { position: 'fixed', top: 0, width: '300px', height: '100%', backgroundColor: 'var(--secondary-bg)', boxShadow: '-4px 0 15px rgba(0,0,0,0.1)', zIndex: 100, transition: 'transform 0.3s ease-in-out', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', overflowY: 'auto' },
  sidebarTitle: { fontFamily: 'var(--font-body)', fontSize: '1.8rem', color: 'var(--accent-color)', textAlign: 'center', margin: '0 0 2rem 0', borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem' },
  sidebarList: { listStyle: 'none', padding: 0, margin: 0 },
  sidebarButton: { width: '100%', padding: '1rem', background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-color)', fontSize: '1.1rem', fontFamily: 'var(--font-body)', color: 'var(--text-color)', cursor: 'pointer', transition: 'background-color 0.2s ease' },
  sidebarButtonActive: { backgroundColor: '#e8f5e9', color: 'var(--accent-color)', fontWeight: 'bold' },
  sidebarSeparator: { border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' },
  historyTitle: { fontFamily: 'var(--font-body)', fontSize: '1.2rem', color: '#777', textAlign: 'center', margin: '0 0 1rem 0' },
  historyList: { listStyle: 'none', padding: 0, margin: 0 },
  historyItemDate: { fontSize: '0.8rem', color: '#888', fontStyle: 'italic', fontWeight: 'normal' },
  settingsItem: { padding: '0 1rem', marginBottom: '1rem' },
  sidebarLabel: { display: 'block', marginBottom: '0.5rem', fontSize: '1rem', color: 'var(--text-color)', flexGrow: 1 },
  sidebarSelect: { width: '100%', padding: '0.75rem', fontFamily: 'var(--font-body)', fontSize: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--primary-bg)' },
  toggleContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  toggleSwitch: { position: 'relative', display: 'inline-block', width: '50px', height: '28px', flexShrink: 0 },
  toggleSlider: { position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#ccc', transition: '.3s', borderRadius: '28px' },
  toggleSliderChecked: { backgroundColor: 'var(--accent-color)' },
  langSwitcher: { display: 'flex', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden', margin: '0 1rem' },
  langSwitcherFooter: { display: 'flex', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden', margin: '0 auto 1rem auto', maxWidth: '200px' },
  langButton: { flex: 1, padding: '0.75rem', border: 'none', background: 'transparent', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer' },
  langButtonActive: { flex: 1, padding: '0.75rem', border: 'none', background: 'var(--accent-color)', color: '#fff', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer' },
  confirmationOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 199, animation: 'fadeIn 0.3s ease-out' },
  confirmationModal: { backgroundColor: '#fff', padding: '2rem', borderRadius: '10px', boxShadow: '0 5px 20px rgba(0,0,0,0.15)', width: '90%', maxWidth: '400px', textAlign: 'center', animation: 'slideIn 0.4s ease-out forwards' },
  confirmationTitle: { color: 'var(--accent-color)', margin: '0 0 1rem 0' },
  confirmationMessage: { margin: '0 0 2rem 0', lineHeight: 1.6, color: 'var(--text-color)' },
  confirmationButtons: { display: 'flex', justifyContent: 'center', gap: '1rem' },
  confirmButton: { padding: '0.75rem 1.5rem', border: 'none', borderRadius: '8px', backgroundColor: 'var(--accent-color)', color: '#fff', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer' },
  skipButton: { padding: '0.75rem 1.5rem', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: 'transparent', color: '#555', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer' },
  certificateOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, animation: 'fadeIn 0.3s ease-out' },
  certificate: { backgroundColor: '#fdfdf6', width: '90%', maxWidth: '550px', borderRadius: '10px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', animation: 'slideIn 0.4s ease-out forwards', fontFamily: 'var(--font-quran)', textAlign: 'center', color: '#4a3f35' },
  certificateWrapper: { padding: '1.5rem', backgroundColor: 'inherit' },
  certificateControls: { padding: '0 1.5rem 1.5rem 1.5rem' },
  certificateBorder: { position: 'relative', border: '1px solid #a08858', boxShadow: 'inset 0 0 0 6px #c0a878', padding: '2rem' },
  certificateTitle: { color: 'var(--accent-color)', fontSize: '2.2rem', margin: '0 0 1rem 0' },
  certificateText: { fontSize: '1.1rem', lineHeight: 1.8, margin: '0.5rem 0' },
  certificateName: { fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--accent-color)', margin: '0.5rem 0 1rem 0', borderBottom: '2px solid #e0d8c7', paddingBottom: '0.5rem', minHeight: '2.5rem' },
  certificateLesson: { fontSize: '1.5rem', fontWeight: 'bold', color: '#222', margin: '1rem 0' },
  certificateDate: { fontSize: '1rem', color: '#666' },
  certificateCongrats: { fontSize: '1.2rem', fontStyle: 'italic', marginTop: '1.5rem', marginBottom: '3rem' },
  certificateFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '2rem', position: 'relative', height: '80px' },
  certificateSignature: { textAlign: 'center' },
  signatureName: { fontFamily: 'var(--font-body)', fontWeight: 'bold', fontSize: '1.1rem', margin: 0, padding: '0.25rem 1rem', borderTop: '1px solid #4a3f35' },
  signatureTitle: { fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: '#666', margin: 0 },
  sealContainer: { position: 'absolute', right: 0, bottom: 0 },
  certificateButtonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' },
  certificateShareButton: { padding: '0.75rem 1.5rem', border: 'none', borderRadius: '8px', backgroundColor: 'var(--accent-color)', color: '#fff', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer' },
  certificateDownloadButton: { padding: '0.75rem 1.5rem', border: '1px solid var(--accent-color)', borderRadius: '8px', backgroundColor: 'transparent', color: 'var(--accent-color)', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer', transition: 'background-color 0.2s, color 0.2s' },
  certificateCloseButton: { padding: '0.75rem 1.5rem', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: 'transparent', color: '#555', fontFamily: 'var(--font-body)', fontSize: '1rem', cursor: 'pointer' },
  certificateNameInputContainer: { marginTop: '1.5rem', textAlign: 'center' },
  certificateLabel: { display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#666', fontFamily: 'var(--font-body)' },
  certificateNameInput: { width: '80%', padding: '0.5rem', border: '1px solid #c0a878', borderRadius: '5px', textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: '1rem', backgroundColor: '#fff' },
  sidebarProgressContainer: { height: '4px', width: '100%', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden', marginTop: '0.5rem' },
  sidebarProgressBar: { height: '100%', backgroundColor: 'var(--accent-color)', borderRadius: '2px', transition: 'width 0.5s ease-in-out' },
  adminOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' },
  adminPanel: { backgroundColor: '#fff', width: '90%', maxWidth: '700px', height: '90vh', borderRadius: '10px', display: 'flex', flexDirection: 'column', boxShadow: '0 5px 25px rgba(0,0,0,0.2)' },
  adminTitle: { padding: '1rem 1.5rem', margin: 0, borderBottom: '1px solid #eee', color: 'var(--accent-color)' },
  adminContent: { flex: 1, overflowY: 'auto', padding: '1.5rem' },
  adminFooter: { padding: '1rem 1.5rem', borderTop: '1px solid #eee', textAlign: 'right' },
  adminSaveButton: { backgroundColor: 'var(--accent-color)', color: 'white', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '5px', cursor: 'pointer', marginRight: '0.5rem' },
  adminFormGroup: { marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  adminItem: { border: '1px solid #ddd', borderRadius: '5px', padding: '1rem', marginBottom: '1rem' },
  adminDeleteButton: { backgroundColor: '#C70039', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '5px', cursor: 'pointer', alignSelf: 'flex-start' },
  sliderLabelContainer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' },
  settingsSliderValue: { fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: '#555', backgroundColor: 'var(--primary-bg)', padding: '0.1rem 0.5rem', borderRadius: '5px' },
  settingsSlider: { width: '100%', cursor: 'pointer' },
  audioPlayerContainer: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', backgroundColor: 'rgba(0,0,0,0.04)', padding: '0.5rem', borderRadius: '8px' },
  audioPlayerButton: { background: 'var(--accent-color)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', flexShrink: 0 },
  audioPlayerProgressWrapper: { flexGrow: 1, display: 'flex', alignItems: 'center' },
  audioPlayerSlider: { width: '100%', height: '4px', cursor: 'pointer' },
  audioPlayerTime: { fontSize: '0.8rem', color: '#555', fontFamily: 'monospace', flexShrink: 0, minWidth: '85px', textAlign: 'center' },
  feedbackContainer: { borderTop: '1px solid rgba(0,0,0,0.08)', marginTop: '0.75rem', paddingTop: '0.75rem' },
  feedbackButton: { background: 'transparent', border: '1px solid #ccc', color: '#555', padding: '0.25rem 0.75rem', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer' },
  feedbackSubmittedText: { fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--accent-color)' },
  feedbackForm: { display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start' },
  feedbackFormTitle: { margin: '0 0 0.25rem 0', fontSize: '0.9rem', fontWeight: 'bold' },
  feedbackRatingContainer: { display: 'flex', gap: '0.5rem' },
  feedbackThumbButton: { background: 'transparent', border: '1px solid #ccc', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#555', transition: 'all 0.2s ease' },
  feedbackThumbButtonActive: { background: 'var(--accent-color)', color: '#fff', borderColor: 'var(--accent-color)' },
  feedbackTextarea: { width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #ccc', fontFamily: 'var(--font-body)', fontSize: '0.9rem', resize: 'vertical' },
  feedbackFormActions: { display: 'flex', gap: '0.5rem', alignSelf: 'flex-end' },
  feedbackSubmitButton: { backgroundColor: 'var(--accent-color)', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer' },
  feedbackCancelButton: { background: 'transparent', border: '1px solid #ccc', color: '#555', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer' },
  adminLoginInput: { width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '5px', fontFamily: 'var(--font-body)', fontSize: '1rem', marginTop: '0.5rem', marginBottom: '1rem' },
  adminLoginError: { color: '#C70039', margin: '0 0 1rem 0', fontSize: '0.9rem' },
  searchForm: { display: 'flex', margin: '1rem 0', position: 'relative' },
  searchInput: {
    width: '100%',
    padding: '0.9rem 1.5rem',
    fontSize: '1rem',
    borderRadius: '30px',
    border: '2px solid var(--border-color)',
    backgroundColor: 'var(--primary-bg)',
    fontFamily: 'var(--font-body)',
    transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
  },
  searchButton: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'var(--accent-color)',
    border: 'none',
    borderRadius: '50%',
    color: '#fff',
    width: '42px',
    height: '42px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
  },
  searchResultsModal: {
    backgroundColor: '#fff',
    padding: 0,
    borderRadius: '16px',
    borderTop: '5px solid var(--accent-color)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    width: '90%',
    maxWidth: '650px',
    animation: 'slideIn 0.4s ease-out forwards',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: '85vh',
    overflow: 'hidden',
  },
  searchResultsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.25rem 1.75rem',
    borderBottom: '1px solid #eee',
    flexShrink: 0,
  },
  searchResultsTitleText: {
    margin: 0,
    fontSize: '1.25rem',
  },
  searchModalCloseButton: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem',
    color: '#aaa',
    lineHeight: 0,
    borderRadius: '50%',
    transition: 'background-color 0.2s ease, color 0.2s ease',
  },
  searchResultsContent: {
    flex: 1,
    overflowY: 'auto',
    textAlign: 'justify',
    padding: '1.75rem',
  },
  searchResultText: {
    whiteSpace: 'pre-wrap',
    lineHeight: 1.9,
    color: '#333',
    fontSize: '1.05rem',
    margin: 0,
  },
  searchResultsFooter: {
    padding: '1.25rem 1.75rem',
    borderTop: '1px solid #eee',
    display: 'flex',
    justifyContent: 'flex-end',
    flexShrink: 0,
  },
  loaderContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '150px' },
  loader: {
    border: '5px solid #f3f3f3',
    borderTop: '5px solid var(--accent-color)',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite',
    marginBottom: '1rem',
  },
  searchSuggestionsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '0.75rem',
    marginTop: '1rem',
    padding: '0 1rem',
  },
  searchSuggestionsTitle: {
      width: '100%',
      textAlign: 'center',
      fontSize: '0.9rem',
      color: '#888',
      margin: '0 0 0.5rem 0',
  },
  suggestionButton: {
      background: 'var(--primary-bg)',
      border: '1px solid var(--border-color)',
      borderRadius: '20px',
      padding: '0.5rem 1rem',
      fontSize: '0.85rem',
      fontFamily: 'var(--font-body)',
      color: 'var(--text-color)',
      cursor: 'pointer',
      transition: 'background-color 0.2s ease, border-color 0.2s ease',
  },
};

// Adjust search button position for RTL
styles.searchInput = { ...styles.searchInput, ...(document.documentElement.dir === 'rtl' ? { paddingLeft: '60px' } : { paddingRight: '60px' }) };
styles.searchButton = { ...styles.searchButton, ...(document.documentElement.dir === 'rtl' ? { left: '8px' } : { right: '8px' }) };


const root = createRoot(document.getElementById('root')!);
root.render(<App />);