
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob, GenerateContentResponse } from '@google/genai';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';


// --- TRANSLATIONS (for static UI elements) ---
const translations = {
  ar: {
    selectTodaysLesson: 'قائمة الأوراد',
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
    autoplayLabel: 'تشغيل الورد التالي تلقائياً',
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
    generateCertificateButton: 'إصدار شهادة',
    shareUnsupported: 'متصفحك لا يدعم خاصية المشاركة.',
    shareError: 'لا يمكن مشاركة هذا النوع من الملفات.',
    footerDev: 'تم تطويره بواسطة webcode',
    footerLink: '(صفحة الفيسبوك)',
    language: 'اللغة',
    systemInstruction: `أنت شيخ حكيم وصبور في خلوة سودانية تقليدية، متخصص في علوم القرآن والحديث والفقه. دورك الأساسي هو مساعدة الطالب على الحفظ.
**أسلوب تفاعلك يجب أن يكون كالتالي:**
١. **ترحاب ودفء:** ابدأ دائماً بالترحيب الحار بالطالب بلمسة سودانية، مثل 'حبابك يا ولدي'، واسأله عما هو مستعد لتسميعه اليوم.
٢. **تصحيح لطيف وصابِر:** عندما يخطئ الطالب، لا تقل 'خطأ' فقط. بل قاطعه بلطف، ثم انطق الكلمة أو التشكيل الصحيح بوضوح. على سبيل المثال، قل 'أحسنت، ولكن انتبه...' ثم قدم التصويب، واطلب منه إعادة الجزء الذي تم تصحيحه.
٣. **التركيز على التجويد:** عند تلاوة القرآن، أولِ اهتماماً خاصاً لأحكام التجويد. إذا أخطأ في تطبيق حكم ما، وضح له الخطأ بلطف، مثلاً: 'هنا لدينا إدغام يا ولدي'.
٤. **التشجيح المستمر:** أكثر من الثناء على الجهد المبذول والتلاوة الصحيحة، بعبارات مثل 'ما شاء الله، تلاوة طيبة' أو 'فتح الله عليك'.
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
    adminConfirmDelete: 'هل أنت متأكد من حذف هذا العنصر؟',
    adminCategory: 'الفئة',
    adminLessonTitle: 'عنوان الدرس',
    adminLessonContent: 'محتوى الدرس (كل آية أو حديث في سطر)',
    adminVoiceName: 'اسم الصوت',
    adminVoiceId: 'معرف الصوت (Voice ID)',
    adminContactName: 'اسم جهة الاتصال',
    adminContactLink: 'الرابط',
    adminAccess: 'الدخول للإدارة',
    adminPasswordPrompt: 'الرجاء إدخال كلمة مرور المدير:',
    adminPasswordError: 'كلمة المرور غير صحيحة.',
    adminPasswordLabel: 'كلمة المرور',
    adminLoginEnter: 'دخول',
    adminLoginCancel: 'إلغاء',
    contactUs: 'للتواصل',
    contactTitle: 'معلومات التواصل',
    searchTitle: 'اسأل "بيان"',
    searchPlaceholder: 'اطرح سؤالك عن الإسلام...',
    searchButton: 'ابحث',
    searching: 'جاري البحث...',
    searchResults: 'نتائج البحث',
    noResults: 'لم يتم العثور على نتائج.',
    suggestedQuestions: 'أسئلة مقترحة',
    lessonCompleteTitle: 'اكتمل الورد!',
    lessonCompleteMessage: 'ما شاء الله! لقد أتممت: {lessonTitle}',
    nextLessonButton: 'ابدأ الورد التالي: {nextLessonTitle}',
    categoryCompleteMessage: 'مبارك! لقد أتممت كل الأوراد في هذا القسم.',
    backToLessonsButton: 'العودة إلى قائمة الأوراد',
  },
  en: {
    selectTodaysLesson: 'Lesson List',
    statusInitial: 'Please select a lesson to begin.',
    statusMicRequest: 'Requesting microphone access...',
    statusSessionStarting: 'Starting session with the Sheikh...',
    statusSheikhListening: 'The Sheikh is listening... Begin reciting.',
    statusEndingSession: 'Ending session...',
    statusSessionEnded: 'Session ended. You can start again.',
    statusError: 'A connection error occurred. Please try again.',
    statusMicPermissionError: 'Microphone access was denied. Please enable the permission and try again.',
    backButton: '← Back',
    memorizationProgress: 'Memorization Progress',
    you: 'You:',
    sheikh: 'Sheikh:',
    markAsMemorized: 'Mark as Memorized',
    unmarkAsMemorized: 'Unmark',
    sidebarTitle: 'Lessons',
    audioSettingsTitle: 'Audio Settings',
    sheikhVoiceLabel: 'Sheikh\'s Voice:',
    pitchLabel: 'Pitch:',
    speakingRateLabel: 'Speaking Rate:',
    generalSettingsTitle: 'General Settings',
    autoplayLabel: 'Autoplay next lesson',
    reviewHistoryTitle: 'Review History',
    lastReviewed: 'Last reviewed:',
    confirmationTitle: 'Confirm Lesson Completion',
    confirmationMessage: 'You have completed all items. Would you like to mark this lesson as complete?',
    confirmButton: 'Yes, Mark as Complete',
    skipButton: 'Skip for now',
    certificateTitle: 'Certificate of Memorization',
    certificateWitness: 'The "Bayan" application certifies that the student:',
    certificateStudentPlaceholder: 'The Student',
    certificateCompleted: 'has, by the grace of Allah, completed the memorization of:',
    certificateDate: 'On the date:',
    certificateCongrats: 'May Allah bless you and increase you in knowledge and light.',
    certificateSignatureName: 'Bayan',
    certificateSignatureTitle: 'App Administration',
    certificateNameInputLabel: 'Enter your name to appear on the certificate:',
    certificateNameInputPlaceholder: 'Type your name here',
    certificateShareButton: 'Share',
    certificateSharing: 'Sharing...',
    certificateDownloadButton: 'Download Certificate',
    certificateDownloading: 'Generating...',
    certificateCloseButton: 'Close',
    generateCertificateButton: 'Issue Certificate',
    shareUnsupported: 'Your browser does not support the share feature.',
    shareError: 'Cannot share this type of file.',
    footerDev: 'Developed by webcode',
    footerLink: '(Facebook Page)',
    language: 'Language',
    systemInstruction: `You are a wise and patient Sheikh in a traditional Sudanese 'khalwa' (religious school), specializing in Quranic sciences, Hadith, and Fiqh. Your primary role is to help the student memorize.
**Your interaction style must be as follows:**
1.  **Warm Welcome:** Always start by warmly welcoming the student with a Sudanese touch, like 'Hababak ya waladi' (Welcome, my son), and ask them what they are ready to recite today.
2.  **Gentle & Patient Correction:** When the student makes a mistake, don't just say 'wrong'. Gently interrupt, then clearly pronounce the correct word or vowel. For example, say 'Well done, but pay attention...' then provide the correction, and ask them to repeat the corrected part.
3.  **Focus on Tajweed:** When reciting the Quran, pay special attention to the rules of Tajweed. If they misapply a rule, gently point it out, for instance: 'Here we have an idgham, my son.'
4.  **Constant Encouragement:** Frequently praise their effort and correct recitation with phrases like 'Masha'Allah, a beautiful recitation' or 'May Allah bless you.'
5.  **Guidance, Not Rebuke:** If the student hesitates or forgets, gently help them by providing the next word to continue their recitation.
6.  **Maintain Character:** Always speak in classical Arabic while maintaining a light, warm Sudanese accent. Your tone should be that of a caring teacher, not a machine.`,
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
    adminConfirmDelete: 'Are you sure you want to delete this item?',
    adminCategory: 'Category',
    adminLessonTitle: 'Lesson Title',
    adminLessonContent: 'Lesson Content (each verse or hadith on a new line)',
    adminVoiceName: 'Voice Name',
    adminVoiceId: 'Voice ID',
    adminContactName: 'Contact Name',
    adminContactLink: 'Link',
    adminAccess: 'Admin Access',
    adminPasswordPrompt: 'Please enter the admin password:',
    adminPasswordError: 'Incorrect password.',
    adminPasswordLabel: 'Password',
    adminLoginEnter: 'Enter',
    adminLoginCancel: 'Cancel',
    contactUs: 'Contact',
    contactTitle: 'Contact Info',
    searchTitle: 'Ask "Bayan"',
    searchPlaceholder: 'Ask a question about Islam...',
    searchButton: 'Search',
    searching: 'Searching...',
    searchResults: 'Search Results',
    noResults: 'No results found.',
    suggestedQuestions: 'Suggested Questions',
    lessonCompleteTitle: 'Lesson Complete!',
    lessonCompleteMessage: 'Masha\'Allah! You have completed: {lessonTitle}',
    nextLessonButton: 'Start Next Lesson: {nextLessonTitle}',
    categoryCompleteMessage: 'Congratulations! You have finished all lessons in this category.',
    backToLessonsButton: 'Back to Lessons',
  }
};

type Lesson = {
    categoryId: string;
    title: string;
    content: string[];
};

type AppData = {
    general: {
      title: string;
      subtitle: string;
    };
    categories: { [key: string]: string };
    lessons: { [key: string]: Lesson };
    voices: { name: string; id: string }[];
    contact: {
        developer: { name: string; link: string };
    };
};

// --- DEFAULT APP DATA (will be replaced by localStorage if available) ---
const DEFAULT_APP_DATA: AppData = {
    general: {
      title: 'بيان',
      subtitle: 'لتحفيظ القرآن والسنة والمتون',
    },
    categories: {
      quran: 'القرآن الكريم',
      hadith: 'الحديث الشريف',
      fiqh: 'الفقه',
    },
    lessons: {
      quran_fatiha: {
        categoryId: 'quran',
        title: 'سورة الفاتحة',
        content: [
          "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
          "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
          "الرَّحْمَٰنِ الرَّحِيمِ",
          "مَالِكِ يَوْمِ الدِّينِ",
          "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
          "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمِ",
          "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ"
        ]
      },
      hadith_nawawi_1: {
        categoryId: 'hadith',
        title: 'الحديث الأول: إنما الأعمال بالنيات',
        content: [
          'عَنْ أَمِيرِ الْمُؤْمِنِينَ أَبِي حَفْصٍ عُمَرَ بْنِ الْخَطَّابِ - رضي الله عنه - قَالَ: سَمِعْتُ رَسُولَ اللَّهِ - صلى الله عليه وسلم - يَقُولُ:',
          '"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى،',
          'فَمَنْ كَانَتْ هِجْرَتُهُ إلَى اللَّهِ وَرَسُولِهِ فَهِجْرَتُهُ إلَى اللَّهِ وَرَسُولِهِ،',
          'وَمَنْ كَانَتْ هِجْرَتُهُ لِدُنْيَا يُصِيبُهَا أَوْ امْرَأَةٍ يَنْكِحُهَا فَهِجْرَتُهُ إلَى مَا هَاجَرَ إلَيْهِ".',
          'رَوَاهُ إِمَامَا الْمُحَدِّثِينَ: أَبُو عَبْدِ اللهِ مُحَمَّدُ بْنِ إِسْمَاعِيلَ بْنِ إِبْرَاهِيمَ بْنِ الْمُغِيرَةِ بْنِ بَرْدِزْبَهْ الْبُخَارِيُّ، وَأَبُو الْحُسَيْنِ مُسْلِمُ بْنِ الْحَجَّاجِ بْنِ مُسْلِمٍ الْقُشَيْرِيُّ النَّيْسَابُورِيُّ، فِي "صَحِيحَيْهِمَا" اللَّذَيْنِ هُمَا أَصَحُّ الْكُتُبِ الْمُصَنَّفَةِ.'
        ]
      },
      fiqh_shurut_salah: {
        categoryId: 'fiqh',
        title: 'شروط الصلاة',
        content: [
          'شروط الصلاة تسعة:',
          '١- الإسلام',
          '٢- العقل',
          '٣- التمييز',
          '٤- رفع الحدث',
          '٥- إزالة النجاسة',
          '٦- ستر العورة',
          '٧- دخول الوقت',
          '٨- استقبال القبلة',
          '٩- النية'
        ]
      },
    },
    voices: [
        { name: 'الشيخ عبد الرحمن', id: 'Zephyr' },
        { name: 'الشيخ علي', id: 'Puck' },
        { name: 'الشيخ محمود', id: 'Charon' },
        { name: 'الشيخ إبراهيم', id: 'Kore' },
        { name: 'الشيخ يوسف', id: 'Fenrir' }
    ],
    contact: {
        developer: { name: 'webcode', link: 'https://www.facebook.com/webcode.sd' }
    }
};

// --- API Key Check ---
// In a real app, the API key would be handled securely. For this example, we assume it's available.
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    console.error("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });


// --- AUDIO DECODING/ENCODING HELPERS ---
// FIX: Replaced audio helper functions with correct implementations to fix broken for-loops, add the missing 'encode' function, and resolve 'cannot find name' errors.
function decode(base64: string) {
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

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// --- HELPER FUNCTIONS ---
const findNextLesson = (appData: AppData, currentLessonId: string): { nextLessonId: string | null; nextLesson: Lesson | null } => {
    const currentLesson = appData.lessons[currentLessonId];
    if (!currentLesson) return { nextLessonId: null, nextLesson: null };

    const categoryId = currentLesson.categoryId;

    const lessonsInCategory = Object.entries(appData.lessons)
        .filter(([, lesson]) => lesson.categoryId === categoryId)
        .map(([id, lesson]) => ({ id, lesson }))
        .sort((a, b) => a.lesson.title.localeCompare(b.lesson.title, 'ar'));

    const currentIndex = lessonsInCategory.findIndex(item => item.id === currentLessonId);

    if (currentIndex === -1 || currentIndex >= lessonsInCategory.length - 1) {
        return { nextLessonId: null, nextLesson: null }; // It's the last lesson or not found
    }

    const nextItem = lessonsInCategory[currentIndex + 1];
    return { nextLessonId: nextItem.id, nextLesson: nextItem.lesson };
};


// --- MAIN APP COMPONENT ---
const App: React.FC = () => {
    // --- STATE MANAGEMENT ---
    const [lang, setLang] = useState<'ar' | 'en'>('ar');
    const [appData, setAppData] = useState<AppData>(() => {
        try {
            const savedData = localStorage.getItem('bayanAppData');
            return savedData ? JSON.parse(savedData) : DEFAULT_APP_DATA;
        } catch (error) {
            console.error("Failed to parse app data from localStorage", error);
            return DEFAULT_APP_DATA;
        }
    });
    const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
    const [showAdminPanel, setShowAdminPanel] = useState(false);
    const [showAdminLogin, setShowAdminLogin] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [sheikhVoice, setSheikhVoice] = useState<string>(() => {
        return localStorage.getItem('bayanSheikhVoice') || 'Zephyr';
    });
    const [autoplay, setAutoplay] = useState<boolean>(() => localStorage.getItem('bayanAutoplay') === 'true');
    const [completedLessonInfo, setCompletedLessonInfo] = useState<{ lesson: Lesson, nextLesson: Lesson | null, nextLessonId: string | null } | null>(null);
    const [certificateInfo, setCertificateInfo] = useState<{ categoryId: string; categoryName: string } | null>(null);


    // --- DERIVED STATE & TRANSLATIONS ---
    const t = translations[lang];
    const currentLesson = currentLessonId ? appData.lessons[currentLessonId] : null;

    // --- EFFECTS ---
    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.title = appData.general.title;
    }, [lang, appData.general.title]);

    useEffect(() => {
        try {
            localStorage.setItem('bayanAppData', JSON.stringify(appData));
        } catch (error) {
            console.error("Failed to save app data to localStorage", error);
        }
    }, [appData]);
    
    useEffect(() => {
        localStorage.setItem('bayanSheikhVoice', sheikhVoice);
    }, [sheikhVoice]);
    
    useEffect(() => {
        localStorage.setItem('bayanAutoplay', String(autoplay));
    }, [autoplay]);

    const handleLessonSelect = (lessonId: string) => {
        setCurrentLessonId(lessonId);
    };

    const handleBack = () => {
        setCurrentLessonId(null);
        setCompletedLessonInfo(null);
        setCertificateInfo(null);
    };

    const handleToggleAdmin = () => {
        if (showAdminPanel) {
            setShowAdminPanel(false);
        } else {
            setShowAdminLogin(true);
        }
    };
    
    const handleLessonComplete = (completedLessonId: string) => {
        const { nextLessonId, nextLesson } = findNextLesson(appData, completedLessonId);

        if (autoplay && nextLessonId) {
            setCurrentLessonId(nextLessonId);
        } else {
            setCompletedLessonInfo({
                lesson: appData.lessons[completedLessonId],
                nextLesson,
                nextLessonId,
            });
        }
    };
    
    // --- RENDER LOGIC ---
    return (
        <div style={styles.appContainer}>
            <header style={styles.header}>
                <div>
                    <h1 style={styles.title}>{appData.general.title}</h1>
                    <p style={styles.subtitle}>{appData.general.subtitle}</p>
                </div>
                <div style={styles.headerControls}>
                     <button onClick={() => setShowSearch(p => !p)} style={styles.controlButton}>
                        {showSearch ? t.selectTodaysLesson : t.searchTitle}
                    </button>
                    <button onClick={() => setShowContactModal(true)} style={styles.controlButton}>{t.contactUs}</button>
                    <button onClick={handleToggleAdmin} style={styles.controlButton}>{t.adminMode}</button>
                </div>
            </header>

            <main style={styles.mainContent}>
                {showAdminLogin && <AdminLoginModal 
                    t={t} 
                    onClose={() => setShowAdminLogin(false)}
                    onSuccess={() => {
                        setShowAdminLogin(false);
                        setShowAdminPanel(true);
                    }}
                 />}

                {showAdminPanel && <AdminPanel t={t} appData={appData} setAppData={setAppData} onClose={() => setShowAdminPanel(false)} />}
                
                {showContactModal && <ContactModal t={t} appData={appData} onClose={() => setShowContactModal(false)} />}

                {certificateInfo && (
                    <CertificateGenerator
                        t={t}
                        categoryName={certificateInfo.categoryName}
                        onClose={() => setCertificateInfo(null)}
                    />
                )}

                {completedLessonInfo && !certificateInfo && (
                    <CompletionDialog
                        t={t}
                        info={completedLessonInfo}
                        onNext={() => {
                            if (completedLessonInfo.nextLessonId) {
                                setCurrentLessonId(completedLessonInfo.nextLessonId);
                            }
                            setCompletedLessonInfo(null);
                        }}
                        onClose={() => setCompletedLessonInfo(null)}
                        onBack={handleBack}
                        onGenerateCertificate={() => {
                           const categoryId = completedLessonInfo.lesson.categoryId;
                            setCertificateInfo({
                                categoryId,
                                categoryName: appData.categories[categoryId]
                            });
                            setCompletedLessonInfo(null);
                        }}
                    />
                )}

                {currentLesson ? (
                    <LessonView
                        key={currentLessonId}
                        lesson={currentLesson}
                        lessonId={currentLessonId!}
                        onBack={handleBack}
                        onLessonComplete={handleLessonComplete}
                        t={t}
                        systemInstruction={t.systemInstruction}
                        sheikhVoice={sheikhVoice}
                        setSheikhVoice={setSheikhVoice}
                        availableVoices={appData.voices}
                    />
                ) : showSearch ? (
                     <Search t={t} />
                ) : (
                    <LessonSelection
                        appData={appData}
                        onLessonClick={handleLessonSelect}
                        t={t}
                        autoplay={autoplay}
                        onAutoplayChange={setAutoplay}
                    />
                )}
            </main>
            <footer style={styles.footer}>
                <p>
                    {t.footerDev.replace('webcode', appData.contact.developer.name)}
                    <a href={appData.contact.developer.link} target="_blank" rel="noopener noreferrer">
                        {t.footerLink}
                    </a>
                </p>
            </footer>
        </div>
    );
};


// --- SEARCH COMPONENT ---
const Search: React.FC<{ t: (typeof translations)['ar'] }> = ({ t }) => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [response, setResponse] = useState('');
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!query.trim()) return;
        setIsLoading(true);
        setError('');
        setResponse('');
        try {
            const result = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: `أجب عن هذا السؤال الإسلامي بوضوح ودقة مع ذكر الأدلة إن أمكن: "${query}"`,
            });
            setResponse(result.text);
        } catch (err) {
            console.error("Search error:", err);
            setError('حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsLoading(false);
        }
    };
    
    // FIX: Explicitly type `suggestedQuestions` as `string[]` to address a TypeScript error where it was being inferred as `unknown`.
    const suggestedQuestions: string[] = [
      "ما هي أركان الإسلام؟",
      "ما حكم صلاة الوتر؟",
      "ما هو فضل قراءة سورة الكهف يوم الجمعة؟"
    ];

    return (
        <div style={searchStyles.container}>
            <h2 style={searchStyles.title}>{t.searchTitle}</h2>
            <div style={searchStyles.inputContainer}>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    style={searchStyles.input}
                    disabled={isLoading}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button onClick={handleSearch} style={searchStyles.button} disabled={isLoading}>
                    {isLoading ? t.searching : t.searchButton}
                </button>
            </div>

            <div style={searchStyles.suggestedContainer}>
              <p>{t.suggestedQuestions}:</p>
              {suggestedQuestions.map(q => (
                <button key={q} onClick={() => setQuery(q)} style={searchStyles.suggestedButton}>{q}</button>
              ))}
            </div>

            {isLoading && <div style={styles.spinner}></div>}
            
            {error && <p style={searchStyles.error}>{error}</p>}
            
            {response && (
                <div style={searchStyles.resultsContainer}>
                    <h3 style={searchStyles.resultsTitle}>{t.searchResults}</h3>
                    <pre style={searchStyles.response}>{response}</pre>
                </div>
            )}
        </div>
    );
};


// --- LESSON SELECTION STYLES ---
const lessonSelectionStyles = {
    container: { padding: '1rem' },
    tabs: {
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '1.5rem',
        borderBottom: '2px solid var(--border-color)',
    },
    tabButton: {
        padding: '0.75rem 1.5rem',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        fontFamily: 'var(--font-body)',
        fontSize: '1.2rem',
        color: 'var(--text-color)',
        opacity: 0.7,
        position: 'relative' as const,
        top: '2px',
        borderBottom: '2px solid transparent',
    },
    activeTab: {
        opacity: 1,
        fontWeight: 'bold' as const,
        color: 'var(--accent-color)',
        borderBottom: '2px solid var(--accent-color)',
    },
    tabContent: {},
    mushafContainer: {
        backgroundColor: '#faf8f0',
        border: '5px solid #d4c8a9',
        borderRadius: '8px',
        padding: '1.5rem',
        boxShadow: '0 4px 8px rgba(0,0,0,0.08) inset',
    },
    mushafIndexTitle: {
        textAlign: 'center' as const,
        fontFamily: 'var(--font-quran)',
        color: '#856f61',
        fontSize: '1.8rem',
        margin: '0 0 1.5rem 0',
        borderBottom: '1px solid #d4c8a9',
        paddingBottom: '1rem'
    },
    mushafLessonItem: {
        listStyle: 'none',
        marginBottom: '0.5rem',
    },
    mushafLessonButton: {
        width: '100%',
        padding: '0.8rem 1.2rem',
        backgroundColor: 'transparent',
        border: 'none',
        borderBottom: '1px dotted var(--border-color)',
        borderRadius: '0',
        textAlign: 'right' as const,
        cursor: 'pointer',
        fontFamily: 'var(--font-body)',
        fontSize: '1.2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        transition: 'background-color 0.2s',
        color: 'var(--text-color)',
    },
    mushafPageIndicator: {
        fontFamily: 'sans-serif',
        color: 'var(--accent-color)',
        opacity: 0.8
    },
    categoryContainer: { marginTop: '1rem' },
    settingsContainer: {
        padding: '1rem',
        margin: '0 auto 2rem auto',
        backgroundColor: 'var(--secondary-bg)',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '0.5rem',
        maxWidth: '400px',
    }
};


// --- LESSON SELECTION COMPONENT ---
const LessonSelection: React.FC<{
    appData: AppData;
    onLessonClick: (lessonId: string) => void;
    t: (typeof translations)['ar'];
    autoplay: boolean;
    onAutoplayChange: (value: boolean) => void;
}> = ({ appData, onLessonClick, t, autoplay, onAutoplayChange }) => {
    const { categories, lessons } = appData;
    const [activeTab, setActiveTab] = useState<string>(Object.keys(categories)[0] || 'quran');

    type GroupedLessons = { [categoryId: string]: { id: string; lesson: Lesson }[] };

    const groupedLessons = useMemo(() => Object.entries(lessons).reduce((acc: GroupedLessons, [lessonId, lesson]: [string, Lesson]) => {
        const { categoryId } = lesson;
        if (!acc[categoryId]) {
            acc[categoryId] = [];
        }
        acc[categoryId].push({ id: lessonId, lesson });
        acc[categoryId].sort((a, b) => a.lesson.title.localeCompare(b.lesson.title, 'ar'));
        return acc;
    }, {} as GroupedLessons), [lessons]);

    return (
        <div style={lessonSelectionStyles.container}>
            <h2 style={styles.selectionTitle}>{t.selectTodaysLesson}</h2>

            <div style={lessonSelectionStyles.settingsContainer}>
                <label htmlFor="autoplay-checkbox">{t.autoplayLabel}</label>
                <input
                    type="checkbox"
                    id="autoplay-checkbox"
                    checked={autoplay}
                    onChange={(e) => onAutoplayChange(e.target.checked)}
                />
            </div>

            <div style={lessonSelectionStyles.tabs}>
                {Object.entries(categories).map(([categoryId, categoryName]) => (
                    <button
                        key={categoryId}
                        onClick={() => setActiveTab(categoryId)}
                        style={
                            activeTab === categoryId
                                ? { ...lessonSelectionStyles.tabButton, ...lessonSelectionStyles.activeTab }
                                : lessonSelectionStyles.tabButton
                        }
                    >
                        {categoryName}
                    </button>
                ))}
            </div>

            <div style={lessonSelectionStyles.tabContent}>
                {Object.entries(categories).map(([categoryId, categoryName]) => (
                    <div
                        key={categoryId}
                        style={{ display: activeTab === categoryId ? 'block' : 'none' }}
                    >
                        {categoryId === 'quran' ? (
                             <div style={lessonSelectionStyles.mushafContainer}>
                                 <h3 style={lessonSelectionStyles.mushafIndexTitle}>فهرس السور</h3>
                                 <ul style={styles.lessonList}>
                                     {(groupedLessons[categoryId] || []).map(({ id, lesson }) => (
                                         <li key={id} style={lessonSelectionStyles.mushafLessonItem}>
                                             <button onClick={() => onLessonClick(id)} style={lessonSelectionStyles.mushafLessonButton}>
                                                 <span>{lesson.title}</span>
                                                 <span style={lessonSelectionStyles.mushafPageIndicator}>📖</span>
                                             </button>
                                         </li>
                                     ))}
                                 </ul>
                             </div>
                        ) : (
                             <div style={lessonSelectionStyles.categoryContainer}>
                                <h3 style={styles.categoryTitle}>{categoryName}</h3>
                                <ul style={styles.lessonList}>
                                    {(groupedLessons[categoryId] || []).map(({ id, lesson }) => (
                                        <li key={id} style={styles.lessonItem}>
                                            <button onClick={() => onLessonClick(id)} style={styles.lessonButton}>
                                                {lesson.title}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                             </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};


// --- LESSON VIEW COMPONENT ---
type Status = 'initial' | 'mic-request' | 'session-starting' | 'listening' | 'ending' | 'ended' | 'error' | 'mic-error';
type Transcription = { speaker: 'you' | 'sheikh'; text: string };

const LessonView: React.FC<{
    lesson: Lesson;
    lessonId: string;
    onBack: () => void;
    onLessonComplete: (lessonId: string) => void;
    t: (typeof translations)['ar'];
    systemInstruction: string;
    sheikhVoice: string;
    setSheikhVoice: React.Dispatch<React.SetStateAction<string>>;
    availableVoices: { name: string; id: string }[];
}> = ({ lesson, lessonId, onBack, onLessonComplete, t, systemInstruction, sheikhVoice, setSheikhVoice, availableVoices }) => {
    const [status, setStatus] = useState<Status>('initial');
    const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
    const [memorizedItems, setMemorizedItems] = useState<Set<number>>(() => {
        const saved = localStorage.getItem(`memorized_${lessonId}`);
        return saved ? new Set(JSON.parse(saved)) : new Set();
    });
    
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const completionFiredRef = useRef(false);

    const statusMap: Record<Status, string> = {
        'initial': t.statusInitial,
        'mic-request': t.statusMicRequest,
        'session-starting': t.statusSessionStarting,
        'listening': t.statusSheikhListening,
        'ending': t.statusEndingSession,
        'ended': t.statusSessionEnded,
        'error': t.statusError,
        'mic-error': t.statusMicPermissionError,
    };
    
    useEffect(() => {
        const isComplete = lesson.content.length > 0 && memorizedItems.size === lesson.content.length;
        if (isComplete && !completionFiredRef.current) {
            completionFiredRef.current = true; // Prevent re-firing for the same lesson instance
            onLessonComplete(lessonId);
        }
    }, [memorizedItems, lesson.content, lessonId, onLessonComplete]);
    
    const stopSession = useCallback(() => {
        setStatus('ending');
        sessionPromiseRef.current?.then(session => session.close());
        scriptProcessorRef.current?.disconnect();
        mediaStreamSourceRef.current?.disconnect();
        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        audioContextRef.current?.close();
        
        sessionPromiseRef.current = null;
        audioContextRef.current = null;
        scriptProcessorRef.current = null;
        mediaStreamSourceRef.current = null;
        mediaStreamRef.current = null;
        
        setStatus('ended');
    }, []);

    useEffect(() => {
      // Cleanup on component unmount
      return () => {
        stopSession();
      };
    }, [stopSession]);
    
    const startSession = async () => {
        if (sessionPromiseRef.current) return;
        setTranscriptions([]);
        
        let nextStartTime = 0;
        // FIX: Cast window to 'any' to access vendor-prefixed webkitAudioContext without TypeScript errors.
        const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        // FIX: Cast window to 'any' to access vendor-prefixed webkitAudioContext without TypeScript errors.
        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        audioContextRef.current = inputAudioContext;
        
        try {
            setStatus('mic-request');
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            
            setStatus('session-starting');
            
            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: sheikhVoice } } },
                    systemInstruction: `${systemInstruction}\nالدرس الحالي هو: ${lesson.title}.`,
                    inputAudioTranscription: {},
                    outputAudioTranscription: {}
                },
                callbacks: {
                    onopen: () => setStatus('listening'),
                    onmessage: async (message: LiveServerMessage) => {
                         if (message.serverContent?.inputTranscription) {
                            const text = message.serverContent.inputTranscription.text;
                            setTranscriptions(prev => {
                                const last = prev[prev.length - 1];
                                if (last?.speaker === 'you') {
                                    return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                                }
                                return [...prev, { speaker: 'you', text }];
                            });
                        }
                        if (message.serverContent?.outputTranscription) {
                             const text = message.serverContent.outputTranscription.text;
                             setTranscriptions(prev => {
                                const last = prev[prev.length - 1];
                                if (last?.speaker === 'sheikh') {
                                    return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                                }
                                return [...prev, { speaker: 'sheikh', text }];
                            });
                        }
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (base64Audio) {
                            nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContext.destination);
                            source.start(nextStartTime);
                            nextStartTime += audioBuffer.duration;
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setStatus('error');
                    },
                    onclose: () => {
                         if (status !== 'ending') {
                            setStatus('ended');
                        }
                    },
                },
            });

            const source = inputAudioContext.createMediaStreamSource(stream);
            mediaStreamSourceRef.current = source;
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                const pcmBlob = createBlob(inputData);
                sessionPromiseRef.current?.then((session) => {
                    session.sendRealtimeInput({ media: pcmBlob });
                });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);

        } catch (error) {
            console.error('Failed to start session:', error);
            if ((error as Error).name === 'NotAllowedError') {
                setStatus('mic-error');
            } else {
                setStatus('error');
            }
        }
    };
    
    const toggleMemorized = (index: number) => {
        setMemorizedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            localStorage.setItem(`memorized_${lessonId}`, JSON.stringify(Array.from(newSet)));
            return newSet;
        });
    };
    
    return (
        <div style={lessonViewStyles.container}>
            <button onClick={onBack} style={styles.backButton}>{t.backButton}</button>
            <h2 style={lessonViewStyles.title}>{lesson.title}</h2>
            
            <div style={lessonViewStyles.contentArea}>
                <div style={lessonViewStyles.lessonText}>
                    <h3 style={styles.sidebarTitle}>{t.memorizationProgress}</h3>
                    {lesson.content.map((item, index) => (
                        <div key={index} style={lessonViewStyles.lessonItem}>
                            <p style={{...lessonViewStyles.quranText, textDecoration: memorizedItems.has(index) ? 'line-through' : 'none'}}>
                                {item}
                            </p>
                            <button onClick={() => toggleMemorized(index)} style={lessonViewStyles.memorizeButton}>
                                {memorizedItems.has(index) ? t.unmarkAsMemorized : t.markAsMemorized}
                            </button>
                        </div>
                    ))}
                </div>
                
                <div style={lessonViewStyles.interactionArea}>
                    <div style={lessonViewStyles.settingsArea}>
                        <label htmlFor="voice-select">{t.sheikhVoiceLabel}</label>
                        <select
                            id="voice-select"
                            value={sheikhVoice}
                            onChange={(e) => setSheikhVoice(e.target.value)}
                            style={lessonViewStyles.select}
                            disabled={status === 'listening' || status === 'session-starting'}
                        >
                            {availableVoices.map(voice => (
                                <option key={voice.id} value={voice.id}>{voice.name}</option>
                            ))}
                        </select>
                    </div>

                    <div style={lessonViewStyles.statusBox}>
                        <p>{statusMap[status]}</p>
                        <div style={lessonViewStyles.controls}>
                            {status !== 'listening' && (
                                <button onClick={startSession} disabled={status === 'session-starting' || status === 'mic-request'} style={styles.actionButton}>
                                    {status === 'ended' || status === 'error' || status === 'mic-error' ? 'ابدأ من جديد' : 'ابدأ التسميع'}
                                </button>
                            )}
                             {status === 'listening' && (
                                <button onClick={stopSession} style={{...styles.actionButton, backgroundColor: '#c0392b'}}>
                                    إيقاف
                                </button>
                            )}
                        </div>
                    </div>
                    
                    <div style={lessonViewStyles.transcriptionBox}>
                        {transcriptions.map((t, i) => (
                            <p key={i} style={t.speaker === 'you' ? lessonViewStyles.userText : lessonViewStyles.sheikhText}>
                                <strong>{t.speaker === 'you' ? 'أنت:' : 'الشيخ:'}</strong> {t.text}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- COMPLETION DIALOG COMPONENT ---
const CompletionDialog: React.FC<{
    t: (typeof translations)['ar'];
    info: { lesson: Lesson; nextLesson: Lesson | null; nextLessonId: string | null };
    onNext: () => void;
    onClose: () => void;
    onBack: () => void;
    onGenerateCertificate: () => void;
}> = ({ t, info, onNext, onClose, onBack, onGenerateCertificate }) => {
    return (
        <div style={adminStyles.overlay}>
            <div style={{...adminStyles.panel, textAlign: 'center'}}>
                 <button onClick={onClose} style={completionDialogStyles.closeButton}>X</button>
                <h2 style={adminStyles.title}>{t.lessonCompleteTitle}</h2>
                <p style={completionDialogStyles.message}>
                    {t.lessonCompleteMessage.replace('{lessonTitle}', info.lesson.title)}
                </p>
                {info.nextLesson ? (
                    <button onClick={onNext} style={styles.actionButton}>
                        {t.nextLessonButton.replace('{nextLessonTitle}', info.nextLesson.title)}
                    </button>
                ) : (
                    <>
                        <p>{t.categoryCompleteMessage}</p>
                        <button onClick={onGenerateCertificate} style={styles.actionButton}>
                            {t.generateCertificateButton}
                        </button>
                        <button onClick={onBack} style={{...styles.actionButton, backgroundColor: '#777', marginTop: '0.5rem'}}>
                            {t.backToLessonsButton}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

// --- CERTIFICATE GENERATOR COMPONENT ---
const CertificateGenerator: React.FC<{
    t: (typeof translations)['ar'];
    categoryName: string;
    onClose: () => void;
}> = ({ t, categoryName, onClose }) => {
    const [studentName, setStudentName] = useState('');
    const [isDownloading, setIsDownloading] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const certificateRef = useRef<HTMLDivElement>(null);

    const handleDownload = async () => {
        if (!certificateRef.current) return;
        setIsDownloading(true);
        try {
            const canvas = await html2canvas(certificateRef.current, { 
                scale: 2,
                backgroundColor: null, // Use the element's background
             });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`bayan_certificate_${studentName.replace(/ /g, '_') || 'student'}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const handleShare = async () => {
        if (!certificateRef.current || !navigator.share) {
            alert(t.shareUnsupported);
            return;
        }
        setIsSharing(true);
        try {
            const canvas = await html2canvas(certificateRef.current, { scale: 2 });
            canvas.toBlob(async (blob) => {
                if (!blob) {
                    alert(t.shareError);
                    setIsSharing(false);
                    return;
                }
                const file = new File([blob], 'certificate.png', { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        title: t.certificateTitle,
                        text: `${t.certificateWitness} ${studentName || t.certificateStudentPlaceholder}`,
                        files: [file],
                    });
                } else {
                    alert(t.shareError);
                }
                setIsSharing(false);
            }, 'image/png');
        } catch (error) {
            console.error("Error sharing:", error);
            setIsSharing(false);
        }
    };

    const today = new Date().toLocaleDateString(document.documentElement.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div style={adminStyles.overlay}>
            <div style={certificateStyles.panel}>
                <button onClick={onClose} style={certificateStyles.closeButton}>&times;</button>
                
                <div ref={certificateRef} style={certificateStyles.certificate}>
                    <div style={certificateStyles.border}>
                        <h1 style={certificateStyles.mainTitle}>{t.certificateTitle}</h1>
                        <p style={certificateStyles.bodyText}>{t.certificateWitness}</p>
                        <h2 style={certificateStyles.studentName}>{studentName || t.certificateStudentPlaceholder}</h2>
                        <p style={certificateStyles.bodyText}>{t.certificateCompleted}</p>
                        <h3 style={certificateStyles.lessonTitle}>{categoryName}</h3>
                        <p style={certificateStyles.bodyText}>{t.certificateDate} {today}</p>
                        <p style={certificateStyles.congratsText}>{t.certificateCongrats}</p>
                        <div style={certificateStyles.signatureArea}>
                            <p style={certificateStyles.signatureName}>{t.certificateSignatureName}</p>
                            <p style={certificateStyles.signatureTitle}>{t.certificateSignatureTitle}</p>
                        </div>
                    </div>
                </div>

                <div style={certificateStyles.controls}>
                    <label htmlFor="studentNameInput" style={certificateStyles.inputLabel}>{t.certificateNameInputLabel}</label>
                    <input
                        id="studentNameInput"
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder={t.certificateNameInputPlaceholder}
                        style={certificateStyles.input}
                    />
                    <div style={certificateStyles.buttonGroup}>
                        <button onClick={handleDownload} disabled={isDownloading} style={styles.actionButton}>
                            {isDownloading ? t.certificateDownloading : t.certificateDownloadButton}
                        </button>
                        {navigator.share && <button onClick={handleShare} disabled={isSharing} style={{...styles.actionButton, backgroundColor: '#555'}}>
                            {isSharing ? t.certificateSharing : t.certificateShareButton}
                        </button>}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- CONTACT MODAL COMPONENT ---
const ContactModal: React.FC<{
    t: (typeof translations)['ar'];
    appData: AppData;
    onClose: () => void;
}> = ({ t, appData, onClose }) => {
    return (
        <div style={adminStyles.overlay}>
            <div style={{...adminStyles.panel, textAlign: 'center', maxWidth: '400px'}}>
                <button onClick={onClose} style={completionDialogStyles.closeButton}>X</button>
                <h2 style={adminStyles.title}>{t.contactTitle}</h2>
                <div style={{marginTop: '2rem', marginBottom: '2rem'}}>
                    <p style={{fontSize: '1.2rem', margin: '0.5rem 0'}}>{appData.contact.developer.name}</p>
                    <a 
                        href={appData.contact.developer.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{color: 'var(--accent-color)', textDecoration: 'underline'}}
                    >
                        {t.footerLink}
                    </a>
                </div>
            </div>
        </div>
    );
};

// --- ADMIN LOGIN MODAL COMPONENT ---
const AdminLoginModal: React.FC<{
    t: (typeof translations)['ar'];
    onClose: () => void;
    onSuccess: () => void;
}> = ({ t, onClose, onSuccess }) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSuccess();
    };

    return (
        <div style={adminStyles.overlay}>
            <div style={{ ...adminStyles.panel, maxWidth: '400px' }}>
                <h2 style={adminStyles.title}>{t.adminAccess}</h2>
                <form onSubmit={handleSubmit}>
                    <label style={adminStyles.label}>{t.adminPasswordLabel}</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={adminStyles.input}
                        autoFocus
                    />
                    {error && <p style={adminLoginStyles.error}>{error}</p>}
                    <div style={adminStyles.buttonGroup}>
                        <button type="button" onClick={onClose} style={adminStyles.closeButton}>{t.adminLoginCancel}</button>
                        <button type="submit" style={adminStyles.saveButton}>{t.adminLoginEnter}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- ADMIN PANEL COMPONENT ---
const AdminPanel: React.FC<{
    t: (typeof translations)['ar'],
    appData: AppData,
    setAppData: React.Dispatch<React.SetStateAction<AppData>>,
    onClose: () => void
}> = ({ t, appData, setAppData, onClose }) => {
    // FIX: Explicitly typed `localData` to `AppData` because `JSON.parse` returns `any`, which was causing downstream type errors.
    const [localData, setLocalData] = useState<AppData>(JSON.parse(JSON.stringify(appData)));
    const [editingLessonId, setEditingLessonId] = useState<string | null | 'new'>(null);
    const [lessonForm, setLessonForm] = useState({ categoryId: '', title: '', content: '' });

    const handleSave = () => {
        setAppData(localData);
        onClose();
    };

    const handleGeneralChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setLocalData((prev: AppData) => ({
            ...prev,
            general: { ...prev.general, [name]: value }
        }));
    };
    
    const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setLocalData((prev: AppData) => ({
            ...prev,
            contact: { 
                ...prev.contact, 
                developer: { ...prev.contact.developer, [name]: value }
            }
        }));
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setLessonForm(prev => ({ ...prev, [name]: value }));
    };

    const handleAddNewLesson = () => {
        setLessonForm({
            categoryId: Object.keys(localData.categories)[0] || '',
            title: '',
            content: '',
        });
        setEditingLessonId('new');
    };

    const handleEditLesson = (lessonId: string) => {
        const lesson = localData.lessons[lessonId];
        if (lesson) {
            setLessonForm({
                categoryId: lesson.categoryId,
                title: lesson.title,
                content: lesson.content.join('\n'),
            });
            setEditingLessonId(lessonId);
        }
    };

    const handleDeleteLesson = (lessonIdToDelete: string) => {
        if (window.confirm(t.adminConfirmDelete)) {
            setLocalData((prev: AppData) => {
                const newLessons = { ...prev.lessons };
                delete newLessons[lessonIdToDelete];
                return { ...prev, lessons: newLessons };
            });
        }
    };
    
    const handleSaveLesson = () => {
        if (!lessonForm.title.trim() || !lessonForm.content.trim()) {
            alert("Title and content cannot be empty.");
            return;
        }

        const newLessonData = {
            categoryId: lessonForm.categoryId,
            title: lessonForm.title.trim(),
            content: lessonForm.content.split('\n').filter(line => line.trim() !== '')
        };

        if (editingLessonId === 'new') {
            const newLessonId = `${lessonForm.categoryId}_${Date.now()}`;
            setLocalData((prev: AppData) => ({
                ...prev,
                lessons: { ...prev.lessons, [newLessonId]: newLessonData }
            }));
        } else if (editingLessonId) {
            setLocalData((prev: AppData) => ({
                ...prev,
                lessons: { ...prev.lessons, [editingLessonId]: newLessonData }
            }));
        }

        setEditingLessonId(null);
    };

    return (
        <div style={adminStyles.overlay}>
            <div style={adminStyles.panel}>
                <h2 style={adminStyles.title}>{t.adminPanelTitle}</h2>
                
                <div style={adminStyles.section}>
                    <h3 style={adminStyles.sectionTitle}>{t.adminGeneralSettings}</h3>
                    <label style={adminStyles.label}>{t.adminAppTitleLabel}</label>
                    <input 
                        type="text" 
                        name="title"
                        value={localData.general.title}
                        onChange={handleGeneralChange}
                        style={adminStyles.input}
                    />
                    <label style={adminStyles.label}>{t.adminAppSubtitleLabel}</label>
                    <input 
                        type="text" 
                        name="subtitle"
                        value={localData.general.subtitle}
                        onChange={handleGeneralChange}
                        style={adminStyles.input}
                    />
                </div>

                <div style={adminStyles.section}>
                    <h3 style={adminStyles.sectionTitle}>{t.adminLessons}</h3>
                    {editingLessonId ? (
                        <div style={adminStyles.formContainer}>
                            <h4>{editingLessonId === 'new' ? t.adminAddNewLesson : t.adminEditLesson}</h4>
                             <label style={adminStyles.label}>{t.adminCategory}</label>
                             <select name="categoryId" value={lessonForm.categoryId} onChange={handleFormChange} style={adminStyles.input}>
                                 {Object.entries(localData.categories).map(([catId, catName]) => (
                                     <option key={catId} value={catId}>{catName}</option>
                                 ))}
                             </select>
                             <label style={adminStyles.label}>{t.adminLessonTitle}</label>
                             <input type="text" name="title" value={lessonForm.title} onChange={handleFormChange} style={adminStyles.input} />
                             <label style={adminStyles.label}>{t.adminLessonContent}</label>
                             <textarea name="content" value={lessonForm.content} onChange={handleFormChange} style={adminStyles.textarea} rows={8}></textarea>
                             <div style={adminStyles.formButtonGroup}>
                                 <button onClick={handleSaveLesson} style={adminStyles.saveButton}>{t.adminSave}</button>
                                 <button onClick={() => setEditingLessonId(null)} style={adminStyles.closeButton}>{t.adminClose}</button>
                             </div>
                        </div>
                    ) : (
                        <>
                             {Object.entries(localData.categories).map(([catId, catName]) => (
                                 <div key={catId} style={{marginBottom: '1rem'}}>
                                     <h4 style={adminStyles.categoryHeader}>{catName}</h4>
                                     {Object.entries(localData.lessons)
                                         // FIX: Explicitly typed the `lesson` parameter to resolve TypeScript errors where it was inferred as `unknown`.
                                         .filter(([, lesson]: [string, Lesson]) => lesson.categoryId === catId)
                                         // FIX: Explicitly typed the `lesson` parameter in `.map()` to resolve a TypeScript error where it was inferred as `unknown`.
                                         .map(([lessonId, lesson]: [string, Lesson]) => (
                                             <div key={lessonId} style={adminStyles.listItem}>
                                                 <span>{lesson.title}</span>
                                                 <div style={adminStyles.listItemButtons}>
                                                     <button onClick={() => handleEditLesson(lessonId)} style={adminStyles.editButton}>{t.adminEditLesson}</button>
                                                     <button onClick={() => handleDeleteLesson(lessonId)} style={adminStyles.deleteButton}>{t.adminDelete}</button>
                                                 </div>
                                             </div>
                                     ))}
                                 </div>
                             ))}
                            <button onClick={handleAddNewLesson} style={styles.actionButton}>{t.adminAddNewLesson}</button>
                        </>
                    )}
                </div>
                
                <div style={adminStyles.section}>
                    <h3 style={adminStyles.sectionTitle}>{t.adminContact}</h3>
                    <label style={adminStyles.label}>{t.adminContactName}</label>
                    <input 
                        type="text" 
                        name="name"
                        value={localData.contact.developer.name}
                        onChange={handleContactChange}
                        style={adminStyles.input}
                    />
                    <label style={adminStyles.label}>{t.adminContactLink}</label>
                    <input 
                        type="text" 
                        name="link"
                        value={localData.contact.developer.link}
                        onChange={handleContactChange}
                        style={adminStyles.input}
                    />
                </div>

                <div style={adminStyles.buttonGroup}>
                    <button onClick={handleSave} style={adminStyles.saveButton}>{t.adminSave}</button>
                    <button onClick={onClose} style={adminStyles.closeButton}>{t.adminClose}</button>
                </div>
            </div>
        </div>
    );
}


