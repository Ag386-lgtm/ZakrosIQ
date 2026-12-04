/* ===================================================
   ZAKROS IQ - Main Script
   =================================================== */

// ===== التحميل =====
let progress = 0;
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const loader = document.getElementById('loader');

const loadInterval = setInterval(() => {
  progress += Math.random() * 8 + 2;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loadInterval);
    setTimeout(() => {
      loader.classList.add('fade-out');
      setTimeout(() => {
        loader.style.display = 'none';
        checkUser();
      }, 800);
    }, 400);
  }
  progressFill.style.width = progress + '%';
  progressText.textContent = Math.floor(progress) + '%';
}, 120);

// ===== التحقق من المستخدم =====
function checkUser() {
  const user = localStorage.getItem('zakros_user');
  if (user) {
    document.getElementById('app').classList.remove('hidden');
    loadUserData();
  } else {
    document.getElementById('welcomeScreen').classList.remove('hidden');
  }
}

// ===== التسجيل =====
function openAuth() {
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
}

function registerUser() {
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('googleAcc').value.trim();
  const pass = document.getElementById('password').value.trim();
  const err = document.getElementById('authError');

  if (name.split(' ').length < 3) {
    err.textContent = 'يرجى إدخال الاسم الثلاثي كاملاً';
    return;
  }
  if (!email.includes('@')) {
    err.textContent = 'يرجى إدخال بريد Google صحيح';
    return;
  }
  if (pass.length < 4) {
    err.textContent = 'كلمة المرور يجب أن تكون 4 أحرف على الأقل';
    return;
  }

  const user = { name, email, pass, avatar: '', points: 0 };
  localStorage.setItem('zakros_user', JSON.stringify(user));
  err.textContent = '';

  document.getElementById('authScreen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  loadUserData();
}

// ===== تحميل بيانات المستخدم =====
function loadUserData() {
  const user = JSON.parse(localStorage.getItem('zakros_user') || '{}');
  if (!user.name) return;

  document.getElementById('pName').textContent = user.name;
  document.getElementById('pEmail').textContent = user.email;
  document.getElementById('pPass').textContent = '••••••••';
  document.getElementById('pointsVal').textContent = user.points || 0;

  const avatar = document.getElementById('avatarDisplay');
  if (user.avatar) {
    avatar.innerHTML = `<img src="${user.avatar}" alt="avatar">`;
  } else {
    avatar.textContent = '👤';
  }
}

// ===== تغيير الصورة =====
function changeAvatar(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const user = JSON.parse(localStorage.getItem('zakros_user') || '{}');
    user.avatar = ev.target.result;
    localStorage.setItem('zakros_user', JSON.stringify(user));
    loadUserData();
  };
  reader.readAsDataURL(file);
}

// ===== التنقل =====
function goTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  closeSidebar();
}

// ===== القائمة الجانبية =====
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
}

// ===== الوضع الليلي/النهاري =====
function toggleTheme() {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  localStorage.setItem('zakros_theme', isLight ? 'light' : 'dark');
  document.getElementById('themeBtn').textContent = isLight ? '☀️' : '🌙';
}
// تحميل الثيم المحفوظ
if (localStorage.getItem('zakros_theme') === 'light') {
  document.body.classList.add('light');
  document.getElementById('themeBtn').textContent = '☀️';
}

// ===== تسجيل الخروج =====
function logout() {
  if (confirm('هل تريد تسجيل الخروج من التطبيق؟')) {
    localStorage.removeItem('zakros_user');
    location.reload();
  }
}

// ===== المحادثة =====
let currentChat = '';
function openChat(title, type) {
  currentChat = type;
  document.getElementById('chatTitle').textContent = title;
  document.getElementById('chatModal').classList.remove('hidden');
  loadChat(type);
}

function closeChat() {
  document.getElementById('chatModal').classList.add('hidden');
}

function loadChat(type) {
  const msgs = JSON.parse(localStorage.getItem('zakros_chat_' + type) || '[]');
  const box = document.getElementById('chatMessages');
  if (msgs.length === 0) {
    box.innerHTML = '<div class="msg admin">مرحباً بك! كيف يمكننا مساعدتك؟</div>';
  } else {
    box.innerHTML = msgs.map(m =>
      `<div class="msg ${m.from}">${m.text}</div>`
    ).join('');
  }
  box.scrollTop = box.scrollHeight;
}

function sendChat() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  const msgs = JSON.parse(localStorage.getItem('zakros_chat_' + currentChat) || '[]');
  msgs.push({ from: 'user', text });
  localStorage.setItem('zakros_chat_' + currentChat, JSON.stringify(msgs));
  input.value = '';

  loadChat(currentChat);

  // رد تلقائي
  setTimeout(() => {
    const replies = {
      support: 'شكراً لتواصلك! سيتم الرد عليك من فريق الدعم قريباً.',
      manager: 'شكراً لتواصلك مع المدير! سنرد عليك في أقرب وقت.',
      partner: 'شكراً لاهتمامك بالشراكة! سنراجع طلبك ونتواصل معك.'
    };
    const msgs2 = JSON.parse(localStorage.getItem('zakros_chat_' + currentChat) || '[]');
    msgs2.push({ from: 'admin', text: replies[currentChat] || 'شكراً لك!' });
    localStorage.setItem('zakros_chat_' + currentChat, JSON.stringify(msgs2));
    loadChat(currentChat);
  }, 1000);
}

function contactManager() {
  openChat('📞 تواصل مع المدير', 'manager');
}
function contactSupport() {
  openChat('💬 الدعم الفني', 'support');
                             }
