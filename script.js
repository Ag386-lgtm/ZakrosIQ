import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

// إعدادات Firebase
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
const storage = getStorage(app);

let isLoginMode = true;
let currentUser = null;
let unsubMessages = null;
let fileToUpload = null;

// البيانات الكاملة للخدمات (كما طلبت بالتفصيل)
const SERVICES = [
  {
    id: 'web', title: '🌐 تصميم المواقع الإلكترونية',
    img: 'file_0000000083048210868890177f5cb49d.png', banner: 'file_00000000313c821091ed697c02efda8d.png',
    ad: `🌐 اصنع موقعك الإلكتروني كما تحلم!\n\nأنواع المواقع:\n- مواقع الشركات والمؤسسات.\n- المتاجر الإلكترونية.\n- المواقع التعليمية ومواقع الأساتذة.\n- المواقع الطبية والإخبارية.\n- مواقع الألعاب والترفيه.\n- مواقع المجتمعات والمدونات.\n- المواقع الشخصية ومعارض الأعمال.\n- منصات الويب والأنظمة الإلكترونية.\n\n✨ ماذا نقدم:\n- تصميم الواجهة والألوان والشعار.\n- تسجيل الحسابات وتسجيل الدخول.\n- لوحة تحكم لإدارة الموقع.\n- قواعد بيانات وحفظ المعلومات.\n- الاختبارات والنتائج والاشتراكات.\n- رفع الصور والملفات والفيديوهات.\n- ربط الموقع بخدمات خارجية.\n\n💰 الأسعار:\n- بالدولار: من 5$ إلى 50$.\n- بالدينار العراقي: من 10,000 إلى 60,000 دينار.\n\nالسعر النهائي يعتمد على نوع الموقع وحجمه والميزات المطلوبة.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'app', title: '📱 تصميم تطبيقات الهاتف',
    img: 'file_0000000050648210976c3ccb8e25dcc4.png', banner: 'file_00000000cfb88210bf893eefe798a3c3.png',
    ad: `📱 صمّم تطبيقك الخاص مع Zakros IQ!\n\n🚀 أنواع التطبيقات:\n- تعليمية وتطبيقات الأساتذة.\n- المتاجر والتسوق الإلكتروني.\n- الألعاب والترفيه.\n- طبية وصحية.\n- الأخبار والمجتمعات.\n- الخدمات والحجوزات.\n- إدارة الأعمال والمشاريع.\n- المحادثة والتواصل.\n- الاختبارات والمسابقات.\n- تطبيقات شخصية.\n\n✨ ماذا نقدم:\n- تصميم واجهات احترافية.\n- إنشاء الصفحات والأقسام.\n- تسجيل الحسابات والدخول.\n- ربط بقواعد البيانات.\n- إشعارات وميزات تفاعلية.\n- لوحة تحكم.\n- تجهيز للنشر على Google Play.\n\n💰 الأسعار:\n- من 5$ إلى 50$.\n- من 10,000 إلى 60,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'video', title: '🎬 صناعة الفيديوهات والأنيميشن',
    img: 'file_000000001384821095b8cec6e84da700.png', banner: 'file_000000002ae8821096f1b6414fbeb94e.png',
    ad: `🎬 اصنع إعلانك الاحترافي!\n\nأنواع الفيديوهات:\n- إعلانات المنتجات.\n- الشركات والمشاريع.\n- ترويج المتاجر.\n- المطاعم والمقاهي.\n- أنيميشن ورسوم متحركة.\n- شخصيات كرتونية.\n- موشن جرافيك.\n- فيديوهات تعليمية.\n- ترويج التطبيقات والألعاب.\n\n✨ ماذا نقدم:\n- مشاهد جذابة.\n- تحريك الصور والشخصيات.\n- مؤثرات بصرية وحركية.\n- نصوص وعناوين.\n- موسيقى ومؤثرات صوتية.\n- انتقالات احترافية.\n- فيديوهات 3D.\n\n💰 الأسعار: تُحدد حسب مدة الفيديو والمشاهد والتفاصيل.`,
    price: 'حسب المشروع'
  },
  {
    id: 'ads', title: '📢 تصميم الإعلانات التجارية',
    img: 'file_000000009d5c8210888ff2dc95e876ed.png', banner: 'file_0000000091fc8210a20fef40aaba2036.png',
    ad: `📢 حوّل فكرتك إلى إعلان تجاري!\n\nأنواع الإعلانات:\n- المنتجات والبضائع.\n- الملابس والإكسسوارات.\n- العطور ومستحضرات التجميل.\n- المطاعم والمقاهي.\n- العقارات.\n- المتاجر الإلكترونية.\n- الشركات والمشاريع.\n- التطبيقات والخدمات.\n- العروض والتخفيضات.\n\n✨ ماذا نقدم:\n- إعلانات احترافية جذابة.\n- تنسيق صور ونصوص.\n- اختيار الألوان والخلفيات.\n- مؤثرات بصرية.\n- إبراز المنتج.\n- تجهيز للنشر على السوشيال ميديا.\n\n💰 الأسعار:\n- من 5$ إلى 10$.\n- من 10,000 إلى 15,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'photos', title: '🖼️ تعديل الصور والصور الشخصية',
    img: 'file_0000000071a882108beb33d2c6b4617d.png', banner: 'file_00000000fc288210a407e310c3eaa71a.png',
    ad: `📸 حوّل صورك العادية إلى احترافية!\n\nأنواع الصور:\n- بورتريه احترافي.\n- رسمية للملفات.\n- بأسلوب رجال الأعمال.\n- شبابية وعصرية.\n- سينمائية فاخرة.\n- بخلفيات طبيعية.\n- جلسات تصوير.\n- للسوشيال ميديا.\n- أفيتار واقعي.\n\n✨ ماذا نقدم:\n- تعديل وتحسين الجودة.\n- تغيير الخلفيات.\n- تحسين الإضاءة.\n- صور واقعية بالذكاء الاصطناعي.\n- تأثيرات سينمائية.\n- عدة إطلالات.\n\n💰 الأسعار:\n- من 5$ إلى 10$.\n- من 10,000 إلى 15,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'logos', title: '🎨 تصميم الشعارات والهويات',
    img: 'file_00000000d16c82108bea6a2727756119.png', banner: 'file_0000000016f4821094b7999371a0cbab.png',
    ad: `👑 صمّم شعارك وهويتك البصرية!\n\nأنواع التصاميم:\n- شعارات الشركات والمؤسسات.\n- المتاجر والمشاريع.\n- المطاعم والمقاهي.\n- التطبيقات والمواقع.\n- الألعاب والقنوات.\n- العلامات التجارية.\n- شعارات شخصية.\n- هويات بصرية متكاملة.\n- بطاقات أعمال.\n- أغلفة منتجات.\n\n✨ ماذا نقدم:\n- شعارات احترافية.\n- اختيار الألوان والخطوط.\n- ابتكار رموز.\n- نسخ متعددة.\n- هوية بصرية متناسقة.\n- Mockups.\n\n💰 الأسعار:\n- من 5$ إلى 10$.\n- من 10,000 إلى 15,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'notes', title: '📚 تصميم الملازم والكتب',
    img: 'file_0000000047548210841ed25c18c00f4e.png', banner: 'file_0000000075a88210b6408c9770415b15.png',
    ad: `📚 صمّم ملازمك وكتبك!\n\nأنواع التصاميم:\n- ملازم دراسية.\n- كتب تعليمية وأكاديمية.\n- محاضرات ومذكرات.\n- ملخصات.\n- كتب أطفال.\n- كتب تفاعلية.\n- أدلة وإرشادات.\n- ملفات PDF.\n- أغلفة كتب.\n\n✨ ماذا نقدم:\n- تنسيق نصوص وعناوين.\n- أغلفة احترافية.\n- صور ورسومات.\n- تنظيم المعلومات.\n- جداول ومخططات.\n- ترقيم وفهرس.\n- تحويل PDF.\n\n💰 الأسعار:\n- من 5$ إلى 50$.\n- من 10,000 إلى 60,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'stories', title: '📖 إنشاء القصص المصورة',
    img: 'file_00000000a8f882108af5c1a3a0201a75.png', banner: 'file_00000000d2b88210836dfbeb077a51fb.png',
    ad: `📚 حوّل أفكارك إلى قصص مصورة!\n\nأنواع القصص:\n- مغامرات واستكشاف.\n- حيوانات وشخصيات كرتونية.\n- أميرات وقلاع خيالية.\n- أبطال خارقون.\n- تعليمية وتربوية.\n- صداقة وتعاون.\n- خيال وسحر.\n- ما قبل النوم.\n- أنمي ومانغا.\n\n✨ ماذا نقدم:\n- شخصيات كرتونية.\n- مشاهد ورسومات.\n- تحويل النصوص لصفحات.\n- حوارات وفقاعات.\n- أغلفة احترافية.\n- PDF جاهز.\n\n💰 الأسعار:\n- من 5$ إلى 50$.\n- من 10,000 إلى 60,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'bots', title: '🤖 إنشاء بوتات تيليجرام',
    img: 'file_00000000fcd88210a039b018e2042044.png', banner: 'file_0000000003ec8210b62b948dd3d471fc.png',
    ad: `🤖 حوّل أفكارك إلى بوتات تيليجرام!\n\nأنواع البوتات:\n- ألعاب ومسابقات.\n- تعليم واختبارات.\n- متاجر إلكترونية.\n- استقبال طلبات.\n- خدمة عملاء.\n- إدارة مجموعات.\n- نشر تلقائي.\n- تحميل ملفات.\n- استبيانات.\n- نقاط ومكافآت.\n- ذكاء اصطناعي.\n\n✨ ماذا نقدم:\n- بوت حسب الفكرة.\n- أزرار تفاعلية.\n- أوامر ووظائف.\n- ربط بقواعد بيانات.\n- أتمتة مهام.\n\n💰 الأسعار: حسب عدد الوظائف.`,
    price: 'حسب المشروع'
  },
  {
    id: 'teacher', title: '🎓 مواقع الأساتذة التعليمية',
    img: 'file_00000000b9988210813eff0981d6ebfa.png', banner: 'file_00000000482882109fa747e2fff4f058.png',
    ad: `🌐 أنشئ موقعك التعليمي واربطه بيوتيوب!\n\nأنواع المواقع:\n- أساتذة ومدرسين.\n- محاضرات ودروس.\n- دورات تدريبية.\n- مناهج ومواد.\n- مراجعات وملخصات.\n- اختبارات إلكترونية.\n- مكتبات تعليمية.\n\n✨ ماذا نقدم:\n- موقع باسمك.\n- ربط بقناتك على YouTube.\n- عرض فيديوهات YouTube.\n- أقسام للمواد.\n- ملفات PDF وملازم.\n- اختبارات تفاعلية.\n\n💰 الأسعار: حسب حجم الموقع والخصائص.`,
    price: 'حسب المشروع'
  },
  {
    id: 'presentations', title: '📊 العروض التقديمية والملفات',
    img: 'file_00000000f39c821095e20cef151e8c35.png', banner: 'file_000000008fac8210941a8224c1b645ac.png',
    ad: `📊 حوّل ملفاتك إلى عروض احترافية!\n\nأنواع التصاميم:\n- PowerPoint تعليمية.\n- عروض تخرج.\n- جامعية ومدرسية.\n- شركات ومشاريع.\n- تسويق وإعلانات.\n- تقارير وملفات.\n- Word و PDF.\n- سير ذاتية CV.\n- بحوث ودراسات.\n\n✨ ماذا نقدم:\n- شرائح جذابة.\n- تنسيق نصوص.\n- صور وأيقونات.\n- جداول ومخططات.\n- مؤثرات وانتقالات.\n- تجهيز للطباعة.\n\n💰 الأسعار:\n- من 5$ إلى 50$.\n- من 10,000 إلى 60,000 دينار.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'store', title: '🛒 المتجر الإلكتروني',
    img: 'file_00000000de748210972b59f2be1410c4.png', banner: 'file_000000005ff08210ac0a7c2b04d7511a.png',
    ad: `🛒 مرحباً بك في متجر Zakros IQ!\n\n🌟 ماذا ستجد:\n- الملابس والأزياء.\n- الأحذية والحقائب.\n- الهواتف والأجهزة.\n- الإكسسوارات والساعات.\n- الأثاث والمنزليات.\n- الأجهزة الكهربائية.\n- مستحضرات التجميل.\n- الكتب والقرطاسية.\n- الألعاب والترفيه.\n- مستلزمات الأطفال.\n- مستلزمات السيارات.\n- المنتجات الرياضية.\n- المنتجات الرقمية.\n- العروض والتخفيضات.\n\n✨ مميزات التسوق:\n- تصفح حسب الأقسام.\n- صور وتفاصيل المنتجات.\n- الأسعار والعروض.\n- إضافة إلى السلة.\n- متابعة الطلبات.\n\n🏪 هل أنت تاجر؟ انضم إلينا الآن!`,
    price: 'تسوق الآن'
  }
];