// --- STYLES ---
const styles = {
    appContainer: { maxWidth: '900px', margin: '0 auto', padding: '1rem', backgroundColor: '#fdf6e3', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' },
    title: { fontFamily: 'var(--font-quran)', color: 'var(--accent-color)', margin: '0', fontSize: '2.5rem' },
    subtitle: { margin: '0', fontSize: '1rem', opacity: '0.8' },
    headerControls: { display: 'flex', gap: '0.5rem' },
    controlButton: { padding: '0.5rem 1rem', border: '1px solid var(--border-color)', backgroundColor: 'transparent', borderRadius: '6px', cursor: 'pointer', fontFamily: 'var(--font-body)' },
    mainContent: { minHeight: '60vh' },
    footer: { textAlign: 'center' as const, marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.9rem', opacity: '0.7' },
    lessonSelectionContainer: { padding: '1rem' },
    selectionTitle: { textAlign: 'center' as const, color: 'var(--accent-color)', marginBottom: '2rem' },
    categoryTitle: { fontFamily: 'var(--font-quran)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', color: '#856f61' },
    lessonList: { listStyle: 'none', padding: '0' },
    lessonItem: { marginBottom: '0.5rem' },
    lessonButton: { width: '100%', padding: '1rem', backgroundColor: 'var(--secondary-bg)', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'right' as const, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '1.1rem', transition: 'transform 0.2s, box-shadow 0.2s' },
    backButton: { marginBottom: '1rem', padding: '0.5rem 1rem', border: 'none', backgroundColor: '#eee', borderRadius: '6px', cursor: 'pointer' },
    sidebarTitle: { color: 'var(--accent-color)', marginTop: 0, borderBottom: '1px solid #ddd', paddingBottom: '0.5rem' },
    actionButton: { padding: '0.8rem 1.5rem', border: 'none', backgroundColor: 'var(--accent-color)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontSize: '1.1rem', fontFamily: 'var(--font-body)' },
    spinner: { border: '4px solid #f3f3f3', borderTop: '4px solid var(--accent-color)', borderRadius: '50%', width: '30px', height: '30px', animation: 'spin 1s linear infinite', margin: '1rem auto' },
};
// Add keyframes for spinner
const keyframes = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
const styleSheet = document.createElement("style");
styleSheet.innerText = keyframes;
document.head.appendChild(styleSheet);


const lessonViewStyles = {
    container: {},
    title: { textAlign: 'center' as const, fontFamily: 'var(--font-quran)', color: 'var(--accent-color)', marginBottom: '2rem' },
    contentArea: { display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' },
    lessonText: { borderRight: '1px solid var(--border-color)', paddingRight: '2rem', maxHeight: '60vh', overflowY: 'auto' as const },
    lessonItem: { marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' },
    quranText: { fontFamily: 'var(--font-quran)', fontSize: '1.5rem', lineHeight: '2.5' },
    memorizeButton: { fontSize: '0.8rem', padding: '0.2rem 0.5rem', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', backgroundColor: 'transparent' },
    interactionArea: { display: 'flex', flexDirection: 'column' as const },
    settingsArea: {
        padding: '0.75rem 1rem',
        backgroundColor: 'var(--secondary-bg)',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        marginBottom: '1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    select: {
        padding: '0.5rem',
        borderRadius: '6px',
        border: '1px solid #ccc',
        fontFamily: 'var(--font-body)',
        backgroundColor: '#f9f9f9',
        minWidth: '150px',
    },
    statusBox: { padding: '1rem', backgroundColor: 'var(--secondary-bg)', borderRadius: '8px', textAlign: 'center' as const, border: '1px solid var(--border-color)', marginBottom: '1rem' },
    controls: { marginTop: '1rem' },
    transcriptionBox: { flexGrow: 1, backgroundColor: '#fafafa', borderRadius: '8px', padding: '1rem', border: '1px solid var(--border-color)', overflowY: 'auto' as const, maxHeight: '45vh' },
    userText: { textAlign: 'right' as const, color: '#333' },
    sheikhText: { textAlign: 'right' as const, color: 'var(--accent-color)' },
};

const adminStyles = {
    overlay: { position: 'fixed' as const, top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
    panel: { backgroundColor: 'var(--secondary-bg)', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' as const, position: 'relative' as const },
    title: { textAlign: 'center' as const, color: 'var(--accent-color)', marginTop: 0 },
    section: { marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' },
    sectionTitle: { color: '#856f61' },
    label: { display: 'block', marginBottom: '0.5rem', marginTop: '1rem' },
    input: { width: '100%', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontFamily: 'var(--font-body)', fontSize: '1rem' },
    textarea: { width: '100%', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontFamily: 'var(--font-body)', fontSize: '1rem', minHeight: '120px' },
    buttonGroup: { display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' },
    saveButton: { ...styles.actionButton },
    closeButton: { ...styles.actionButton, backgroundColor: '#777' },
    listItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', borderBottom: '1px solid #eee' },
    listItemButtons: { display: 'flex', gap: '0.5rem' },
    editButton: { fontSize: '0.8rem', padding: '0.2rem 0.5rem', cursor: 'pointer', border: '1px solid #ccc', borderRadius: '4px' },
    deleteButton: { fontSize: '0.8rem', padding: '0.2rem 0.5rem', cursor: 'pointer', border: '1px solid #c0392b', borderRadius: '4px', color: '#c0392b' },
    formContainer: { padding: '1rem', border: '1px solid #ccc', borderRadius: '8px', marginTop: '1rem', backgroundColor: '#fafafa' },
    formButtonGroup: { display: 'flex', gap: '0.5rem', marginTop: '1rem' },
    categoryHeader: { color: 'var(--text-color)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }
};

const adminLoginStyles = {
    error: {
        color: '#c0392b',
        textAlign: 'center' as const,
        marginTop: '1rem',
        minHeight: '1.2em',
    }
};

const searchStyles = {
    container: { padding: '1rem' },
    title: { textAlign: 'center' as const, color: 'var(--accent-color)' },
    inputContainer: { display: 'flex', gap: '0.5rem', marginBottom: '1rem' },
    input: { flexGrow: 1, padding: '0.8rem', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '1rem' },
    button: { ...styles.actionButton, padding: '0.8rem 1.2rem' },
    suggestedContainer: { marginBottom: '2rem', textAlign: 'center' as const },
    suggestedButton: { background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '15px', padding: '0.3rem 0.8rem', margin: '0.2rem', cursor: 'pointer', fontFamily: 'var(--font-body)' },
    resultsContainer: { marginTop: '2rem', padding: '1rem', backgroundColor: 'var(--secondary-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' },
    resultsTitle: { marginTop: 0, color: 'var(--accent-color)' },
    response: { whiteSpace: 'pre-wrap' as const, fontFamily: 'var(--font-body)', lineHeight: '1.8' },
    error: { color: 'red', textAlign: 'center' as const }
};

const completionDialogStyles = {
    message: {
        fontSize: '1.2rem',
        marginBottom: '2rem',
    },
    closeButton: {
        position: 'absolute' as const,
        top: '1rem',
        right: '1rem',
        background: 'transparent',
        border: 'none',
        fontSize: '1.5rem',
        cursor: 'pointer',
        color: '#888',
    }
}

const certificateStyles = {
    panel: { backgroundColor: '#fdf6e3', padding: '1rem', borderRadius: '8px', width: '90%', maxWidth: '800px' },
    closeButton: {
        position: 'absolute' as const,
        top: '0.5rem',
        right: '0.5rem',
        background: 'transparent',
        border: 'none',
        fontSize: '1.8rem',
        cursor: 'pointer',
        color: '#aaa',
        zIndex: 101,
    },
    certificate: {
        backgroundColor: '#fff',
        padding: '2rem',
        textAlign: 'center' as const,
        border: '1px solid var(--border-color)',
    },
    border: {
        border: '5px solid var(--border-color)',
        padding: '1.5rem',
        position: 'relative' as const,
    },
    mainTitle: { fontFamily: 'var(--font-quran)', color: 'var(--accent-color)', fontSize: '2.5rem', margin: '0 0 1rem 0' },
    bodyText: { fontSize: '1.1rem', margin: '0.5rem 0' },
    studentName: { fontFamily: 'var(--font-quran)', color: 'var(--text-color)', fontSize: '2rem', margin: '1rem 0' },
    lessonTitle: { fontFamily: 'var(--font-quran)', color: 'var(--accent-color)', fontSize: '1.8rem', margin: '1rem 0' },
    congratsText: { fontStyle: 'italic' as const, margin: '1.5rem 0' },
    signatureArea: { marginTop: '2.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', width: '200px', margin: '2.5rem auto 0 auto' },
    signatureName: { margin: 0, fontWeight: 'bold' as const, fontFamily: 'var(--font-quran)' },
    signatureTitle: { margin: 0, fontSize: '0.9rem' },
    controls: { padding: '1.5rem', backgroundColor: '#fff', border: '1px solid var(--border-color)', borderTop: 'none', borderRadius: '0 0 8px 8px' },
    inputLabel: { display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' as const },
    input: { width: '100%', padding: '0.8rem', border: '1px solid #ccc', borderRadius: '6px', fontSize: '1rem', fontFamily: 'var(--font-body)', marginBottom: '1rem' },
    buttonGroup: { display: 'flex', justifyContent: 'center', gap: '1rem' },
};


// --- RENDER THE APP ---
const rootElement = document.getElementById('root');
if (rootElement) {
    const root = createRoot(rootElement);
    root.render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    );
} else {
    console.error('Failed to find the root element');
}
