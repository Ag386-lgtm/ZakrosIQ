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

// الخدمات الجديدة
const SERVICES = [
  { id: 'translate', title: '🌐 ترجمة الملفات', img: 'file_000000005be4821095c536410dbfe5ce.png', desc: 'ترجمة المحاضرات والملفات بدقة عالية.' },
  { id: 'video', title: '🎬 فيديو أنيميشن', img: 'file_0000000062a48210b79a5ce0cf14a953.png', desc: 'تحويل المحاضرات إلى فيديوهات تعليمية متحركة.' },
  { id: 'presentation', title: '📊 برزنتيشن', img: 'file_000000000ae082109c323eb812f3d201.png', desc: 'إنشاء عروض تقديمية احترافية.' },
  { id: 'mindmap', title: '🧠 مخططات وخرائط', img: 'file_00000000890081f4ae5577fda43f9aec.png', desc: 'خرائط ذهنية، انسيابية، ومفاهيمية.' },
  { id: 'qa', title: '❓ أسئلة وأجوبة', img: 'file_00000000d1b082109a6cc0ad0667ca86.png', desc: 'إنشاء بنك أسئلة تعليمي.' },
  { id: 'book', title: '📖 كتاب توضيحي', img: 'file_0000000028e082438e4137af32e09c12.png', desc: 'تحويل المحاضرة إلى كتاب متكامل.' },
  { id: 'story', title: '📚 قصة تعليمية', img: 'file_00000000e87482109d59f50aff3ff858.png', desc: 'تحويل المعلومات إلى قصة ممتعة.' }
];

// 1. شاشة التحميل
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
  const grid = document.getElementById('servicesGrid');
  const homeGrid = document.getElementById('homeServices');
  
  const html = SERVICES.map(s => `
    <div class="service-card" onclick="openService('${s.id}')">
      <img src="${s.img}" alt="${s.title}" onerror="this.src='https://via.placeholder.com/300x140/16082F/FFC52E?text=Service'">
      <h3>${s.title}</h3>
    </div>
  `).join('');

  const homeHtml = SERVICES.slice(0, 4).map(s => `
    <div class="glass-card" onclick="openService('${s.id}')">
      <div class="card-icon">${s.title.split(' ')[0]}</div>
      <h2>${s.title.substring(2)}</h2>
      <p>${s.desc}</p>
    </div>
  `).join('');

  if(grid) grid.innerHTML = html;
  if(homeGrid) homeGrid.innerHTML = homeHtml;
}

window.openService = (id) => {
  const s = SERVICES.find(x => x.id === id);
  if (!s) return;
  document.getElementById('serviceDetailContent').innerHTML = `
    <div class="glass-card" style="padding:20px; text-align:center;">
      <img src="${s.img}" style="width:100%; border-radius:15px; margin-bottom:20px;">
      <h1 style="color:var(--gold); margin-bottom:15px;">${s.title}</h1>
      <p style="color:var(--text-muted); margin-bottom:20px;">${s.desc}</p>
      <button class="btn-primary big" onclick="goTo('support')">📩 أرسل طلبك للمدير الآن</button>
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
      
      let hasAdminReply = false;

      msgs.forEach(m => {
        if (m.from === 'admin') hasAdminReply = true;
        const div = document.createElement('div');
        div.className = `msg ${m.from === 'user' ? 'user' : 'admin'}`;
        
        if (m.fileUrl) {
          if (m.fileType === 'image') {
            div.innerHTML = `<a href="${m.fileUrl}" target="_blank"><img src="${m.fileUrl}" style="max-width:100%; border-radius:10px;"></a>`;
          } else if (m.fileType === 'audio') {
            div.innerHTML = `<audio controls src="${m.fileUrl}" style="max-width:100%;"></audio>`;
          } else {
            div.innerHTML = `<a href="${m.fileUrl}" target="_blank" style="color:var(--gold);">📎 تحميل الملف المرفق</a>`;
          }
        } else {
          div.textContent = m.text;
        }
        box.appendChild(div);
      });

      // تفعيل جرس الإشعارات إذا كان هناك رد من المدير
      if (hasAdminReply) {
        document.getElementById('notifDot').classList.remove('hidden');
      }
    }
    box.scrollTop = box.scrollHeight;
  });
}

window.handleFileUpload = (e, type) => {
  fileToUpload = e.target.files[0];
  if (fileToUpload) {
    document.getElementById('uploadStatus').textContent = `✅ تم اختيار ${type === 'image' ? 'الصورة' : type === 'audio' ? 'التسجيل الصوتي' : 'الملف'}. اضغط إرسال.`;
  }
};

window.sendMessage = async () => {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if ((!text && !fileToUpload) || !currentUser) return;

  document.getElementById('uploadStatus').textContent = '⏳ جاري الإرسال...';
  input.value = '';
  let fileUrl = '';
  let fileType = '';

  try {
    if (fileToUpload) {
      const storageRef = ref(storage, `messages/${currentUser.uid}/${Date.now()}_${fileToUpload.name}`);
      await uploadBytes(storageRef, fileToUpload);
      fileUrl = await getDownloadURL(storageRef);
      fileType = fileToUpload.type.startsWith('image') ? 'image' : fileToUpload.type.startsWith('audio') ? 'audio' : 'file';
      fileToUpload = null;
    }

    await addDoc(collection(db, "messages"), {
      uid: currentUser.uid, 
      email: currentUser.email,
      text: text || (fileType === 'image' ? '📷 صورة' : fileType === 'audio' ? '🎤 تسجيل صوتي' : '📎 ملف'),
      fileUrl: fileUrl,
      fileType: fileType,
      from: "user", 
      createdAt: new Date().toISOString()
    });
    
    document.getElementById('uploadStatus').textContent = '✅ تم الإرسال بنجاح';
    setTimeout(() => { document.getElementById('uploadStatus').textContent = ''; }, 3000);

  } catch (error) { 
    document.getElementById('uploadStatus').textContent = '❌ خطأ في الإرسال';
    alert("خطأ: " + error.message); 
  }
};
