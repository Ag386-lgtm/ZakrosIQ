// ==========================================
// استيراد مكتبات Firebase (الإصدار المستقر)
// ==========================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// ==========================================
// إعدادات Firebase الخاصة بك
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDwfR7c0zkf9p-TipJp_WsXitlMYp13oPI",
  authDomain: "zakros-iq.firebaseapp.com",
  projectId: "zakros-iq",
  storageBucket: "zakros-iq.firebasestorage.app",
  messagingSenderId: "542801549434",
  appId: "1:542801549434:web:8a4bdf26bc7341928643c3"
};

// تهيئة Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// المتغيرات العامة
// ==========================================
let isLoginMode = true; 
let currentUser = null;
let unsubMessages = null;

// ==========================================
// 1. شاشة التحميل (تعمل بمعزل تام عن Firebase)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  let progress = 0;
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const loader = document.getElementById('loader');

  // مؤقت يزيد النسبة حتى تصل 100%
  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5; // زيادة عشوائية سريعة
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      
      // عند اكتمال 100%، نخفي الشاشة
      setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
          loader.style.display = 'none';
          initApp(); // نبدأ التطبيق بعد اختفاء الشاشة
        }, 500);
      }, 400);
    }
    
    // تحديث الواجهة
    if(progressFill) progressFill.style.width = progress + '%';
    if(progressText) progressText.textContent = Math.floor(progress) + '%';
  }, 100);
});

// ==========================================
// 2. دوال التحكم بالواجهة (تسجيل الدخول والخروج)
// ==========================================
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
  
  if(!email || !password) {
    errorEl.textContent = "يرجى ملء جميع الحقول المطلوبة";
    return;
  }

  btn.textContent = 'جاري المعالجة...';
  btn.disabled = true;

  try {
    if (isLoginMode) {
      // تسجيل دخول
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      // إنشاء حساب جديد
      if (fullName.split(' ').length < 2) throw new Error("يرجى كتابة الاسم الثلاثي كاملاً");
      
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // حفظ بيانات إضافية في قاعدة البيانات
      await setDoc(doc(db, "users", cred.user.uid), {
        fullName: fullName,
        email: email,
        createdAt: new Date().toISOString()
      });
    }
  } catch (error) {
    // عرض الخطأ بشكل مقروء
    errorEl.textContent = error.message.replace('Firebase: ', '');
    btn.textContent = isLoginMode ? 'دخول' : 'إنشاء';
    btn.disabled = false;
  }
};

window.logout = async () => {
  if(confirm('هل أنت متأكد من تسجيل الخروج؟')) {
    await signOut(auth);
    window.location.reload();
  }
};

// ==========================================
// 3. مراقبة حالة المستخدم (الثبات)
// ==========================================
function initApp() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      // إخفاء شاشات الدخول وإظهار التطبيق
      document.getElementById('welcomeScreen').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      
      // جلب بيانات المستخدم من قاعدة البيانات
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          document.getElementById('pName').textContent = docSnap.data().fullName;
          document.getElementById('pEmail').textContent = docSnap.data().email;
        }
      } catch(e) { console.log("Error fetching data", e); }

      // تفعيل نظام الرسائل
      loadMessages(user.uid);
      
    } else {
      currentUser = null;
      // إخفاء التطبيق وإظهار شاشة الترحيب
      document.getElementById('app').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('welcomeScreen').classList.remove('hidden');
    }
  });
}

// ==========================================
// 4. نظام الرسائل (الشات)
// ==========================================
function loadMessages(uid) {
  const chatBox = document.getElementById('chatMessages');
  const q = query(collection(db, "messages"), where("uid", "==", uid));

  if (unsubMessages) unsubMessages();

  // onSnapshot تجعل الرسائل تظهر لحظياً بدون تحديث الصفحة
  unsubMessages = onSnapshot(q, (snapshot) => {
    chatBox.innerHTML = '';
    if (snapshot.empty) {
      chatBox.innerHTML = '<div class="msg admin">مرحباً! كيف يمكننا مساعدتك اليوم؟</div>';
    } else {
      let msgs = [];
      snapshot.forEach(d => msgs.push(d.data()));
      // ترتيب الرسائل من الأقدم للأحدث
      msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      
      msgs.forEach(m => {
        const div = document.createElement('div');
        div.className = `msg ${m.from === 'user' ? 'user' : 'admin'}`;
        div.textContent = m.text;
        chatBox.appendChild(div);
      });
    }
    // النزول لآخر رسالة تلقائياً
    chatBox.scrollTop = chatBox.scrollHeight;
  });
}

window.sendMessage = async () => {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text || !currentUser) return;

  // إفراغ الحقل فوراً لتجربة مستخدم أفضل
  input.value = '';

  // حفظ الرسالة في قاعدة البيانات
  await addDoc(collection(db, "messages"), {
    uid: currentUser.uid,
    email: currentUser.email,
    text: text,
    from: "user", // مرسل من المستخدم
    createdAt: new Date().toISOString()
  });
};

// ==========================================
// 5. التنقل بين الصفحات
// ==========================================
window.goTo = (page) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  
  // إغلاق القائمة الجانبية تلقائياً
  document.getElementById('sidebar').classList.remove('open');
  
  // التمرير لأعلى الصفحة
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.toggleSidebar = () => {
  document.getElementById('sidebar').classList.toggle('open');
};