// 1. حل مشكلة التحميل نهائياً
document.addEventListener('DOMContentLoaded', () => {
  let progress = 0;
  const fill = document.getElementById('progressFill');
  const text = document.getElementById('progressText');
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
          checkAuth(); 
          renderServices(); 
        }, 500);
      }, 300);
    }
    fill.style.width = progress + '%';
    text.textContent = Math.floor(progress) + '%';
  }, 100);
});

// 2. رسم الخدمات
function renderServices() {
  const container = document.getElementById('servicesGrid');
  if (!container) return;
  container.innerHTML = SERVICES.map(s => `
    <div class="service-card" onclick="openService('${s.id}')">
      <img src="${s.img}" alt="${s.title}" onerror="this.src='https://via.placeholder.com/300x180/16082F/FFC52E?text=Service'">
      <h3>${s.title}</h3>
    </div>
  `).join('');
}

window.openService = (id) => {
  const s = SERVICES.find(x => x.id === id);
  if (!s) return;
  document.getElementById('serviceDetailContent').innerHTML = `
    <img src="${s.banner}" style="width:100%; border-radius:20px; margin-bottom:20px;" onerror="this.style.display='none'">
    <div class="glass-card" style="padding:30px; text-align:right;">
      <h1 style="color:var(--gold); margin-bottom:20px;">${s.title}</h1>
      <div style="white-space:pre-wrap; line-height:1.9; color:var(--white); font-size:15px;">${s.ad}</div>
      <p style="margin-top:25px; font-size:1.4rem; color:var(--gold); font-weight:700; text-align:center;">💰 ${s.price}</p>
      <button class="btn-primary big" style="margin-top:20px" onclick="goTo('support')">📩 اطلب هذه الخدمة الآن</button>
    </div>
  `;
  goTo('service-detail');
};

