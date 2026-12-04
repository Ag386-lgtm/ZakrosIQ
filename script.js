import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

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

let isLoginMode = true;
let currentUser = null;
let unsubMessages = null;

// 1. تشغيل شاشة التحميل فور تحميل الصفحة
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
          initApp(); // تشغيل التطبيق بعد اختفاء التحميل
        }, 500);
      }, 300);
    }
    progressFill.style.width = progress + '%';
    progressText.textContent = Math.floor(progress) + '%';
  }, 100);
});

// 2. إعدادات الدخول
window.openAuth = () => {
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
};

window.toggleAuthMode = () => {
  isLoginMode = !isLoginMode;
  document.getElementById('authTitle').textContent = isLoginMode ? 'تسجيل الدخول' : 'إنشاء حساب';
  document.getElementById('authBtn').textContent = isLoginMode ? 'دخول' : 'إنشاء';
  document.getElementById('fullName').style.display = isLoginMode ? 'none' : 'block';
  document.getElementById('authModeText').textContent = isLoginMode ? 'ليس لديك حساب؟ إنشاء حساب' : 'لديك حساب؟ تسجيل الدخول';
};

window.handleAuth = async () => {
  const email = document.getElementById('googleAcc').value.trim();
  const password = document.getElementById('password').value.trim();
  const fullName = document.getElementById('fullName').value.trim();
  const errorEl = document.getElementById('authError');
  const btn = document.getElementById('authBtn');

  errorEl.textContent = '';
  btn.textContent = 'انتظر...';

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, password);
    } else {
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
  }
};

window.logout = async () => {
  await signOut(auth);
  location.reload();
};

// 3. مراقبة حالة المستخدم
function initApp() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      document.getElementById('welcomeScreen').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      
      const docSnap = await getDoc(doc(db, "users", user.uid));
      if (docSnap.exists()) {
        document.getElementById('pName').textContent = docSnap.data().fullName;
        document.getElementById('pEmail').textContent = docSnap.data().email;
      }
      loadMessages(user.uid);
    } else {
      currentUser = null;
      document.getElementById('app').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('welcomeScreen').classList.remove('hidden');
    }
  });
}

// 4. الرسائل
function loadMessages(uid) {
  const chatBox = document.getElementById('chatMessages');
  const q = query(collection(db, "messages"), where("uid", "==", uid));

  if (unsubMessages) unsubMessages();

  unsubMessages = onSnapshot(q, (snapshot) => {
    chatBox.innerHTML = '';
    if (snapshot.empty) {
      chatBox.innerHTML = '<div class="msg admin">مرحباً! كيف يمكننا مساعدتك؟</div>';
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

// 5. التنقل
window.goTo = (page) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.getElementById('sidebar').classList.remove('open');
};

window.toggleSidebar = () => document.getElementById('sidebar').classList.toggle('open');
