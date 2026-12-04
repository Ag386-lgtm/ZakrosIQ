// ============================================================
// ZAKROS IQ - Main Logic
// ============================================================

const { auth, db, storage, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, doc, setDoc, getDoc, collection, addDoc, getDocs, query, where, orderBy, ref, uploadBytes, getDownloadURL } = window.FB;

// ============ بيانات الخدمات (مطابقة لطلبك) ============
const SERVICES = [
  {
    id: 'web',
    title: '🌐 تصميم المواقع الإلكترونية',
    img: 'images/file_0000000083048210868890177f5cb49d.png',
    banner: 'images/file_00000000313c821091ed697c02efda8d.png',
    ad: `🌐 اصنع موقعك الإلكتروني كما تحلم!
هل لديك فكرة لموقع إلكتروني؟ نحن نساعدك على تحويلها إلى موقع احترافي.

أنواع المواقع:
• مواقع الشركات والمؤسسات.
• المتاجر الإلكترونية.
• المواقع التعليمية ومواقع الأساتذة.
• المواقع الطبية والإخبارية.
• مواقع الألعاب والترفيه.
• مواقع المجتمعات والمدونات.
• المواقع الشخصية ومعارض الأعمال.
• منصات الويب والأنظمة الإلكترونية.

✨ ماذا نقدم لك؟
• تصميم الواجهة والألوان والشعار.
• تسجيل الحسابات وتسجيل الدخول.
• لوحة تحكم لإدارة الموقع.
• قواعد بيانات وحفظ المعلومات.
• الاختبارات والنتائج والاشتراكات.
• رفع الصور والملفات والفيديوهات.
• ربط الموقع بخدمات خارجية.

💰 الأسعار:
• بالدولار: من 5$ إلى 50$.
• بالدينار العراقي: من 10,000 إلى 60,000 دينار.

السعر النهائي يعتمد على نوع الموقع وحجمه والميزات المطلوبة.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'app',
    title: '📱 تصميم تطبيقات الهاتف',
    img: 'images/file_0000000050648210976c3ccb8e25dcc4.png',
    banner: 'images/file_00000000cfb88210bf893eefe798a3c3.png',
    ad: `📱 صمّم تطبيقك الخاص مع Zakros IQ!
🚀 أنواع التطبيقات: تعليمية، متاجر، ألعاب، طبية، أخبار، خدمات، إدارة أعمال، محادثة، مسابقات.
✨ ماذا نقدم: واجهات احترافية، قواعد بيانات، إشعارات، لوحة تحكم، تجهيز للنشر على Google Play.
💰 الأسعار: من 5$ إلى 50$ | من 10,000 إلى 60,000 د.ع.
👑 فكرتك تبدأ من هنا!`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'games',
    title: '🎮 تصميم وبرمجة الألعاب',
    img: 'images/file_000000001384821095b8cec6e84da700.png',
    banner: 'images/file_000000002ae8821096f1b6414fbeb94e.png',
    ad: `🎮 تصميم وبرمجة الألعاب الإلكترونية
نصمم لك ألعاباً احترافية بمختلف الأنواع (موبايل، ويب، ألعاب تعليمية وترفيهية).
💰 الأسعار حسب المشروع.`,
    price: 'حسب المشروع'
  },
  {
    id: 'video',
    title: '🎬 صناعة الفيديوهات والأنيميشن',
    img: 'images/file_000000009d5c8210888ff2dc95e876ed.png',
    banner: 'images/file_0000000091fc8210a20fef40aaba2036.png',
    ad: `🎬 اصنع إعلانك الاحترافي مع Zakros IQ!
🎥 أنواع الفيديوهات: إعلانات منتجات، شركات، متاجر، مطاعم، أنيميشن، كرتون، موشن جرافيك، تعليمية، مقدمات.
✨ ماذا نقدم: مشاهد جذابة، تحريك، مؤثرات، موسيقى، انتقالات، جودة عالية.
📱 للاستخدام في: فيسبوك، إنستغرام، تيك توك، يوتيوب، المواقع.
💰 السعر حسب المدة وعدد المشاهد والتفاصيل.`,
    price: 'حسب المشروع'
  },
  {
    id: 'ads',
    title: '📢 تصميم الإعلانات التجارية',
    img: 'images/file_0000000071a882108beb33d2c6b4617d.png',
    banner: 'images/file_00000000fc288210a407e310c3eaa71a.png',
    ad: `📢 حوّل فكرتك إلى إعلان تجاري احترافي!
🎨 أنواع الإعلانات: منتجات، ملابس، عطور، مطاعم، عقارات، متاجر، تطبيقات، تخفيضات.
✨ ماذا نقدم: تصميم احترافي، تنسيق، تأثيرات، تجهيز للنشر.
💰 بالدولار: من 5$ إلى 10$ | بالدينار: من 10,000 إلى 15,000 د.ع.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'photos',
    title: '📸 تعديل الصور والصور الشخصية',
    img: 'images/file_00000000d16c82108bea6a2727756119.png',
    banner: 'images/file_0000000016f4821094b7999371a0cbab.png',
    ad: `📸 حوّل صورك إلى صور احترافية!
🖼️ أنواع: بورتريه، رسمية، سينمائية، سوشيال ميديا، أفاتار.
✨ نقدم: تعديل، تغيير خلفيات، إضاءة، ذكاء اصطناعي.
📷 من 5 إلى 100 صورة حسب الطلب.
💰 من 5$ إلى 10$ | من 10,000 إلى 15,000 د.ع.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'logos',
    title: '👑 تصميم الشعارات والهويات البصرية',
    img: 'images/file_0000000047548210841ed25c18c00f4e.png',
    banner: 'images/file_0000000075a88210b6408c9770415b15.png',
    ad: `👑 صمّم شعارك وهويتك البصرية!
🎨 أنواع: شركات، متاجر، مطاعم، تطبيقات، هويات متكاملة، بطاقات أعمال.
✨ نقدم: شعار احترافي، ألوان، رموز، نسخ متعددة، Mockups.
💰 من 5$ إلى 10$ | من 10,000 إلى 15,000 د.ع.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'notes',
    title: '📚 تصميم الملازم والكتب التفاعلية',
    img: 'images/file_00000000a8f882108af5c1a3a0201a75.png',
    banner: 'images/file_00000000d2b88210836dfbeb077a51fb.png',
    ad: `📚 صمّم ملازمك وكتبك!
📖 أنواع: ملازم دراسية، كتب أكاديمية، محاضرات، كتب أطفال، تفاعلية.
✨ نقدم: تنسيق، أغلفة، جداول، فهارس، PDF جاهز.
💰 من 5$ إلى 50$ | من 10,000 إلى 60,000 د.ع.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'stories',
    title: '📖 إنشاء القصص المصورة للأطفال',
    img: 'images/file_00000000fcd88210a039b018e2042044.png',
    banner: 'images/file_0000000003ec8210b62b948dd3d471fc.png',
    ad: `📚 حوّل أفكارك إلى قصص مصورة!
🎨 أنواع: مغامرات، حيوانات، أميرات، أبطال، تربوية، خيال، ما قبل النوم.
✨ نقدم: شخصيات، مشاهد، حوارات، أغلفة، PDF.
💰 من 5$ إلى 50$ | من 10,000 إلى 60,000 د.ع.`,
    price: 'من 10,000 د.ع'
  },
  {
    id: 'bots',
    title: '🤖 إنشاء بوتات تيليجرام',
    img: 'images/file_00000000b9988210813eff0981d6ebfa.png',
    banner: 'images/file_00000000482882109fa747e2fff4f058.png',
    ad: `🤖 حوّل أفكارك إلى بوتات تيليجرام!
🚀 أنواع: ألعاب، تعليم، متاجر، طلبات، دعم، إدارة، نشر تلقائي، AI.
✨ نقدم: تصميم، أزرار، أوامر، قواعد بيانات، اختبار.
💰 السعر حسب عدد الوظائف.`,
    price: 'حسب المشروع'
  },
  {
    id: 'teacher',
    title: '🎓 مواقع الأساتذة التعليمية',
    img: 'images/file_00000000f39c821095e20cef151e8c35.png',
    banner: 'images/file_000000008fac8210941a8224c1b645ac.png',
    ad: `🌐 أنشئ موقعك التعليمي واربطه بقناتك!
🎓 أنواع: أساتذة، محاضرات، دورات، مراجعات، اختبارات.
✨ نقدم: ربط YouTube، أقسام مواد، ملفات PDF، اختبارات.
💰 السعر حسب حجم الموقع.`,
    price: 'حسب المشروع'
  },
  {
    id: 'presentations',
    title: '📊 العروض التقديمية والملفات',
    img: 'images/file_00000000de748210972b59f2be1410c4.png',
    banner: 'images/file_000000005ff08210ac0a7c2b04d7511a.png',
    ad: `📊 حوّل ملفاتك إلى عروض احترافية!
🎨 أنواع: PowerPoint، عروض تخرج، تقارير، CV، بحوث.
✨ نقدم: شرائح جذابة، جداول، انتقالات، PDF.
💰 من 5$ إلى 50$ | من 10,000 إلى 60,000 د.ع.`,
    price: 'من 10,000 د.ع'
  }
];

// ============ الأقسام (للمتجر) ============
const CATEGORIES = [
  { id: 'clothes', name: 'الملابس والأزياء', icon: '👔' },
  { id: 'shoes', name: 'الأحذية والحقائب', icon: '👟' },
  { id: 'electronics', name: 'الأجهزة والإلكترونيات', icon: '📱' },
  { id: 'accessories', name: 'الإكسسوارات', icon: '💍' },
  { id: 'home', name: 'المنزل والمنزليات', icon: '🏠' },
  { id: 'appliances', name: 'الأجهزة المنزلية', icon: '⚡' },
  { id: 'beauty', name: 'الجمال والعناية', icon: '💄' },
  { id: 'books', name: 'الكتب والقرطاسية', icon: '📚' },
  { id: 'games', name: 'الألعاب', icon: '🎮' },
  { id: 'kids', name: 'الأطفال والأمهات', icon: '🧸' },
  { id: 'cars', name: 'السيارات والمركبات', icon: '🚗' },
  { id: 'sports', name: 'الرياضة واللياقة', icon: '🏋️' },
  { id: 'digital', name: 'المنتجات الرقمية', icon: '💻' },
  { id: 'offers', name: 'العروض والتخفيضات', icon: '🎁' }
];

// ============ المتغيرات العامة ============
let currentUser = null;
let currentPage = 'home';
let currentCart = JSON.parse(localStorage.getItem('zakros_cart') || '[]');
let isLoginMode = false;
let pendingFile = null;
let unsubMessages = null;

// ============ شاشة التحميل ============
let progress = 0;
const loadInt = setInterval(() => {
  progress += Math.random() * 6 + 2;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loadInt);
    setTimeout(() => {
      document.getElementById('loader').classList.add('fade-out');
      setTimeout(() => { 
        document.getElementById('loader').style.display = 'none';
        initAuth();
      }, 700);
    }, 300);
  }
  document.getElementById('progressFill').style.width = progress + '%';
  document.getElementById('progressText').textContent = Math.floor(progress) + '%';
}, 100);

// ============ Auth ============
function initAuth() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = user;
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        document.getElementById('pName').textContent = data.fullName || '';
        document.getElementById('pEmail').textContent = data.email || user.email;
        if (data.avatar) {
          document.getElementById('avatarDisplay').innerHTML = `<img src="${data.avatar}" alt="avatar">`;
        }
      }
      document.getElementById('welcomeScreen').classList.add('hidden');
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      renderAll();
      loadMessages();
    } else {
      document.getElementById('welcomeScreen').classList.remove('hidden');
      document.getElementById('app').classList.add('hidden');
    }
  });
}

window.openAuth = () => {
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
};

window.toggleAuthMode = () => {
  isLoginMode = !isLoginMode;
  document.getElementById('authModeText').textContent = isLoginMode ? 'إنشاء حساب' : 'تسجيل الدخول';
};

window.registerUser = async () => {
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('googleAcc').value.trim();
  const pass = document.getElementById('password').value.trim();
  const err = document.getElementById('authError');
  err.textContent = '';

  if (!isLoginMode && name.split(' ').length < 3) {
    err.textContent = 'أدخل الاسم الثلاثي كاملاً';
    return;
  }
  if (!email.includes('@')) { err.textContent = 'بريد غير صالح'; return; }
  if (pass.length < 6) { err.textContent = 'كلمة المرور 6 أحرف على الأقل'; return; }

  try {
    if (isLoginMode) {
      await signInWithEmailAndPassword(auth, email, pass);
    } else {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await setDoc(doc(db, 'users', cred.user.uid), {
        fullName: name, email: email, points: 0,
        createdAt: new Date().toISOString()
      });
    }
  } catch (e) {
    err.textContent = e.message.replace('Firebase: ', '');
  }
};

window.logout = async () => {
  if (confirm('هل تريد تسجيل الخروج؟')) {
    await signOut(auth);
    location.reload();
  }
};

// ============ Rendering ============
function renderAll() {
  renderHomeCategories();
  renderServices();
  renderStore();
}

function renderHomeCategories() {
  document.getElementById('homeCategories').innerHTML = CATEGORIES.map(c => `
    <div class="category-card" onclick="goTo('store')">
      <div class="cat-icon">${c.icon}</div>
      <div class="cat-name">${c.name}</div>
    </div>
  `).join('');
}

function renderServices() {
  document.getElementById('servicesGrid').innerHTML = SERVICES.map(s => `
    <div class="service-card" onclick="openService('${s.id}')">
      <img src="${s.img}" alt="${s.title}" onerror="this.style.display='none'">
      <h3>${s.title}</h3>
    </div>
  `).join('');
}

function renderStore() {
  document.getElementById('storeCategories').innerHTML = CATEGORIES.map(c => `
    <div class="category-card" onclick="filterCategory('${c.id}')">
      <div class="cat-icon">${c.icon}</div>
      <div class="cat-name">${c.name}</div>
    </div>
  `).join('');
  document.getElementById('productsGrid').innerHTML = `<p style="text-align:center;color:var(--text-muted)">اختر قسماً لعرض المنتجات</p>`;
}

// ============ Services Detail ============
window.openService = (id) => {
  const s = SERVICES.find(x => x.id === id);
  if (!s) return;
  document.getElementById('serviceDetailContent').innerHTML = `
    <img src="${s.banner}" style="width:100%;border-radius:20px;margin-bottom:20px" onerror="this.style.display='none'">
    <div class="glass-card" style="padding:30px">
      <h1 class="page-title">${s.title}</h1>
      <div style="white-space:pre-wrap; line-height:1.9; color:var(--text-muted)">${s.ad}</div>
      <p style="margin-top:20px;font-size:1.4rem;color:var(--gold);font-weight:700">💰 ${s.price}</p>
      <button class="btn-primary big" style="margin-top:20px" onclick="requestService('${s.title}')">📩 اطلب هذه الخدمة الآن</button>
    </div>
  `;
  goTo('service-detail');
};

// ============ طلب خدمة ============
window.requestService = async (serviceName) => {
  if (!currentUser) return alert('سجل الدخول أولاً');
  const msg = prompt('اكتب تفاصيل طلبك:');
  if (!msg) return;
  await addDoc(collection(db, 'messages'), {
    uid: currentUser.uid, email: currentUser.email,
    service: serviceName, text: msg,
    from: 'user', createdAt: new Date().toISOString()
  });
  alert('✅ تم إرسال طلبك للمدير');
  goTo('messages');
};

// ============ Chat ============
async function loadMessages() {
  if (!currentUser) return;
  const q = query(collection(db, 'messages'), where('uid', '==', currentUser.uid), orderBy('createdAt', 'asc'));
  const snap = await getDocs(q);
  const box = document.getElementById('chatMessages');
  box.innerHTML = '';
  if (snap.empty) {
    box.innerHTML = '<div class="msg admin">مرحباً بك! كيف يمكننا مساعدتك؟</div>';
  } else {
    snap.forEach(d => {
      const m = d.data();
      box.innerHTML += `<div class="msg ${m.from === 'user' ? 'user' : 'admin'}">
        ${m.text}
        ${m.fileUrl ? `<br><a href="${m.fileUrl}" target="_blank" style="color:var(--gold)">📎 مرفق</a>` : ''}
      </div>`;
    });
  }
  box.scrollTop = box.scrollHeight;
}

window.uploadChatFile = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return alert('الملف كبير جداً (الحد 5MB)');
  pendingFile = file;
  alert('✅ تم اختيار الملف، اضغط إرسال');
};

window.sendMessage = async () => {
  const text = document.getElementById('chatInput').value.trim();
  if (!text && !pendingFile) return;
  let fileUrl = '';
  if (pendingFile) {
    const storageRef = ref(storage, `messages/${currentUser.uid}/${Date.now()}_${pendingFile.name}`);
    await uploadBytes(storageRef, pendingFile);
    fileUrl = await getDownloadURL(storageRef);
  }
  await addDoc(collection(db, 'messages'), {
    uid: currentUser.uid, email: currentUser.email,
    text: text || '📎 ملف',
    fileUrl: fileUrl,
    from: 'user', createdAt: new Date().toISOString()
  });
  document.getElementById('chatInput').value = '';
  pendingFile = null;
  loadMessages();
};

// ============ Navigation ============
window.goTo = (page) => {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');
  currentPage = page;
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.toggleSidebar = () => {
  document.getElementById('sidebar').classList.toggle('open');
};

window.toggleTheme = () => {
  document.body.classList.toggle('light');
  const isLight = document.body.classList.contains('light');
  localStorage.setItem('zakros_theme', isLight ? 'light' : 'dark');
  document.getElementById('themeBtn').textContent = isLight ? '☀️' : '🌙';
};

if (localStorage.getItem('zakros_theme') === 'light') {
  document.body.classList.add('light');
  document.getElementById('themeBtn').textContent = '☀️';
}

// ============ Avatar ============
window.changeAvatar = async (e) => {
  const file = e.target.files[0];
  if (!file || !currentUser) return;
  const storageRef = ref(storage, `avatars/${currentUser.uid}`);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  await setDoc(doc(db, 'users', currentUser.uid), { avatar: url }, { merge: true });
  document.getElementById('avatarDisplay').innerHTML = `<img src="${url}" alt="avatar">`;
  alert('✅ تم تحديث الصورة');
};

// ============ المتجر والسلة ============
window.filterCategory = (catId) => {
  const cat = CATEGORIES.find(c => c.id === catId);
  // منتجات تجريبية - يمكن استبدالها بقاعدة البيانات
  const demoProducts = [
    { id: catId + '_1', name: 'منتج تجريبي 1', price: 25000, img: 'https://via.placeholder.com/300x200/5420C9/FFFFFF?text=' + encodeURIComponent(cat.name) },
    { id: catId + '_2', name: 'منتج تجريبي 2', price: 35000, img: 'https://via.placeholder.com/300x200/8B5CF6/FFFFFF?text=' + encodeURIComponent(cat.name) },
    { id: catId + '_3', name: 'منتج تجريبي 3', price: 45000, img: 'https://via.placeholder.com/300x200/FFC52E/16082F?text=' + encodeURIComponent(cat.name) }
  ];
  document.getElementById('productsGrid').innerHTML = demoProducts.map(p => `
    <div class="product-card" onclick="openProduct('${p.id}', '${p.name}', ${p.price}, '${p.img}')">
      <span class="product-badge">جديد</span>
      <img src="${p.img}" alt="${p.name}">
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="price">${p.price.toLocaleString()} د.ع</div>
      </div>
    </div>
  `).join('');
};

window.openProduct = (id, name, price, img) => {
  document.getElementById('productDetailContent').innerHTML = `
    <div class="glass-card" style="padding:30px">
      <img src="${img}" style="width:100%;border-radius:16px;margin-bottom:20px">
      <h1 class="page-title">${name}</h1>
      <p style="font-size:1.5rem;color:var(--gold);text-align:center;margin:15px 0">${price.toLocaleString()} د.ع</p>
      <button class="btn-primary big" onclick="addToCart('${id}','${name}',${price},'${img}')">🛒 أضف إلى السلة</button>
    </div>
  `;
  goTo('product-detail');
};

window.addToCart = (id, name, price, img) => {
  currentCart.push({ id, name, price, img, qty: 1 });
  localStorage.setItem('zakros_cart', JSON.stringify(currentCart));
  alert('✅ أضيف إلى السلة');
  renderCart();
};

function renderCart() {
  const box = document.getElementById('cartItems');
  if (!box) return;
  if (currentCart.length === 0) {
    box.innerHTML = '<p style="text-align:center;color:var(--text-muted)">السلة فارغة</p>';
    document.getElementById('cartTotal').textContent = '0';
    return;
  }
  box.innerHTML = currentCart.map((c, i) => `
    <div class="glass-card" style="padding:15px;margin-bottom:10px;display:flex;align-items:center;gap:15px">
      <img src="${c.img}" style="width:60px;height:60px;border-radius:10px;object-fit:cover">
      <div style="flex:1">
        <h3 style="font-size:.95rem">${c.name}</h3>
        <p style="color:var(--gold)">${c.price.toLocaleString()} د.ع</p>
      </div>
      <button class="icon-btn" onclick="removeFromCart(${i})">🗑</button>
    </div>
  `).join('');
  const total = currentCart.reduce((s, c) => s + c.price, 0);
  document.getElementById('cartTotal').textContent = total.toLocaleString();
}

window.removeFromCart = (i) => {
  currentCart.splice(i, 1);
  localStorage.setItem('zakros_cart', JSON.stringify(currentCart));
  renderCart();
};

window.checkout = () => {
  if (currentCart.length === 0) return alert('السلة فارغة');
  alert('✅ تم استلام طلبك! سيتم التواصل معك قريباً.');
  currentCart = [];
  localStorage.setItem('zakros_cart', '[]');
  renderCart();
};

renderCart();