// 3. التنقل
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

// 4. الحسابات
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
  const pass = document.getElementById('password').value.trim();
  const name = document.getElementById('fullName').value.trim();
  const err = document.getElementById('authError');
  const btn = document.getElementById('authBtn');

  err.textContent = '';
  if (!email || !pass) { err.textContent = "يرجى ملء الحقول"; return; }
  btn.textContent = 'انتظر...'; btn.disabled = true;

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, pass);
    } else {
      if (name.split(' ').length < 3) throw new Error("أدخل الاسم الثلاثي كاملاً");
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await setDoc(doc(db, "users", cred.user.uid), {
        fullName: name, email: email, createdAt: new Date().toISOString()
      });
    }
  } catch (error) {
    err.textContent = error.message.replace('Firebase: ', '');
    btn.textContent = isLoginMode ? 'دخول' : 'إنشاء';
    btn.disabled = false;
  }
};
window.logout = async () => {
  if (confirm('تسجيل الخروج؟')) {
    await signOut(auth);
    window.location.reload();
  }
};

// 5. المراقبة والرسائل
function checkAuth() {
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
      } catch (e) {}
      loadMessages(user.uid);
    } else {
      currentUser = null;
      document.getElementById('app').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('welcomeScreen').classList.remove('hidden');
    }
  });
}

