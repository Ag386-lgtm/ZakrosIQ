import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDwfR7c0zkf9p-TipJp_WsXitlMYp13oPI",
  authDomain: "zakros-iq.firebaseapp.com",
  projectId: "zakros-iq",
  storageBucket: "zakros-iq.firebasestorage.app",
  messagingSenderId: "542801549434",
  appId: "1:542801549434:web:8a4bdf26bc7341928643c3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let isLoginMode = true;
let currentUser = null;
let unsubMessages = null;

// بيانات الخدمات الكاملة
const SERVICES = [
  {
    id: 'web',
    title: '🌐 تصميم المواقع الإلكترونية',
    img: 'file_0000000083048210868890177f5cb49d.png',
    banner: 'file_00000000313c821091ed697c02efda8d.png',
    ad: `🌐 اصنع موقعك الإلكتروني كما تحلم!\n\nهل لديك فكرة لموقع إلكتروني؟ نحن نساعدك على تحويلها إلى موقع احترافي بتصميم مميز ووظائف تناسب احتياجاتك.\n\nأنواع المواقع:\n- مواقع الشركات والمؤسسات.\n- المتاجر الإلكترونية.\n- المواقع التعليمية ومواقع الأساتذة.\n- المواقع الطبية والإخبارية.\n- مواقع الألعاب والترفيه.\n- مواقع المجتمعات والمدونات.\n- المواقع الشخصية ومعارض الأعمال.\n- منصات الويب والأنظمة الإلكترونية.\n\n✨ ماذا يمكننا أن نقدم لك؟\n- تصميم الواجهة والألوان والشعار.\n- تسجيل الحسابات وتسجيل الدخول.\n- لوحة تحكم لإدارة الموقع.\n- قواعد بيانات وحفظ المعلومات.\n- الاختبارات والنتائج والاشتراكات.\n- رفع الصور والملفات والفيديوهات.\n- ربط الموقع بخدمات خارجية.\n- إضافة المهام والخصائص التي تطلبها.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 50$.\n- بالدينار العراقي: من 10,000 إلى 60,000 دينار.\n\nالسعر النهائي يعتمد على نوع الموقع وحجمه والميزات المطلوبة.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'app',
    title: '📱 تصميم تطبيقات الهاتف',
    img: 'file_0000000050648210976c3ccb8e25dcc4.png',
    banner: 'file_00000000cfb88210bf893eefe798a3c3.png',
    ad: `📱 صمّم تطبيقك الخاص مع Zakros IQ!\n\n🚀 أنواع التطبيقات:\n- تطبيقات تعليمية وتطبيقات الأساتذة.\n- تطبيقات المتاجر والتسوق الإلكتروني.\n- تطبيقات الألعاب والترفيه.\n- تطبيقات طبية وصحية.\n- تطبيقات الأخبار والمجتمعات.\n- تطبيقات الخدمات والحجوزات.\n- تطبيقات إدارة الأعمال والمشاريع.\n- تطبيقات المحادثة والتواصل.\n- تطبيقات الاختبارات والمسابقات.\n- تطبيقات شخصية حسب فكرتك.\n\n✨ ماذا نقدم لك؟\n- تصميم واجهات التطبيق بشكل احترافي.\n- إنشاء الصفحات والأقسام الداخلية.\n- تسجيل الحسابات وتسجيل الدخول.\n- ربط التطبيق بقواعد البيانات.\n- إضافة الإشعارات والميزات التفاعلية.\n- إنشاء لوحة تحكم لإدارة التطبيق.\n- دعم مختلف أحجام شاشات الهواتف.\n- تجهيز التطبيق للنشر على Google Play.\n- المساعدة في تجهيز نسخة iOS.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 50$.\n- بالدينار العراقي: من 10,000 إلى 60,000 دينار.\n\n👑 فكرتك تبدأ من هنا!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'games',
    title: '🎮 تصميم وبرمجة الألعاب',
    img: 'file_000000001384821095b8cec6e84da700.png',
    banner: 'file_000000002ae8821096f1b6414fbeb94e.png',
    ad: `🎮 تصميم وبرمجة الألعاب الإلكترونية\n\nنصمم لك ألعاباً احترافية بمختلف الأنواع (موبايل، ويب، ألعاب تعليمية وترفيهية).\n\n💰 الأسعار حسب المشروع.`,
    price: 'حسب المشروع'
  },
  {
    id: 'video',
    title: '🎬 صناعة الفيديوهات والأنيميشن',
    img: 'file_000000009d5c8210888ff2dc95e876ed.png',
    banner: 'file_0000000091fc8210a20fef40aaba2036.png',
    ad: `🎬 اصنع إعلانك الاحترافي مع Zakros IQ!\n\n🎥 أنواع الفيديوهات:\n- إعلانات المنتجات والبضائع.\n- إعلانات الشركات والمشاريع التجارية.\n- فيديوهات ترويج المتاجر الإلكترونية.\n- إعلانات المطاعم والمقاهي.\n- فيديوهات تسويقية للخدمات.\n- فيديوهات الأنيميشن والرسوم المتحركة.\n- فيديوهات الشخصيات الكرتونية.\n- فيديوهات الموشن جرافيك (Motion Graphics).\n- فيديوهات تعليمية وتوضيحية.\n- فيديوهات ترويج التطبيقات والألعاب.\n- فيديوهات إعلانية لمنصات التواصل الاجتماعي.\n- مقدمات احترافية للقنوات والصفحات.\n\n✨ ماذا نقدم لك؟\n- تصميم مشاهد إعلانية جذابة.\n- تحريك الصور والشخصيات.\n- إضافة المؤثرات البصرية والحركية.\n- إضافة النصوص والعناوين الإعلانية.\n- اختيار الموسيقى والمؤثرات الصوتية المناسبة.\n- انتقالات احترافية بين المشاهد.\n- تصميم فيديوهات بأسلوب ثلاثي الأبعاد (3D).\n- إخراج الفيديو بجودة مناسبة للنشر.\n- تجهيز الفيديوهات بمقاسات تناسب المنصات المختلفة.\n\n📱 أين يمكنك استخدام الفيديوهات؟\n- فيسبوك وإنستغرام.\n- تيك توك ويوتيوب.\n- إعلانات المتاجر الإلكترونية.\n- المواقع الإلكترونية.\n- الحملات التسويقية للمشاريع والشركات.\n\n💰 الأسعار:\nيتم تحديد السعر حسب: مدة الفيديو، عدد المشاهد، نوع التصميم، ومستوى التفاصيل.\n\n👑 حوّل فكرتك إلى إعلان يستحق المشاهدة!`,
    price: 'حسب المشروع'
  },
  {
    id: 'ads',
    title: '📢 تصميم الإعلانات التجارية',
    img: 'file_0000000071a882108beb33d2c6b4617d.png',
    banner: 'file_00000000fc288210a407e310c3eaa71a.png',
    ad: `📢 حوّل فكرتك إلى إعلان تجاري احترافي مع Zakros IQ!\n\n🎨 أنواع الإعلانات:\n- إعلانات المنتجات والبضائع.\n- إعلانات الملابس والإكسسوارات.\n- إعلانات العطور ومستحضرات التجميل.\n- إعلانات المطاعم والمقاهي.\n- إعلانات العقارات والمنازل.\n- إعلانات المتاجر الإلكترونية.\n- إعلانات الشركات والمشاريع.\n- إعلانات التطبيقات والخدمات.\n- إعلانات العروض والتخفيضات.\n- إعلانات الحملات التسويقية.\n\n✨ ماذا نقدم لك؟\n- تصميم إعلانات احترافية وجذابة.\n- تنسيق الصور والنصوص الإعلانية.\n- اختيار الألوان والخلفيات المناسبة.\n- إضافة المؤثرات البصرية.\n- إبراز المنتج بطريقة إبداعية.\n- تجهيز الإعلان للنشر على مواقع التواصل الاجتماعي.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 10$.\n- بالدينار العراقي: من 10,000 إلى 15,000 دينار.\n\n👑 اجعل مشروعك يستحق أن يُشاهَد!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'photos',
    title: '📸 تعديل الصور والصور الشخصية',
    img: 'file_00000000d16c82108bea6a2727756119.png',
    banner: 'file_0000000016f4821094b7999371a0cbab.png',
    ad: `📸 حوّل صورك العادية إلى صور شخصية احترافية!\n\n🖼️ أنواع الصور:\n- صور شخصية احترافية (Portrait).\n- صور رسمية للملفات الشخصية.\n- صور بأسلوب رجال الأعمال والبدلات.\n- صور شبابية وعصرية.\n- صور سينمائية فاخرة.\n- صور بخلفيات طبيعية وسياحية.\n- صور بأسلوب جلسات التصوير الاحترافية.\n- صور رمزية واقعية (Avatars).\n\n✨ ماذا نقدم لك؟\n- تعديل الصور وتحسين جودتها.\n- تغيير الخلفيات والأجواء.\n- تحسين الإضاءة والألوان.\n- إنشاء صور شخصية واقعية بالذكاء الاصطناعي.\n- إضافة تأثيرات سينمائية واحترافية.\n- تصميم عدة إطلالات مختلفة.\n\n📷 عدد الصور: من 5 إلى 100 صورة حسب طلبك.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 10$.\n- بالدينار العراقي: من 10,000 إلى 15,000 دينار.\n\n👑 صورتك تستحق إطلالة استثنائية!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'logos',
    title: '🎨 تصميم الشعارات والهويات البصرية',
    img: 'file_0000000047548210841ed25c18c00f4e.png',
    banner: 'file_0000000075a88210b6408c9770415b15.png',
    ad: `👑 صمّم شعارك وهويتك البصرية مع Zakros IQ!\n\n🎨 أنواع التصاميم:\n- شعارات الشركات والمؤسسات.\n- شعارات المتاجر والمشاريع.\n- شعارات المطاعم والمقاهي.\n- شعارات التطبيقات والمواقع.\n- شعارات الألعاب والقنوات.\n- شعارات العلامات التجارية.\n- شعارات شخصية احترافية.\n- تصميم الهويات البصرية المتكاملة.\n- تصميم بطاقات الأعمال.\n- تصميم أغلفة المنتجات.\n- تصميم المطبوعات والمواد الدعائية.\n\n✨ ماذا نقدم لك؟\n- تصميم شعارات احترافية ومميزة.\n- اختيار الألوان والخطوط المناسبة.\n- ابتكار رموز وأشكال خاصة.\n- تصميم نسخ متعددة من الشعار.\n- بناء هوية بصرية متناسقة.\n- تصميم بطاقات الأعمال والمطبوعات.\n- عرض الشعار على نماذج واقعية (Mockups).\n- تطبيق الهوية على المنتجات.\n- تجهيز التصاميم بجودة عالية.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 10$.\n- بالدينار العراقي: من 10,000 إلى 15,000 دينار.\n\n👑 اجعل علامتك التجارية مميزة!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'notes',
    title: '📚 تصميم الملازم والكتب التفاعلية',
    img: 'file_00000000a8f882108af5c1a3a0201a75.png',
    banner: 'file_00000000d2b88210836dfbeb077a51fb.png',
    ad: `📚 صمّم ملازمك وكتبك التعليمية باحترافية!\n\n📖 أنواع التصاميم:\n- تصميم الملازم الدراسية للطلاب.\n- تصميم الكتب التعليمية والأكاديمية.\n- تصميم المحاضرات والمذكرات.\n- تصميم الملخصات الدراسية.\n- تصميم كتب الأطفال.\n- تصميم الكتب التفاعلية.\n- تصميم أدلة وإرشادات.\n- تصميم ملفات PDF التعليمية.\n- تصميم أغلفة الكتب والملازم.\n\n✨ ماذا نقدم لك؟\n- تنسيق النصوص والعناوين.\n- تصميم أغلفة احترافية.\n- إضافة الصور والرسومات.\n- تنظيم المعلومات.\n- تصميم الجداول والمخططات.\n- ترقيم الصفحات وتنظيم الفهرس.\n- تحويل الملفات إلى PDF جاهز للطباعة.\n- إضافة الروابط والعناصر التفاعلية.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 50$.\n- بالدينار العراقي: من 10,000 إلى 60,000 دينار.\n\n👑 حوّل محاضراتك إلى كتب تستحق القراءة!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'stories',
    title: '📖 إنشاء القصص المصورة للأطفال',
    img: 'file_00000000fcd88210a039b018e2042044.png',
    banner: 'file_0000000003ec8210b62b948dd3d471fc.png',
    ad: `📚 حوّل أفكارك إلى قصص مصورة للأطفال!\n\n🎨 أنواع القصص:\n- قصص المغامرات والاستكشاف.\n- قصص الحيوانات والشخصيات الكرتونية.\n- قصص الأميرات والقلاع الخيالية.\n- قصص الأبطال الخارقين.\n- قصص تعليمية وتربوية.\n- قصص الصداقة والتعاون.\n- قصص الخيال والسحر.\n- قصص ما قبل النوم.\n- قصص مصورة بأسلوب المانغا.\n\n✨ ماذا نقدم لك؟\n- ابتكار شخصيات كرتونية.\n- تصميم المشاهد والرسومات.\n- تحويل النصوص إلى صفحات مصورة.\n- إضافة الحوارات والفقاعات الكلامية.\n- تصميم أغلفة احترافية.\n- تنسيق الأحداث وتسلسل المشاهد.\n- إمكانية إدراج شخصيات يختارها العميل.\n- تجهيز القصة بصيغة PDF.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 50$.\n- بالدينار العراقي: من 10,000 إلى 60,000 دينار.\n\n👑 اجعل خيالك قصة يقرأها الجميع!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'bots',
    title: '🤖 إنشاء بوتات تيليجرام',
    img: 'file_00000000b9988210813eff0981d6ebfa.png',
    banner: 'file_00000000482882109fa747e2fff4f058.png',
    ad: `🤖 حوّل أفكارك إلى بوتات تيليجرام ذكية!\n\n🚀 أنواع البوتات:\n- بوتات الألعاب والمسابقات.\n- بوتات التعليم والاختبارات.\n- بوتات المتاجر والبيع.\n- بوتات استقبال الطلبات والحجوزات.\n- بوتات خدمة العملاء والدعم.\n- بوتات إدارة المجموعات والقنوات.\n- بوتات النشر التلقائي.\n- بوتات تحميل وإدارة الملفات.\n- بوتات الاستبيانات والتصويت.\n- بوتات النقاط والمكافآت.\n- بوتات الذكاء الاصطناعي والمحادثة.\n\n✨ ماذا نقدم لك؟\n- تصميم بوت تيليجرام حسب فكرتك.\n- إنشاء قوائم وأزرار تفاعلية.\n- تصميم واجهة استخدام منظمة.\n- إضافة الأوامر والوظائف المطلوبة.\n- أنظمة استقبال وإدارة الطلبات.\n- ربط البوت بقواعد البيانات.\n- أتمتة المهام والعمليات المتكررة.\n- اختبار البوت والتأكد من وظائفه.\n\n💰 الأسعار: تعتمد على نوع البوت وعدد الوظائف.\n\n👑 فكرتك تستحق أن تتحول إلى بوت ذكي!`,
    price: 'حسب المشروع'
  },
  {
    id: 'teacher',
    title: '🎓 مواقع الأساتذة التعليمية',
    img: 'file_00000000f39c821095e20cef151e8c35.png',
    banner: 'file_000000008fac8210941a8224c1b645ac.png',
    ad: `🌐 أنشئ موقعك التعليمي واربطه بقناتك على YouTube!\n\n🎓 أنواع المواقع:\n- مواقع الأساتذة والمدرسين.\n- مواقع المحاضرات والدروس.\n- مواقع الدورات التدريبية.\n- مواقع الشروحات والدروس المصورة.\n- مواقع المناهج والمواد الدراسية.\n- مواقع المراجعات والملخصات.\n- مواقع الاختبارات الإلكترونية.\n- مواقع المكتبات التعليمية.\n\n✨ ماذا نقدم لك؟\n- تصميم موقع تعليمي احترافي باسمك.\n- ربط الموقع بقناتك على YouTube.\n- عرض فيديوهات YouTube داخل الموقع.\n- إنشاء أقسام خاصة بالمواد الدراسية.\n- تنظيم المحاضرات حسب الفصول.\n- إضافة ملفات PDF والملازم.\n- إضافة الاختبارات والأسئلة التفاعلية.\n- تصميم واجهة متوافقة مع الهاتف.\n- إضافة معلومات الأستاذ وطرق التواصل.\n\n💰 الأسعار: تُحدد حسب حجم الموقع والخصائص.\n\n👑 اجعل علمك يصل إلى طلابك من كل مكان!`,
    price: 'حسب المشروع'
  },
  {
    id: 'presentations',
    title: '📊 العروض التقديمية والملفات',
    img: 'file_00000000de748210972b59f2be1410c4.png',
    banner: 'file_000000005ff08210ac0a7c2b04d7511a.png',
    ad: `📊 حوّل أفكارك وملفاتك إلى عروض تقديمية احترافية!\n\n🎨 أنواع التصاميم:\n- العروض التقديمية التعليمية (PowerPoint).\n- عروض التخرج ومناقشة البحوث.\n- العروض الجامعية والمدرسية.\n- عروض الشركات والمشاريع التجارية.\n- عروض التسويق والإعلانات.\n- التقارير والملفات الاحترافية.\n- ملفات Word المنسقة.\n- ملفات PDF الاحترافية.\n- السير الذاتية (CV).\n- ملفات المشاريع والأعمال.\n- البحوث والدراسات الأكاديمية.\n\n✨ ماذا نقدم لك؟\n- تصميم شرائح جذابة واحترافية.\n- تنسيق النصوص والعناوين.\n- إضافة الصور والأيقونات.\n- تصميم الجداول والمخططات.\n- اختيار ألوان وخطوط متناسقة.\n- إضافة المؤثرات والانتقالات.\n- تصميم أغلفة احترافية.\n- تجهيز الملفات للطباعة والعرض.\n- تسليم الملفات بصيغ PowerPoint وWord وPDF.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 50$.\n- بالدينار العراقي: من 10,000 إلى 60,000 دينار.\n\n👑 اجعل عروضك تعكس احترافيتك!`,
    price: 'من 10,000 د.ع'
  }
];

// أقسام المتجر
const STORE_CATEGORIES = [
  { name: 'الملابس والأزياء', icon: '👔' },
  { name: 'الأحذية والحقائب', icon: '👟' },
  { name: 'الأجهزة والإلكترونيات', icon: '📱' },
  { name: 'الإكسسوارات', icon: '💍' },
  { name: 'المنزل والمنزليات', icon: '🏠' },
  { name: 'الأجهزة المنزلية', icon: '⚡' },
  { name: 'الجمال والعناية', icon: '💄' },
  { name: 'الكتب والقرطاسية', icon: '📚' },
  { name: 'الألعاب', icon: '🎮' },
  { name: 'الأطفال والأمهات', icon: '🧸' },
  { name: 'السيارات والمركبات', icon: '🚗' },
  { name: 'الرياضة واللياقة', icon: '🏋️' },
  { name: 'المنتجات الرقمية', icon: '💻' },
  { name: 'العروض والتخفيضات', icon: '🎁' }
];

// 1. شاشة التحميل (معزولة)
document.addEventListener('DOMContentLoaded', () => {
  let progress = 0;
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const loader = document.getElementById('loader');

  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
          loader.style.display = 'none';
          initApp();
          renderContent(); // رسم الخدمات والمتجر
        }, 500);
      }, 400);
    }
    progressFill.style.width = progress + '%';
    progressText.textContent = Math.floor(progress) + '%';
  }, 100);
});

// 2. رسم الخدمات والأقسام
function renderContent() {
  // رسم الخدمات
  const servicesGrid = document.getElementById('servicesGrid');
  if(servicesGrid) {
    servicesGrid.innerHTML = SERVICES.map(s => `
      <div class="service-card" onclick="openService('${s.id}')">
        <img src="${s.img}" alt="${s.title}" onerror="this.src='https://via.placeholder.com/300x180/16082F/FFC52E?text=Service'">
        <h3>${s.title}</h3>
      </div>
    `).join('');
  }

  // رسم أقسام المتجر
  const storeCategories = document.getElementById('storeCategories');
  if(storeCategories) {
    storeCategories.innerHTML = STORE_CATEGORIES.map(c => `
      <div class="glass-card" style="padding:15px;">
        <div class="card-icon" style="font-size:2rem;">${c.icon}</div>
        <h2 style="font-size:1rem; margin-top:5px;">${c.name}</h2>
      </div>
    `).join('');
  }
}

// 3. فتح تفاصيل الخدمة
window.openService = (id) => {
  const s = SERVICES.find(x => x.id === id);
  if (!s) return;
  const content = document.getElementById('serviceDetailContent');
  content.innerHTML = `
    <img src="${s.banner}" style="width:100%; border-radius:20px; margin-bottom:20px;" onerror="this.style.display='none'">
    <div class="glass-card" style="padding:30px; text-align:right;">
      <h1 style="color:#FFC52E; margin-bottom:20px;">${s.title}</h1>
      <div style="white-space:pre-wrap; line-height:1.9; color:#F5F2FF; font-size:15px;">${s.ad}</div>
      <p style="margin-top:25px;font-size:1.4rem;color:#FFC52E;font-weight:700; text-align:center;">💰 ${s.price}</p>
      <button class="btn-primary big" style="margin-top:20px" onclick="goTo('support')">📩 اطلب هذه الخدمة الآن</button>
    </div>
  `;
  goTo('service-detail');
};

// 4. دوال Firebase
window.openAuth = () => {
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
};

window.toggleAuthMode = () => {
  isLoginMode = !isLoginMode;
  document.getElementById('authTitle').textContent = isLoginMode ? 'تسجيل الدخول' : 'إنشاء حساب';
  document.getElementById('authBtn').textContent = isLoginMode ? 'دخول' : 'إنشاء';
  document.getElementById('fullName').style.display = isLoginMode ? 'none' : 'block';
  document.getElementById('authModeText').textContent = isLoginMode ? 'ليس لديك حساب؟ إنشاء حساب جديد' : 'لديك حساب بالفعل؟ تسجيل الدخول';
};

window.handleAuth = async () => {
  const email = document.getElementById('googleAcc').value.trim();
  const password = document.getElementById('password').value.trim();
  const fullName = document.getElementById('fullName').value.trim();
  const errorEl = document.getElementById('authError');
  const btn = document.getElementById('authBtn');

  errorEl.textContent = '';
  if(!email || !password) { errorEl.textContent = "يرجى ملء الحقول"; return; }

  btn.textContent = 'جاري المعالجة...';
  btn.disabled = true;

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      if (fullName.split(' ').length < 2) throw new Error("أدخل الاسم الثلاثي كاملاً");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", cred.user.uid), {
        fullName: fullName,
        email: email,
        createdAt: new Date().toISOString()
      });
    }
  } catch (error) {
    errorEl.textContent = error.message.replace('Firebase: ', '');
    btn.textContent = isLoginMode ? 'دخول' : 'إنشاء';
    btn.disabled = false;
  }
};

window.logout = async () => {
  if(confirm('تسجيل الخروج؟')) {
    await signOut(auth);
    window.location.reload();
  }
};

function initApp() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      document.getElementById('welcomeScreen').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          document.getElementById('pName').textContent = docSnap.data().fullName;
          document.getElementById('pEmail').textContent = docSnap.data().email;
        }
      } catch(e) {}
      
      loadMessages(user.uid);
    } else {
      currentUser = null;
      document.getElementById('app').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('welcomeScreen').classList.remove('hidden');
    }
  });
}

// 5. الرسائل
function loadMessages(uid) {
  const chatBox = document.getElementById('chatMessages');
  if(!chatBox) return;
  const q = query(collection(db, "messages"), where("uid", "==", uid));
  if (unsubMessages) unsubMessages();

  unsubMessages = onSnapshot(q, (snapshot) => {
    chatBox.innerHTML = '';
    if (snapshot.empty) {
      chatBox.innerHTML = '<div class="msg admin">مرحباً! كيف يمكننا مساعدتك اليوم؟</div>';
    } else {
      let msgs = [];
      snapshot.forEach(d => msgs.push(d.data()));
      msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      msgs.forEach(m => {
        const div = document.createElement('div');
        div.className = `msg ${m.from === 'user' ? 'user' : 'admin'}`;
        div.textContent = m.text;
        chatBox.appendChild(div);
      });
    }
    chatBox.scrollTop = chatBox.scrollHeight;
  });
}

window.sendMessage = async () => {
  const input = document.getElementById('chatInput');
  if(!input) return;
  const text = input.value.trim();
  if (!text || !currentUser) return;
  input.value = '';
  await addDoc(collection(db, "messages"), {
    uid: currentUser.uid,
    email: currentUser.email,
    text: text,
    from: "user",
    createdAt: new Date().toISOString()
  });
};

// 6. التنقل
window.goTo = (page) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
window.toggleSidebar = () => document.getElementById('sidebar').classList.toggle('open');
window.toggleTheme = () => {
  document.body.classList.toggle('light');
  document.getElementById('themeBtn').textContent = document.body.classList.contains('light') ? '☀️' : '🌙';
};
