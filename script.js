here// ==========================================
// 1. استدعاء مكتبات Firebase
// ==========================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ==========================================
// 2. إعدادات Firebase الخاصة بك
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDwfR7c0zkf9p-TipJp_WsXitlMYp13oPI",
  authDomain: "zakros-iq.firebaseapp.com",
  projectId: "zakros-iq",
  storageBucket: "zakros-iq.firebasestorage.app",
  messagingSenderId: "542801549434",
  appId: "1:542801549434:web:8a4bdf26bc7341928643c3",
  measurementId: "G-TYC0894E9B"
};

// تهيئة Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// 3. إصلاح شاشة التحميل (0% إلى 100%)
// ==========================================
let progress = 0;
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const loader = document.getElementById('loader');

const loadInterval = setInterval(() => {
  progress += Math.random() * 10 + 5;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loadInterval);
    setTimeout(() => {
      loader.classList.add('fade-out');
      setTimeout(() => { loader.style.display = 'none'; checkUserState(); }, 500);
    }, 300);
  }
  if(progressFill) progressFill.style.width = progress + '%';
  if(progressText) progressText.textContent = Math.floor(progress) + '%';
}, 150);

// ==========================================
// 4. المتغيرات العامة
// ==========================================
let isLoginMode = true; // يبدأ بوضع تسجيل الدخول
let currentUser = null;
let unsubscribeMessages = null;

// ==========================================
// 5. دوال الواجهة (تسجيل الدخول والخروج)
// ==========================================
window.openAuth = () => {
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
};

window.toggleAuthMode = () => {
  isLoginMode = !isLoginMode;
  document.getElementById('authTitle').textContent = isLoginMode ? 'تسجيل الدخول' : 'إنشاء حساب جديد';
  document.getElementById('authBtn').textContent = isLoginMode ? 'دخول' : 'إنشاء الحساب';
  document.getElementById('authModeText').textContent = isLoginMode ? 'ليس لديك حساب؟ إنشاء حساب' : 'لديك حساب بالفعل؟ تسجيل الدخول';
  document.getElementById('fullName').style.display = isLoginMode ? 'none' : 'block';
};

window.handleAuth = async () => {
  const email = document.getElementById('googleAcc').value.trim();
  const password = document.getElementById('password').value.trim();
  const fullName = document.getElementById('fullName').value.trim();
  const errorEl = document.getElementById('authError');
  const btn = document.getElementById('authBtn');
  
  errorEl.textContent = '';
  btn.textContent = 'جاري المعالجة...';

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
      if (fullName.split(' ').length < 2) throw new Error("أدخل الاسم الثلاثي كاملاً");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // حفظ بيانات المستخدم في Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        fullName: fullName,
        email: email,
        points: 0,
        createdAt: new Date().toISOString()
      });
    }
  } catch (error) {
    errorEl.textContent = error.message.replace('Firebase: ', '');
    btn.textContent = isLoginMode ? 'دخول' : 'إنشاء الحساب';
  }
};

window.logout = async () => {
  if(confirm('هل تريد تسجيل الخروج؟')) {
    await signOut(auth);
    location.reload();
  }
};

// ==========================================
// 6. مراقبة حالة المستخدم (الثبات)
// ==========================================
function checkUserState() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      document.getElementById('welcomeScreen').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      
      // جلب بيانات المستخدم
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        document.getElementById('pName').textContent = docSnap.data().fullName;
        document.getElementById('pEmail').textContent = docSnap.data().email;
      }
      
      // تفعيل الرسائل
      loadMessages(user.uid);
    } else {
      currentUser = null;
      document.getElementById('app').classList.add('hidden');
      document.getElementById('welcomeScreen').classList.remove('hidden');
    }
  });
}

// ==========================================
// 7. نظام الرسائل (الشات)
// ==========================================
function loadMessages(uid) {
  const chatBox = document.getElementById('chatMessages');
  const q = query(collection(db, "messages"), where("uid", "==", uid));

  if (unsubscribeMessages) unsubscribeMessages();

  // onSnapshot تجعل الرسائل تتحدث لحظياً
  unsubscribeMessages = onSnapshot(q, (snapshot) => {
    chatBox.innerHTML = '';
    if (snapshot.empty) {
      chatBox.innerHTML = '<div class="msg admin">مرحباً بك! أرسل رسالتك وسيتم الرد عليك.</div>';
    } else {
      // ترتيب الرسائل حسب الوقت
      const msgs = [];
      snapshot.forEach(doc => msgs.push(doc.data()));
      msgs.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      msgs.forEach(msg => {
        const div = document.createElement('div');
        div.className = `msg ${msg.from === 'user' ? 'user' : 'admin'}`;
        div.textContent = msg.text;
        chatBox.appendChild(div);
      });
    }
    chatBox.scrollTop = chatBox.scrollHeight;
  });
}

window.sendMessage = async () => {
  const text = document.getElementById('chatInput').value.trim();
  if (!text || !currentUser) return;

  await addDoc(collection(db, "messages"), {
    uid: currentUser.uid,
    email: currentUser.email,
    text: text,
    from: "user",
    createdAt: new Date().toISOString()
  });
  
  document.getElementById('chatInput').value = '';
};

// ==========================================
// 8. التنقل والوضع الليلي
// ==========================================
window.goTo = (page) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.toggleSidebar = () => {
  document.getElementById('sidebar').classList.toggle('open');
};

window.toggleTheme = () => {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  document.getElementById('themeBtn').textContent = isLight ? '☀️' : '🌙';
};