function loadMessages(uid) {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  const q = query(collection(db, "messages"), where("uid", "==", uid));
  if (unsubMessages) unsubMessages();

  unsubMessages = onSnapshot(q, (snap) => {
    box.innerHTML = '';
    if (snap.empty) {
      box.innerHTML = '<div class="msg admin">مرحباً! كيف يمكننا مساعدتك؟</div>';
    } else {
      let msgs = [];
      snap.forEach(d => msgs.push(d.data()));
      msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      msgs.forEach(m => {
        const div = document.createElement('div');
        div.className = `msg ${m.from === 'user' ? 'user' : 'admin'}`;
        if (m.fileUrl) {
          div.innerHTML = `<a href="${m.fileUrl}" target="_blank" style="color:var(--gold);">📎 مرفق</a><br>${m.text}`;
        } else {
          div.textContent = m.text;
        }
        box.appendChild(div);
      });
    }
    box.scrollTop = box.scrollHeight;
  });
}

window.handleFileUpload = (e) => {
  fileToUpload = e.target.files[0];
  if (fileToUpload) alert('✅ تم اختيار الملف. اكتب رسالتك ثم اضغط إرسال.');
};

window.sendMessage = async () => {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if ((!text && !fileToUpload) || !currentUser) return;
  input.value = '';
  let fileUrl = '';
  try {
    if (fileToUpload) {
      const storageRef = ref(storage, `messages/${currentUser.uid}/${Date.now()}_${fileToUpload.name}`);
      await uploadBytes(storageRef, fileToUpload);
      fileUrl = await getDownloadURL(storageRef);
      fileToUpload = null;
    }
    await addDoc(collection(db, "messages"), {
      uid: currentUser.uid, email: currentUser.email,
      text: text || '📎 ملف', fileUrl: fileUrl,
      from: "user", createdAt: new Date().toISOString()
    });
  } catch (error) { alert("خطأ في الإرسال: " + error.message); }
};
