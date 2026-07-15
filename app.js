// Global data loaded via separate script tags in index.html

// ==========================================================================
// STATE MANAGEMENT & LOCAL STORAGE INITIALIZATION
// ==========================================================================
const STORAGE_KEYS = {
  SERVICES: 'neuromedia_services',
  PORTFOLIO: 'neuromedia_portfolio',
  REVIEWS: 'neuromedia_reviews',
  FAQS: 'neuromedia_faqs',
  ORDERS: 'neuromedia_orders',
  THEME: 'neuromedia_theme',
  LANG: 'neuromedia_lang'
};

// Seed LocalStorage with initial data if they don't exist
if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) {
  localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(initialServices));
}
if (!localStorage.getItem(STORAGE_KEYS.PORTFOLIO)) {
  localStorage.setItem(STORAGE_KEYS.PORTFOLIO, JSON.stringify(initialPortfolio));
}
if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(initialReviews));
}
if (!localStorage.getItem(STORAGE_KEYS.FAQS)) {
  localStorage.setItem(STORAGE_KEYS.FAQS, JSON.stringify(initialFAQs));
}
if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
}

const state = {
  lang: localStorage.getItem(STORAGE_KEYS.LANG) || 'kk',
  theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'dark',
  activePage: 'home', // 'home' | 'dashboard' | 'cms'
  services: JSON.parse(localStorage.getItem(STORAGE_KEYS.SERVICES)),
  portfolio: JSON.parse(localStorage.getItem(STORAGE_KEYS.PORTFOLIO)),
  reviews: JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS)),
  faqs: JSON.parse(localStorage.getItem(STORAGE_KEYS.FAQS)),
  orders: JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)),
  
  // UX State
  activeFilter: 'all',
  trackingCode: '',
  selectedServiceModal: null, // service object when showing details
  currentReviewIndex: 0,
  chatOpen: false,
  chatbotHistory: [],
  mobileMenuOpen: false,
  
  // CMS State
  cmsUnlocked: false,
  cmsActiveTab: 'portfolio', // 'portfolio' | 'services' | 'orders'
  cmsEditingItem: null, // item object when editing
  cmsEditingType: '', // 'portfolio' | 'service'
  
  // Order Wizard State
  orderStep: 1,
  orderFormData: {
    name: '',
    phone: '',
    email: '',
    service: '',
    description: '',
    files: [], // Array of base64 data URLs for previews
    tier: 'professional', // starter | professional | premium
  },
  checkoutModalOpen: false,
  checkoutProcessing: false
};

// Helper for translations
function t(key) {
  return translations[state.lang][key] || key;
}

// Helper to get localized string from an object: {en: "Text", ru: "Текст"}
function getLocalized(obj) {
  if (!obj) return '';
  return obj[state.lang] || obj['en'] || '';
}

// Update local storage values helper
function updateStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ==========================================================================
// THEME & LANG SWITCHING SERVICES
// ==========================================================================
function initTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
  document.documentElement.setAttribute('data-theme', state.theme);
  renderApp();
}

function setLanguage(langCode) {
  state.lang = langCode;
  localStorage.setItem(STORAGE_KEYS.LANG, langCode);
  renderApp();
}

// ==========================================================================
// APP NAVIGATION UTILITIES
// ==========================================================================
function navigateTo(pageId) {
  state.activePage = pageId;
  state.mobileMenuOpen = false;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Close dropdown lists when clicking outside
window.addEventListener('click', (e) => {
  const langSelector = document.querySelector('.lang-selector');
  if (langSelector && !langSelector.contains(e.target)) {
    const dropdown = document.querySelector('.lang-dropdown');
    if (dropdown) dropdown.classList.remove('show');
  }
});

// Window Scroll effect for header
window.addEventListener('scroll', () => {
  const header = document.querySelector('header');
  if (header) {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
});

// ==========================================================================
// BEFORE/AFTER SLIDER HANDLERS
// ==========================================================================
let isSliderSliding = false;
function initSliderDrag() {
  const container = document.querySelector('.slider-container');
  if (!container) return;
  
  const handle = container.querySelector('.slider-handle');
  const beforeImg = container.querySelector('.slider-img-before');
  
  const slideMove = (clientX) => {
    const rect = container.getBoundingClientRect();
    let pos = ((clientX - rect.left) / rect.width) * 100;
    if (pos < 0) pos = 0;
    if (pos > 100) pos = 100;
    handle.style.left = `${pos}%`;
    beforeImg.style.clipPath = `polygon(0 0, ${pos}% 0, ${pos}% 100%, 0 100%)`;
  };

  const startDrag = () => { isSliderSliding = true; };
  const stopDrag = () => { isSliderSliding = false; };
  
  handle.addEventListener('mousedown', startDrag);
  window.addEventListener('mouseup', stopDrag);
  window.addEventListener('mousemove', (e) => {
    if (isSliderSliding) slideMove(e.clientX);
  });

  handle.addEventListener('touchstart', startDrag);
  window.addEventListener('touchend', stopDrag);
  window.addEventListener('touchmove', (e) => {
    if (isSliderSliding) slideMove(e.touches[0].clientX);
  });
}

// ==========================================================================
// TESTIMONIAL CAROUSEL HANDLERS
// ==========================================================================
function moveCarousel(direction) {
  const length = state.reviews.length;
  if (direction === 'next') {
    state.currentReviewIndex = (state.currentReviewIndex + 1) % length;
  } else {
    state.currentReviewIndex = (state.currentReviewIndex - 1 + length) % length;
  }
  updateCarouselVisuals();
}

function setCarouselIndex(index) {
  state.currentReviewIndex = index;
  updateCarouselVisuals();
}

function updateCarouselVisuals() {
  const track = document.querySelector('.testimonial-track');
  if (track) {
    track.style.transform = `translateX(-${state.currentReviewIndex * 100}%)`;
  }
  
  const dots = document.querySelectorAll('.carousel-dot');
  dots.forEach((dot, idx) => {
    if (idx === state.currentReviewIndex) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

// ==========================================================================
// ORDER FORM STEP HANDLERS & SIMULATED CARD PAYMENT
// ==========================================================================
function setOrderStep(step) {
  if (step === 2) {
    // Validate Step 1
    const name = document.getElementById('order_name').value.trim();
    const phone = document.getElementById('order_phone').value.trim();
    const email = document.getElementById('order_email').value.trim();
    const service = document.getElementById('order_service').value;
    
    if (!name || !phone || !email || !service) {
      alert(state.lang === 'ru' ? 'Пожалуйста, заполните все поля!' : 
            state.lang === 'kk' ? 'Барлық өрістерді толтырыңыз!' : 
            'Please fill all required fields!');
      return;
    }
    
    state.orderFormData.name = name;
    state.orderFormData.phone = phone;
    state.orderFormData.email = email;
    state.orderFormData.service = service;
  }
  
  if (step === 3) {
    // Collect Step 2 description
    const desc = document.getElementById('order_desc').value.trim();
    state.orderFormData.description = desc;
  }

  state.orderStep = step;
  renderApp();
}

// Handle Order Image uploading (Simulates base64 storage for visual display)
function handleOrderImageUpload(files) {
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file.type.match('image.*')) continue;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      state.orderFormData.files.push(e.target.result);
      renderApp();
    };
    reader.readAsDataURL(file);
  }
}

function removeUploadedFile(index) {
  state.orderFormData.files.splice(index, 1);
  renderApp();
}

// Direct Checkout Triggered from Pricing Cards
function triggerTierCheckout(tierName) {
  state.orderFormData.tier = tierName;
  navigateTo('home');
  // Scroll to Order form section
  setTimeout(() => {
    const orderSection = document.getElementById('order');
    if (orderSection) {
      orderSection.scrollIntoView({ behavior: 'smooth' });
    }
  }, 100);
}

// Submit Booking Wizard -> Triggers Card Modal Checkout
function proceedToSecurePayment(e) {
  e.preventDefault();
  state.checkoutModalOpen = true;
  renderApp();
}

function processCardPayment(e) {
  e.preventDefault();
  state.checkoutProcessing = true;
  renderApp();
  
  // Simulate banking verify gateway delay
  setTimeout(() => {
    const trackingCode = 'NM-' + Math.floor(10000000 + Math.random() * 90000000);
    const selectedServiceObj = state.services.find(s => s.id === state.orderFormData.service);
    const serviceName = selectedServiceObj ? getLocalized(selectedServiceObj.title) : state.orderFormData.service;
    
    const newOrder = {
      id: trackingCode,
      clientName: state.orderFormData.name,
      clientPhone: state.orderFormData.phone,
      clientEmail: state.orderFormData.email,
      serviceId: state.orderFormData.service,
      serviceName: serviceName,
      tier: state.orderFormData.tier,
      description: state.orderFormData.description,
      filesUploaded: state.orderFormData.files,
      status: 'created', // created, processing, generating, polishing, completed
      paymentStatus: 'paid',
      createdAt: new Date().toLocaleDateString(state.lang === 'ru' ? 'ru-RU' : state.lang === 'kk' ? 'kk-KK' : 'en-US'),
      deliverableFiles: []
    };
    
    state.orders.push(newOrder);
    updateStorage(STORAGE_KEYS.ORDERS, state.orders);
    
    state.checkoutProcessing = false;
    state.checkoutModalOpen = false;
    state.orderStep = 4; // Display order receipt & tracking code!
    state.trackingCode = trackingCode; // Preset dashboard search field
    
    // Clear form state
    state.orderFormData = {
      name: '',
      phone: '',
      email: '',
      service: '',
      description: '',
      files: [],
      tier: 'professional'
    };
    
    renderApp();
  }, 2500);
}

// ==========================================================================
// CLIENT TRACKER DASHBOARD HANDLERS
// ==========================================================================
function trackOrderSearch(code) {
  state.trackingCode = code.trim();
  renderApp();
}

// ==========================================================================
// CMS DATA MANAGEMENT PANEL HANDLERS
// ==========================================================================
function handleCmsLogin(e) {
  e.preventDefault();
  const passInput = document.getElementById('cms_password').value;
  if (passInput === 'admin') {
    state.cmsUnlocked = true;
  } else {
    alert(state.lang === 'ru' ? 'Неверный пароль!' : state.lang === 'kk' ? 'Қате құпия сөз!' : 'Incorrect password!');
  }
  renderApp();
}

function toggleCmsTab(tabId) {
  state.cmsActiveTab = tabId;
  renderApp();
}

function openCmsAddModal(type) {
  state.cmsEditingType = type;
  state.cmsEditingItem = {
    title: { en: '', ru: '', kk: '' },
    desc: { en: '', ru: '', kk: '' },
    category: 'photos', // for portfolio
    img: '', // for portfolio URL
    price: '', // for services
    icon: 'camera' // for services icon
  };
  renderApp();
}

function openCmsEditModal(type, item) {
  state.cmsEditingType = type;
  state.cmsEditingItem = JSON.parse(JSON.stringify(item)); // Deep copy
  renderApp();
}

function closeCmsEditor() {
  state.cmsEditingItem = null;
  state.cmsEditingType = '';
  renderApp();
}

function saveCmsItem(e) {
  e.preventDefault();
  const type = state.cmsEditingType;
  const item = state.cmsEditingItem;
  
  if (type === 'portfolio') {
    // Add validation
    if (!item.title.en || !item.img) {
      alert('English title and image URL are required!');
      return;
    }
    
    if (item.id) {
      // Edit
      state.portfolio = state.portfolio.map(p => p.id === item.id ? item : p);
    } else {
      // Create
      item.id = Date.now();
      state.portfolio.push(item);
    }
    updateStorage(STORAGE_KEYS.PORTFOLIO, state.portfolio);
  } else if (type === 'service') {
    // Add validation
    if (!item.id || !item.title.en || !item.price) {
      alert('Service ID code, English Title and Price tag are required!');
      return;
    }
    
    const existingIndex = state.services.findIndex(s => s.id === item.id);
    if (existingIndex > -1 && !state.cmsEditingItem.isEditMode) {
      // Check ID conflict on new creation
      alert('Service ID already exists!');
      return;
    }
    
    if (existingIndex > -1) {
      state.services[existingIndex] = item;
    } else {
      state.services.push(item);
    }
    updateStorage(STORAGE_KEYS.SERVICES, state.services);
  } else if (type === 'order') {
    // Save order changes
    state.orders = state.orders.map(o => o.id === item.id ? item : o);
    updateStorage(STORAGE_KEYS.ORDERS, state.orders);
  }
  
  closeCmsEditor();
  renderApp();
}

function deleteCmsItem(type, itemId) {
  const confirmed = confirm(state.lang === 'ru' ? 'Вы уверены, что хотите удалить этот элемент?' : 
                            state.lang === 'kk' ? 'Бұл элементті өшіргіңіз келетініне сенімдісіз бе?' : 
                            'Are you sure you want to delete this item?');
  if (!confirmed) return;
  
  if (type === 'portfolio') {
    state.portfolio = state.portfolio.filter(p => p.id !== itemId);
    updateStorage(STORAGE_KEYS.PORTFOLIO, state.portfolio);
  } else if (type === 'service') {
    state.services = state.services.filter(s => s.id !== itemId);
    updateStorage(STORAGE_KEYS.SERVICES, state.services);
  }
  renderApp();
}

// Add simulated AI outputs to orders in CMS for dashboard preview
function simulateAiDeliverableAddition(orderId) {
  const sampleImages = [
    'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80'
  ];
  
  state.orders = state.orders.map(o => {
    if (o.id === orderId) {
      o.deliverableFiles = sampleImages;
      o.status = 'completed'; // auto transition status to complete
    }
    return o;
  });
  updateStorage(STORAGE_KEYS.ORDERS, state.orders);
  renderApp();
}

// ==========================================================================
// FLOATING AI CHATBOT LOGIC
// ==========================================================================
function sendChatMessage() {
  const input = document.getElementById('chat_input');
  if (!input) return;
  const userText = input.value.trim();
  if (!userText) return;
  
  state.chatbotHistory.push({ sender: 'user', text: userText });
  input.value = '';
  renderChatbotHistory();
  
  // Scroll to bottom
  const container = document.getElementById('chat_messages');
  if (container) setTimeout(() => { container.scrollTop = container.scrollHeight; }, 50);

  // Generate automated agent responses
  setTimeout(() => {
    let agentText = '';
    const textLower = userText.toLowerCase();
    
    // Check if tracking code was provided
    const matchCode = userText.match(/NM-\d{8}/i);
    
    if (matchCode) {
      const code = matchCode[0].toUpperCase();
      const order = state.orders.find(o => o.id === code);
      if (order) {
        let statusStr = '';
        if (order.status === 'created') statusStr = t('dbStatusCreated');
        else if (order.status === 'processing') statusStr = t('dbStatusProcessing');
        else if (order.status === 'generating') statusStr = t('dbStatusGenerating');
        else if (order.status === 'polishing') statusStr = t('dbStatusPolishing');
        else if (order.status === 'completed') statusStr = t('dbStatusCompleted');
        
        agentText = state.lang === 'ru' 
          ? `Я нашел ваш заказ ${code}. Его текущий статус: **${statusStr}**. Оплата: **${order.paymentStatus === 'paid' ? t('dbPaymentPaid') : t('dbPaymentPending')}**.`
          : state.lang === 'kk'
          ? `Мен сіздің ${code} тапсырысыңызды таптым. Ағымдағы күйі: **${statusStr}**. Төлем күйі: **${order.paymentStatus === 'paid' ? t('dbPaymentPaid') : t('dbPaymentPending')}**.`
          : `I have found your order ${code}. Its current status is: **${statusStr}**. Payment: **${order.paymentStatus === 'paid' ? t('t.dbPaymentPaid') : t('dbPaymentPending')}**.`;
      } else {
        agentText = state.lang === 'ru'
          ? `Извините, заказ с номером ${code} не найден в нашей базе данных.`
          : state.lang === 'kk'
          ? `Кешіріңіз, біздің жүйеден ${code} нөмірлі тапсырыс табылмады.`
          : `Sorry, order ${code} could not be found in our database.`;
      }
    } else if (textLower.includes('portfolio') || textLower.includes('портофолио' /* typo */) || textLower.includes('портфолио') || textLower.includes('жұмыс')) {
      agentText = state.lang === 'ru'
        ? `В нашем портфолио представлены 5 разделов, включая AI Фотосессии, Предметную съемку и видео-креативы. Вы можете перейти в раздел "Портфолио" в верхнем меню, чтобы ознакомиться с ними.`
        : state.lang === 'kk'
        ? `Біздің портфолиода AI фотосессиялар, заттық түсірілім және бейне-креативтер кіретін 5 бөлім бар. Көру үшін жоғарғы мәзірдегі "Портфолио" бөліміне өте аласыз.`
        : `Our portfolio showcases 5 key categories, including AI Photoshoots, Product Photography, and cinematic video loops. Select the "Portfolio" tab in the header to view our items.`;
    } else if (textLower.includes('price') || textLower.includes('цена') || textLower.includes('тариф') || textLower.includes('баға')) {
      agentText = state.lang === 'ru'
        ? `Мы предлагаем 3 тарифных плана: Starter ($299), Professional ($599) и Premium ($999). Ознакомьтесь с подробными функциями в разделе "Цены" на главной странице.`
        : state.lang === 'kk'
        ? `Біз 3 тарифтік жоспарды ұсынамыз: Starter ($299), Professional ($599) және Premium ($999). Толық мүмкіндіктерді басты беттегі "Бағалар" бөлімінен көре аласыз.`
        : `We support 3 primary plans: Starter ($299), Professional ($599), and Premium ($999). You can review details in the "Pricing" tier section.`;
    } else if (textLower.includes('contact') || textLower.includes('контакт') || textLower.includes('связа') || textLower.includes('телефон') || textLower.includes('байланыс')) {
      agentText = state.lang === 'ru'
        ? `Вы можете связаться с нами по почте agency@neuromedia.ai или напрямую в мессенджерах WhatsApp (+7 701 555 1234) и Telegram (@neuromedia_ai).`
        : state.lang === 'kk'
        ? `Бізбен agency@neuromedia.ai поштасы немесе тікелей WhatsApp (+7 701 555 1234) және Telegram (@neuromedia_ai) мессенджерлері арқылы байланыса аласыз.`
        : `You can reach out directly via email at agency@neuromedia.ai or via our quick social chat buttons for WhatsApp (+7 701 555 1234) and Telegram (@neuromedia_ai).`;
    } else {
      agentText = state.lang === 'ru'
        ? `Спасибо за ваш вопрос. Мы в NeuroMedia создаем уникальные коммерческие медиа с помощью искусственного интеллекта. Вы можете заказать фотосессию, видео или предметный рендер в форме заказа ниже.`
        : state.lang === 'kk'
        ? `Сұрағыңызға рақмет. Біз NeuroMedia-да жасанды интеллект көмегімен бірегей коммерциялық медиа жасаймыз. Тапсырысты төмендегі тапсырыс формасы арқылы бере аласыз.`
        : `Thank you for your message. At NeuroMedia, we craft custom, high-end commercial media utilizing AI pipelines. You can choose a service and submit an order directly using the form below.`;
    }
    
    state.chatbotHistory.push({ sender: 'agent', text: agentText });
    renderChatbotHistory();
    if (container) setTimeout(() => { container.scrollTop = container.scrollHeight; }, 50);
  }, 1000);
}

function renderChatbotHistory() {
  const container = document.getElementById('chat_messages');
  if (!container) return;
  
  if (state.chatbotHistory.length === 0) {
    state.chatbotHistory.push({ sender: 'agent', text: t('chatWelcome') });
  }
  
  container.innerHTML = state.chatbotHistory.map(msg => `
    <div class="chat-msg ${msg.sender === 'user' ? 'sent' : 'received'}">
      ${msg.text}
    </div>
  `).join('');
}

// Quick suggestions buttons in chat
function sendChatSuggestion(text) {
  const input = document.getElementById('chat_input');
  if (input) {
    input.value = text;
    sendChatMessage();
  }
}

// ==========================================================================
// GRAPHICAL COMPONENT RENDER SECTIONS
// ==========================================================================

function renderHeaderHTML() {
  const isHomeActive = state.activePage === 'home';
  const isDbActive = state.activePage === 'dashboard';
  const isCmsActive = state.activePage === 'cms';
  
  const adminLinks = state.cmsUnlocked ? `
    <a href="#" class="nav-link ${isDbActive ? 'active' : ''}" id="nav_btn_db">${t('navDashboard')}</a>
    <a href="#" class="nav-link ${isCmsActive ? 'active' : ''}" id="nav_btn_cms">${t('navCMS')}</a>
  ` : '';
  
  return `
    <header class="${window.scrollY > 50 ? 'scrolled' : ''}">
      <div class="container">
        <a href="#" class="logo" id="header_logo_btn">
          NEUROMEDIA
          <div class="logo-dot"></div>
        </a>
        
        <nav class="${state.mobileMenuOpen ? 'open' : ''}">
          <a href="#" class="nav-link ${isHomeActive ? 'active' : ''}" id="nav_btn_home">${t('navHome')}</a>
          <a href="#services" class="nav-link">${t('navServices')}</a>
          <a href="#portfolio" class="nav-link">${t('navPortfolio')}</a>
          <a href="#pricing" class="nav-link">${t('navPricing')}</a>
          ${adminLinks}
        </nav>
        
        <div class="nav-actions">
          <!-- Theme Switcher Toggle -->
          <button class="theme-toggle" id="theme_toggle_btn">
            <ion-icon name="${state.theme === 'light' ? 'moon-outline' : 'sunny-outline'}"></ion-icon>
          </button>
          
          <!-- Language Dropdown Selector -->
          <div class="lang-selector">
            <button class="lang-btn" id="lang_dropdown_btn">
              ${state.lang} <ion-icon name="chevron-down-outline"></ion-icon>
            </button>
            <div class="lang-dropdown">
              <button class="lang-opt ${state.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
              <button class="lang-opt ${state.lang === 'ru' ? 'active' : ''}" data-lang="ru">RU</button>
              <button class="lang-opt ${state.lang === 'kk' ? 'active' : ''}" data-lang="kk">KK</button>
            </div>
          </div>
          
          <!-- Mobile Menu Trigger -->
          <button class="mobile-nav-toggle" id="mobile_menu_toggle">
            <ion-icon name="${state.mobileMenuOpen ? 'close-outline' : 'menu-outline'}"></ion-icon>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderHeroHTML() {
  return `
    <section class="hero">
      <div class="container">
        <div class="hero-grid">
          <!-- Left side content -->
          <div class="hero-left">
            <div class="hero-badge">
              <ion-icon name="sparkles-outline"></ion-icon>
              Futuristic AI Creative Agency
            </div>
            <h1 class="hero-title">
              <span>${t('heroTitle')}</span>
            </h1>
            <p class="hero-sub">${t('heroSub')}</p>
            <div class="hero-actions">
              <a href="#order" class="btn btn-primary">
                ${t('btnOrderNow')}
                <ion-icon name="arrow-forward-outline" class="btn-icon"></ion-icon>
              </a>
              <a href="#portfolio" class="btn btn-secondary">${t('btnViewPortfolio')}</a>
            </div>
          </div>
          
          <!-- Right side visual showcase -->
          <div class="hero-right">
            <div class="hero-showcase">
              <div class="showcase-frame frame-main">
                <img src="https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80" alt="Cosmetic Concept">
              </div>
              <div class="showcase-frame frame-top">
                <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80" alt="Obsidian Watch">
              </div>
              <div class="showcase-frame frame-bottom">
                <img src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80" alt="Eco Skincare">
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderStatsHTML() {
  return `
    <section class="stats">
      <div class="container">
        <div class="stats-grid">
          <div class="stats-card">
            <div class="stats-num">500+</div>
            <div class="stats-label">${t('statsProjects')}</div>
          </div>
          <div class="stats-card">
            <div class="stats-num">250+</div>
            <div class="stats-label">${t('statsClients')}</div>
          </div>
          <div class="stats-card">
            <div class="stats-num">99%</div>
            <div class="stats-label">${t('statsSatisfaction')}</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderServicesHTML() {
  const cards = state.services.map(service => `
    <div class="service-card glass-card" data-service-id="${service.id}">
      <div class="service-icon-box">
        <ion-icon name="${service.icon}-outline"></ion-icon>
      </div>
      <h3 class="service-card-title">${getLocalized(service.title)}</h3>
      <p class="service-card-desc">${getLocalized(service.desc)}</p>
      
      <div class="service-card-footer">
        <span class="service-price">${service.price}</span>
        <span class="service-learn-more">
          Learn More
          <ion-icon name="chevron-forward-outline"></ion-icon>
        </span>
      </div>
    </div>
  `).join('');

  return `
    <section id="services">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navServices')}</span>
          <h2 class="section-title">${t('servicesTitle')}</h2>
          <p class="section-sub">${t('servicesSub')}</p>
        </div>
        
        <div class="services-grid">
          ${cards}
        </div>
      </div>
    </section>
  `;
}

function renderBeforeAfterHTML() {
  return `
    <section id="before-after" style="background: var(--bg-secondary);">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">Comparison</span>
          <h2 class="section-title">${t('beforeAfterTitle')}</h2>
          <p class="section-sub">${t('beforeAfterSub')}</p>
        </div>
        
        <div class="before-after-wrapper">
          <div class="slider-container">
            <!-- Before Side -->
            <img class="slider-img slider-img-before" src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80" alt="Draft raw photography">
            <span class="slider-label slider-label-before">Draft Concept</span>
            
            <!-- After Side -->
            <img class="slider-img slider-img-after" src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=80" alt="AI commercial render">
            <span class="slider-label slider-label-after">NeuroMedia AI Output</span>
            
            <!-- Handle bar -->
            <div class="slider-handle">
              <div class="slider-button">
                <ion-icon name="swap-horizontal-outline"></ion-icon>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderPortfolioHTML() {
  const activeCat = state.activeFilter;
  
  const filterButtons = ['all', 'photos', 'videos', 'product', 'invitations', 'branding'].map(cat => `
    <button class="filter-btn ${activeCat === cat ? 'active' : ''}" data-filter="${cat}">
      ${t('filter' + cat.charAt(0).toUpperCase() + cat.slice(1))}
    </button>
  `).join('');
  
  const filteredItems = activeCat === 'all' 
    ? state.portfolio 
    : state.portfolio.filter(p => p.category === activeCat);
    
  const gridItems = filteredItems.map(item => `
    <div class="portfolio-item" data-portfolio-id="${item.id}">
      <div class="portfolio-img-box">
        <img class="portfolio-img" src="${item.img}" alt="${getLocalized(item.title)}">
      </div>
      <div class="portfolio-overlay">
        <span class="portfolio-cat">${t('filter' + item.category.charAt(0).toUpperCase() + item.category.slice(1))}</span>
        <h4 class="portfolio-item-title">${getLocalized(item.title)}</h4>
        <p class="portfolio-item-desc">${getLocalized(item.desc)}</p>
      </div>
    </div>
  `).join('');

  return `
    <section id="portfolio">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navPortfolio')}</span>
          <h2 class="section-title">${t('portfolioTitle')}</h2>
          <p class="section-sub">${t('portfolioSub')}</p>
        </div>
        
        <div class="portfolio-filters">
          ${filterButtons}
        </div>
        
        <div class="portfolio-grid">
          ${gridItems}
        </div>
      </div>
    </section>
  `;
}

function renderPricingHTML() {
  const isStarterSelected = state.orderFormData.tier === 'starter';
  const isProfSelected = state.orderFormData.tier === 'professional';
  const isPremSelected = state.orderFormData.tier === 'premium';
  
  return `
    <section id="pricing">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navPricing')}</span>
          <h2 class="section-title">${t('pricingTitle')}</h2>
          <p class="section-sub">${t('pricingSub')}</p>
        </div>
        
        <div class="pricing-grid">
          <!-- Starter Tier -->
          <div class="pricing-card glass-card ${isStarterSelected ? 'popular' : ''}">
            <span class="pricing-tier">Starter</span>
            <div class="pricing-price">$299 <span>/ project</span></div>
            <p class="pricing-desc">Perfect for small brands looking to start experimenting with visual commercial graphics.</p>
            <ul class="pricing-features">
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                5 AI-Generated Photo Renders
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                2 Revisions included
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                72 Hour standard delivery
              </li>
              <li class="pricing-feature-item muted">
                <ion-icon name="close-circle-sharp" class="pricing-feature-icon"></ion-icon>
                Cinematic video clips
              </li>
              <li class="pricing-feature-item muted">
                <ion-icon name="close-circle-sharp" class="pricing-feature-icon"></ion-icon>
                1-on-1 strategic calls
              </li>
            </ul>
            <button class="btn btn-secondary select-tier-btn" data-tier="starter">Choose Starter</button>
          </div>
          
          <!-- Professional Tier -->
          <div class="pricing-card glass-card popular">
            <div class="pricing-badge">Best Choice</div>
            <span class="pricing-tier">Professional</span>
            <div class="pricing-price">$599 <span>/ project</span></div>
            <p class="pricing-desc">High-end product photoshoot and luxury video clips designed for active advertising campaigns.</p>
            <ul class="pricing-features">
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                15 AI-Generated Photo Renders
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                2 Cinematic Commercial Video Clips
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                5 Revisions included
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                48 Hour fast-track delivery
              </li>
              <li class="pricing-feature-item muted">
                <ion-icon name="close-circle-sharp" class="pricing-feature-icon"></ion-icon>
                Dedicated support channels
              </li>
            </ul>
            <button class="btn btn-primary select-tier-btn" data-tier="professional">Choose Professional</button>
          </div>
          
          <!-- Premium Tier -->
          <div class="pricing-card glass-card ${isPremSelected ? 'popular' : ''}">
            <span class="pricing-tier">Premium</span>
            <div class="pricing-price">$999 <span>/ project</span></div>
            <p class="pricing-desc">The ultimate creative suite featuring bespoke brand assets, video elements, and consultation pipelines.</p>
            <ul class="pricing-features">
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                Unlimited AI photoshoots
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                5 Cinematic commercial video loops
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                Bespoke Luxury Invitations
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                24 Hour priority delivery
              </li>
              <li class="pricing-feature-item">
                <ion-icon name="checkmark-circle-sharp" class="pricing-feature-icon"></ion-icon>
                2 Hours AI Consultation & Strategy
              </li>
            </ul>
            <button class="btn btn-secondary select-tier-btn" data-tier="premium">Choose Premium</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderOrderFormHTML() {
  const step = state.orderStep;
  const data = state.orderFormData;
  
  let stepContentHTML = '';
  
  if (step === 1) {
    const serviceOptions = state.services.map(s => `
      <option value="${s.id}" ${data.service === s.id ? 'selected' : ''}>${getLocalized(s.title)}</option>
    `).join('');
    
    stepContentHTML = `
      <div class="order-step-content active">
        <div class="form-group">
          <label class="form-label">${t('orderName')} *</label>
          <input type="text" id="order_name" class="form-input" value="${data.name}" placeholder="John Doe" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${t('orderPhone')} *</label>
            <input type="tel" id="order_phone" class="form-input" value="${data.phone}" placeholder="+7 701 555 1234" required>
          </div>
          <div class="form-group">
            <label class="form-label">${t('orderEmail')} *</label>
            <input type="email" id="order_email" class="form-input" value="${data.email}" placeholder="john@example.com" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('orderServiceSelect')} *</label>
          <select id="order_service" class="form-input" required>
            <option value="" disabled ${!data.service ? 'selected' : ''}>-- Choose Service --</option>
            ${serviceOptions}
          </select>
        </div>
        <div class="order-controls">
          <div></div> <!-- Empty left spacer -->
          <button type="button" class="btn btn-primary" id="step1_next_btn">
            Next Step
            <ion-icon name="chevron-forward-outline"></ion-icon>
          </button>
        </div>
      </div>
    `;
  } else if (step === 2) {
    const previewCards = data.files.map((fileBase64, index) => `
      <div class="file-preview-card">
        <img class="file-preview-img" src="${fileBase64}">
        <span class="file-preview-remove" data-index="${index}"><ion-icon name="close"></ion-icon></span>
      </div>
    `).join('');

    stepContentHTML = `
      <div class="order-step-content active">
        <div class="form-group">
          <label class="form-label">${t('orderUpload')}</label>
          <div class="file-dropzone" id="file_dropzone_target">
            <ion-icon name="cloud-upload-outline" class="dropzone-icon"></ion-icon>
            <div class="dropzone-text">${t('orderUploadDesc')}</div>
            <div class="dropzone-sub">Upload image files (JPEG, PNG). Files are saved locally.</div>
            <input type="file" id="file_input_element" multiple style="display: none;" accept="image/*">
          </div>
          <div class="file-list">
            ${previewCards}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('orderDesc')}</label>
          <textarea id="order_desc" class="form-input" rows="4" placeholder="${t('orderDescPlaceholder')}">${data.description}</textarea>
        </div>
        
        <div class="order-controls">
          <button type="button" class="btn btn-secondary" id="step2_back_btn">
            <ion-icon name="chevron-back-outline"></ion-icon>
            Back
          </button>
          <button type="button" class="btn btn-primary" id="step2_next_btn">
            Confirm Order Details
            <ion-icon name="chevron-forward-outline"></ion-icon>
          </button>
        </div>
      </div>
    `;
  } else if (step === 3) {
    const selectedServiceObj = state.services.find(s => s.id === data.service);
    const serviceName = selectedServiceObj ? getLocalized(selectedServiceObj.title) : data.service;
    
    // Estimate pricing
    let finalCost = selectedServiceObj ? selectedServiceObj.price : 'Custom';
    if (data.tier === 'starter') finalCost = '$299';
    else if (data.tier === 'premium') finalCost = '$999';
    else if (data.tier === 'professional') finalCost = '$599';
    
    stepContentHTML = `
      <div class="order-step-content active">
        <div class="glass-card" style="margin-bottom: 24px; padding: 24px;">
          <h4 style="margin-bottom: 16px; font-family: var(--font-title); font-size: 18px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">
            Order Summary
          </h4>
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; font-size: 14px;">
            <div>
              <span style="color: var(--text-muted);">Client Name:</span>
              <p style="font-weight: 600; margin-top: 4px; color: var(--text-primary);">${data.name}</p>
            </div>
            <div>
              <span style="color: var(--text-muted);">Contact Email:</span>
              <p style="font-weight: 600; margin-top: 4px; color: var(--text-primary);">${data.email}</p>
            </div>
            <div>
              <span style="color: var(--text-muted);">Selected Service:</span>
              <p style="font-weight: 600; margin-top: 4px; color: var(--text-primary);">${serviceName}</p>
            </div>
            <div>
              <span style="color: var(--text-muted);">Pricing Tier:</span>
              <p style="font-weight: 600; margin-top: 4px; color: var(--accent-blue); text-transform: uppercase;">${data.tier} (${finalCost})</p>
            </div>
          </div>
          
          ${data.description ? `
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border-color); font-size: 14px;">
              <span style="color: var(--text-muted);">Creative Instructions:</span>
              <p style="color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">${data.description}</p>
            </div>
          ` : ''}
          
          ${data.files.length > 0 ? `
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border-color);">
              <span style="color: var(--text-muted); font-size: 14px;">Product Files (${data.files.length}):</span>
              <div class="file-list" style="margin-top: 8px;">
                ${data.files.map(file => `<div class="file-preview-card"><img class="file-preview-img" src="${file}"></div>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>
        
        <form id="order_payment_form">
          <button type="submit" class="btn btn-primary" style="width: 100%; height: 54px;">
            <ion-icon name="shield-checkmark-outline" style="font-size: 20px;"></ion-icon>
            Proceed to Secure Payment Gateway (${finalCost})
          </button>
        </form>
        
        <div class="order-controls">
          <button type="button" class="btn btn-secondary" id="step3_back_btn">
            <ion-icon name="chevron-back-outline"></ion-icon>
            Modify Details
          </button>
          <div></div>
        </div>
      </div>
    `;
  } else if (step === 4) {
    stepContentHTML = `
      <div class="order-step-content active">
        <div class="order-success-card glass-card">
          <div class="success-icon">
            <ion-icon name="checkmark"></ion-icon>
          </div>
          <h3 style="font-family: var(--font-title); font-size: 24px; font-weight: 700; margin-bottom: 8px;">
            ${t('orderSuccess')}
          </h3>
          <p style="color: var(--text-secondary); font-size: 15px; max-width: 500px; margin: 0 auto 24px auto;">
            ${t('orderSuccessDesc')}
          </p>
          
          <div class="success-code-box">
            <span id="created_order_code">${state.trackingCode}</span>
            <button class="success-copy-btn" id="copy_tracking_code_btn" title="${t('orderSuccessCopy')}">
              <ion-icon name="copy-outline"></ion-icon>
            </button>
          </div>
          
          <div style="display: flex; gap: 12px; justify-content: center; max-width: 450px; margin: 32px auto 0 auto; flex-wrap: wrap;">
            <button class="btn btn-primary" id="success_dashboard_btn" style="flex: 1; min-width: 180px;">
              <ion-icon name="speedometer-outline"></ion-icon>
              Go to Dashboard
            </button>
            <button class="btn btn-secondary" id="success_new_order_btn" style="flex: 1; min-width: 180px;">
              Create Another Project
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <section id="order" class="order-section">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">Booking Engine</span>
          <h2 class="section-title">${t('orderTitle')}</h2>
          <p class="section-sub">${t('orderSub')}</p>
        </div>
        
        <div class="order-wrapper">
          <div class="order-steps">
            <div class="order-step-item ${step >= 1 ? (step === 1 ? 'active' : 'completed') : ''}">
              <div class="order-step-num">1</div>
              <span class="order-step-label">Contact</span>
            </div>
            <div class="order-step-item ${step >= 2 ? (step === 2 ? 'active' : 'completed') : ''}">
              <div class="order-step-num">2</div>
              <span class="order-step-label">Briefing</span>
            </div>
            <div class="order-step-item ${step >= 3 ? (step === 3 ? 'active' : 'completed') : ''}">
              <div class="order-step-num">3</div>
              <span class="order-step-label">Checkout</span>
            </div>
          </div>
          
          <div class="glass-card" style="padding: 40px;">
            ${stepContentHTML}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderFAQHTML() {
  const faqAccordion = state.faqs.map((faq, index) => `
    <div class="faq-item" data-faq-index="${index}">
      <button class="faq-question-btn">
        <span>${getLocalized(faq.question)}</span>
        <ion-icon name="chevron-down-outline" class="faq-icon-chevron"></ion-icon>
      </button>
      <div class="faq-answer-panel">
        <div class="faq-answer-content">
          ${getLocalized(faq.answer)}
        </div>
      </div>
    </div>
  `).join('');

  return `
    <section id="faq">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navFAQ')}</span>
          <h2 class="section-title">${t('faqTitle')}</h2>
          <p class="section-sub">${t('faqSub')}</p>
        </div>
        
        <div class="faq-wrapper glass-card">
          ${faqAccordion}
        </div>
      </div>
    </section>
  `;
}

function renderTestimonialsHTML() {
  const slides = state.reviews.map(review => `
    <div class="testimonial-slide">
      <div class="testimonial-card glass-card">
        <img class="testimonial-avatar" src="${review.avatar}" alt="${review.name}">
        <div class="testimonial-stars">
          ${Array(review.rating).fill('<ion-icon name="star"></ion-icon>').join('')}
        </div>
        <p class="testimonial-text">"${getLocalized(review.text)}"</p>
        <h4 class="testimonial-author">${review.name}</h4>
        <span class="testimonial-role">${review.role}</span>
      </div>
    </div>
  `).join('');

  const dots = state.reviews.map((_, idx) => `
    <span class="carousel-dot ${idx === state.currentReviewIndex ? 'active' : ''}" data-index="${idx}"></span>
  `).join('');

  return `
    <section id="reviews" style="background: var(--bg-secondary);">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navReviews')}</span>
          <h2 class="section-title">${t('testimonialsTitle')}</h2>
          <p class="section-sub">${t('testimonialsSub')}</p>
        </div>
        
        <div class="testimonials-carousel">
          <div class="testimonial-track" style="transform: translateX(-${state.currentReviewIndex * 100}%);">
            ${slides}
          </div>
          
          <div class="carousel-controls">
            <button class="carousel-btn" id="prev_review_btn"><ion-icon name="arrow-back"></ion-icon></button>
            <div class="carousel-dots">
              ${dots}
            </div>
            <button class="carousel-btn" id="next_review_btn"><ion-icon name="arrow-forward"></ion-icon></button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderAboutHTML() {
  return `
    <section id="about">
      <div class="container">
        <div class="glass-card" style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: center; padding: 48px;">
          <div>
            <div style="background-image: url('https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80'); background-size: cover; background-position: center; border-radius: var(--border-radius-lg); height: 350px; border: 1px solid var(--border-color);"></div>
          </div>
          <div>
            <span class="section-tag">Agency Overview</span>
            <h2 class="section-title" style="margin-bottom: 24px;">${t('aboutTitle')}</h2>
            <p style="font-size: 15px; color: var(--text-secondary); line-height: 1.7; margin-bottom: 20px;">
              ${t('aboutDesc')}
            </p>
            <div style="display: flex; gap: 16px; margin-top: 32px;">
              <a href="#order" class="btn btn-primary">${t('btnOrderNow')}</a>
              <a href="#pricing" class="btn btn-secondary">${t('navPricing')}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderContactHTML() {
  return `
    <section id="contact" style="background: var(--bg-secondary);">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navContact')}</span>
          <h2 class="section-title">${t('contactTitle')}</h2>
          <p class="section-sub">${t('contactSub')}</p>
        </div>
        
        <div class="glass-card" style="max-width: 900px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 48px; padding: 48px;">
          <div>
            <h3 style="font-family: var(--font-title); font-size: 24px; font-weight: 700; margin-bottom: 20px;">NeuroMedia HQ</h3>
            <ul style="list-style: none; padding: 0; margin-bottom: 32px;">
              <li style="display: flex; align-items: center; gap: 12px; font-size: 15px; color: var(--text-secondary); margin-bottom: 16px;">
                <ion-icon name="mail-outline" style="font-size: 20px; color: var(--accent-blue);"></ion-icon>
                agency@neuromedia.ai
              </li>
              <li style="display: flex; align-items: center; gap: 12px; font-size: 15px; color: var(--text-secondary); margin-bottom: 16px;">
                <ion-icon name="call-outline" style="font-size: 20px; color: var(--accent-blue);"></ion-icon>
                +7 (701) 555 1234
              </li>
              <li style="display: flex; align-items: center; gap: 12px; font-size: 15px; color: var(--text-secondary); margin-bottom: 16px;">
                <ion-icon name="location-outline" style="font-size: 20px; color: var(--accent-blue);"></ion-icon>
                Seocho-daero, Seocho-gu, Seoul, South Korea
              </li>
            </ul>
            
            <h4 style="font-family: var(--font-title); font-size: 16px; font-weight: 700; margin-bottom: 16px;">Instant Messenger Channels</h4>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <a href="https://wa.me/77015551234" target="_blank" class="btn btn-secondary" style="justify-content: flex-start; gap: 12px;">
                <ion-icon name="logo-whatsapp" style="font-size: 22px; color: #25D366;"></ion-icon>
                ${t('contactSendMsg')}
              </a>
              <a href="https://t.me/neuromedia_ai" target="_blank" class="btn btn-secondary" style="justify-content: flex-start; gap: 12px;">
                <ion-icon name="paper-plane-outline" style="font-size: 22px; color: #24A1DE;"></ion-icon>
                ${t('contactSendTg')}
              </a>
            </div>
          </div>
          
          <div>
            <form id="contact_direct_form" style="display: flex; flex-direction: column; gap: 20px;">
              <div>
                <label class="form-label">Name</label>
                <input type="text" class="form-input" placeholder="Your Name" required>
              </div>
              <div>
                <label class="form-label">Email</label>
                <input type="email" class="form-input" placeholder="name@company.com" required>
              </div>
              <div>
                <label class="form-label">Message</label>
                <textarea class="form-input" rows="4" placeholder="How can HERA team assist you?" required></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Send Direct Inquiry</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderFooterHTML() {
  return `
    <footer>
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            <a href="#" class="logo">
              NEUROMEDIA
              <div class="logo-dot"></div>
            </a>
            <p>Empowering global luxury brands with cutting-edge AI creative rendering and digital production pipelines.</p>
            <div class="footer-socials">
              <a href="https://instagram.com/neuromedia_ai" target="_blank" class="footer-social-icon"><ion-icon name="logo-instagram"></ion-icon></a>
              <a href="https://t.me/neuromedia_ai" target="_blank" class="footer-social-icon"><ion-icon name="paper-plane-outline"></ion-icon></a>
              <a href="https://wa.me/77015551234" target="_blank" class="footer-social-icon"><ion-icon name="logo-whatsapp"></ion-icon></a>
            </div>
          </div>
          
          <div>
            <h4 class="footer-head">Studio Map</h4>
            <ul class="footer-links">
              <li><a href="#" id="footer_btn_home">${t('navHome')}</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#portfolio">Portfolio</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#" id="footer_btn_db">${t('navDashboard')}</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="footer-head">Commercial Services</h4>
            <ul class="footer-links">
              <li><a href="#services">AI Photoshoot</a></li>
              <li><a href="#services">AI Product Photography</a></li>
              <li><a href="#services">AI Video Renders</a></li>
              <li><a href="#services">VIP Digital Invitations</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="footer-head">Direct Contact</h4>
            <ul class="footer-contacts">
              <li><ion-icon name="mail-outline"></ion-icon> agency@neuromedia.ai</li>
              <li><ion-icon name="call-outline"></ion-icon> +7 (701) 555 1234</li>
              <li><ion-icon name="location-outline"></ion-icon> Seoul, South Korea</li>
            </ul>
          </div>
        </div>
        
        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} NeuroMedia AI Studio. All rights reserved.</p>
          <p>Designed with Apple Minimalist Aesthetics.</p>
        </div>
      </div>
    </footer>
  `;
}

function renderMainDashboardHTML() {
  const searchedCode = state.trackingCode;
  const activeOrder = searchedCode ? state.orders.find(o => o.id.toUpperCase() === searchedCode.toUpperCase()) : null;
  
  let contentHTML = '';
  
  if (activeOrder) {
    const status = activeOrder.status;
    const isCompleted = status === 'completed';
    
    // Status tracker values mapping
    const steps = [
      { id: 'created', label: t('dbStatusCreated'), desc: 'Project successfully cataloged.' },
      { id: 'processing', label: t('dbStatusProcessing'), desc: 'Reviewing assets and prompt templates.' },
      { id: 'generating', label: t('dbStatusGenerating'), desc: 'Running GPU generations and raw image grids.' },
      { id: 'polishing', label: t('dbStatusPolishing'), desc: 'Applying photoshop detailing, upscale, and LORA filters.' },
      { id: 'completed', label: t('dbStatusCompleted'), desc: 'All assets upscaled to 4K and packed for checkout.' }
    ];
    
    // Find active step index
    const activeStepIdx = steps.findIndex(s => s.id === status);
    
    const trackerStepsHTML = steps.map((step, idx) => {
      let stepClass = '';
      let stepIcon = idx + 1;
      
      if (idx === activeStepIdx) {
        stepClass = 'active';
      } else if (idx < activeStepIdx) {
        stepClass = 'completed';
        stepIcon = '✓';
      }
      
      return `
        <div class="db-track-step ${stepClass}">
          <div class="db-track-node">${stepIcon}</div>
          <div class="db-track-title">${step.label}</div>
          <p class="db-track-desc">${step.desc}</p>
        </div>
      `;
    }).join('');
    
    contentHTML = `
      <div class="db-grid">
        <!-- Tracker Flow -->
        <div class="glass-card" style="padding: 40px;">
          <div class="db-card-header">
            <div>
              <span class="db-order-code">${activeOrder.id}</span>
              <div class="db-order-meta">Registered: ${activeOrder.createdAt} | Tier: <span style="text-transform: capitalize; font-weight: 600;">${activeOrder.tier}</span></div>
            </div>
            <div class="db-order-tag ${activeOrder.paymentStatus === 'paid' ? 'tag-paid' : 'tag-pending'}">
              ${activeOrder.paymentStatus === 'paid' ? t('dbPaymentPaid') : t('dbPaymentPending')}
            </div>
          </div>
          
          <h4 style="font-family: var(--font-title); font-size: 18px; margin-bottom: 24px;">Project Timeline Status</h4>
          <div class="db-tracker">
            ${trackerStepsHTML}
          </div>
        </div>
        
        <!-- Order description & deliverables -->
        <div style="display: flex; flex-direction: column; gap: 24px;">
          <div class="glass-card" style="padding: 28px;">
            <h4 style="font-family: var(--font-title); font-size: 16px; margin-bottom: 12px;">Creative Brief</h4>
            <p style="font-size: 13.5px; line-height: 1.6; color: var(--text-secondary); margin-bottom: 16px;">
              <strong>Service:</strong> ${activeOrder.serviceName}<br>
              ${activeOrder.description ? `<strong>Instructions:</strong> ${activeOrder.description}` : 'No specific text descriptions provided.'}
            </p>
          </div>
          
          <div class="glass-card" style="padding: 28px;">
            <h4 style="font-family: var(--font-title); font-size: 16px; margin-bottom: 8px;">${t('dbFilesTitle')}</h4>
            
            ${isCompleted && activeOrder.deliverableFiles.length > 0 ? `
              <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">Click images to open mock download view.</p>
              <div class="deliverables-grid">
                ${activeOrder.deliverableFiles.map(imgUrl => `
                  <div class="deliverable-item" data-url="${imgUrl}">
                    <img src="${imgUrl}">
                    <div class="deliverable-dl-overlay">
                      <ion-icon name="download-outline"></ion-icon>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : `
              <div style="text-align: center; padding: 32px 16px; border: 1px dashed var(--border-color); border-radius: var(--border-radius-md);">
                <ion-icon name="images-outline" style="font-size: 32px; color: var(--text-muted); margin-bottom: 8px;"></ion-icon>
                <p style="font-size: 13px; color: var(--text-muted);">${t('dbNoFiles')}</p>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  } else if (searchedCode) {
    // Searched but not found
    contentHTML = `
      <div class="glass-card" style="text-align: center; padding: 60px;">
        <ion-icon name="alert-circle-outline" style="font-size: 48px; color: #EF4444; margin-bottom: 16px;"></ion-icon>
        <h3 style="font-family: var(--font-title); font-size: 22px; margin-bottom: 8px;">Order Reference Not Found</h3>
        <p style="color: var(--text-secondary); font-size: 14px; max-width: 450px; margin: 0 auto;">
          The tracking code <strong>${searchedCode}</strong> was not found in our local orders list. Make sure to paste the exact code obtained during payment checkout.
        </p>
      </div>
    `;
  } else {
    // Initial state (no search yet)
    contentHTML = `
      <div class="glass-card" style="text-align: center; padding: 80px 40px;">
        <ion-icon name="search-outline" style="font-size: 54px; color: var(--text-muted); margin-bottom: 24px;"></ion-icon>
        <h3 style="font-family: var(--font-title); font-size: 22px; margin-bottom: 12px; color: var(--text-primary);">
          Monitor Project Status
        </h3>
        <p style="color: var(--text-secondary); font-size: 15px; max-width: 500px; margin: 0 auto;">
          ${t('dbNoOrder')}
        </p>
      </div>
    `;
  }

  return `
    <section style="padding-top: 140px; min-height: calc(100vh - 350px);">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navDashboard')}</span>
          <h2 class="section-title">${t('dashboardTitle')}</h2>
          <p class="section-sub">${t('dashboardSub')}</p>
        </div>
        
        <div class="dashboard-search-bar">
          <input type="text" id="dashboard_search_input" class="form-input" placeholder="${t('orderTrackingPlaceholder')}" value="${state.trackingCode}">
          <button class="btn btn-primary" id="dashboard_search_btn">
            <ion-icon name="search"></ion-icon>
            ${t('orderTrackBtn')}
          </button>
        </div>
        
        <div class="dashboard-content">
          ${contentHTML}
        </div>
      </div>
    </section>
  `;
}

function renderCMSHTML() {
  if (!state.cmsUnlocked) {
    return `
      <section style="padding-top: 140px; min-height: calc(100vh - 350px);">
        <div class="container">
          <div class="section-header">
            <span class="section-tag">CMS Studio</span>
            <h2 class="section-title">Unlock Management Console</h2>
            <p class="section-sub">Administrative workspace validation required. Provide auth credentials.</p>
          </div>
          
          <div class="cms-auth glass-card">
            <form id="cms_login_form">
              <div class="form-group" style="margin-bottom: 20px;">
                <label class="form-label">CMS Password</label>
                <input type="password" id="cms_password" class="form-input" placeholder="${t('cmsPasswordPlaceholder')}" required>
              </div>
              <button type="submit" class="btn btn-primary" style="width: 100%;">${t('cmsUnlockBtn')}</button>
            </form>
          </div>
        </div>
      </section>
    `;
  }
  
  // Render CMS Dashboard
  const activeTab = state.cmsActiveTab;
  let tabContentHTML = '';
  
  if (activeTab === 'portfolio') {
    const rows = state.portfolio.map(p => `
      <tr>
        <td><img class="cms-thumb" src="${p.img}"></td>
        <td><strong>${getLocalized(p.title)}</strong></td>
        <td><span style="text-transform: capitalize; font-size: 12px; font-weight:600; padding: 4px 8px; border-radius:10px; background:rgba(128,128,128,0.1);">${p.category}</span></td>
        <td>${getLocalized(p.desc).slice(0, 50)}...</td>
        <td>
          <div class="cms-actions-cell">
            <button class="btn btn-secondary btn-sm cms-edit-item-btn" data-type="portfolio" data-id="${p.id}">${t('cmsEdit')}</button>
            <button class="btn btn-danger btn-sm cms-delete-item-btn" data-type="portfolio" data-id="${p.id}">${t('cmsDelete')}</button>
          </div>
        </td>
      </tr>
    `).join('');
    
    tabContentHTML = `
      <div class="cms-actions-row">
        <h4 style="font-family: var(--font-title); font-size: 18px;">Active Gallery Elements (${state.portfolio.length})</h4>
        <button class="btn btn-primary btn-sm" id="cms_add_portfolio_btn">
          <ion-icon name="add-circle-outline"></ion-icon>
          ${t('cmsAddPortfolio')}
        </button>
      </div>
      
      <div class="cms-table-wrapper">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Thumb</th>
              <th>Title</th>
              <th>Category</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
  } else if (activeTab === 'services') {
    const rows = state.services.map(s => `
      <tr>
        <td style="font-size: 24px; color: var(--accent-blue);"><ion-icon name="${s.icon}-outline"></ion-icon></td>
        <td><strong>${getLocalized(s.title)}</strong></td>
        <td><span style="font-weight: 700; color: var(--accent-blue);">${s.price}</span></td>
        <td>${getLocalized(s.desc)}</td>
        <td>
          <div class="cms-actions-cell">
            <button class="btn btn-secondary btn-sm cms-edit-item-btn" data-type="service" data-id="${s.id}">${t('cmsEdit')}</button>
            <button class="btn btn-danger btn-sm cms-delete-item-btn" data-type="service" data-id="${s.id}">${t('cmsDelete')}</button>
          </div>
        </td>
      </tr>
    `).join('');

    tabContentHTML = `
      <div class="cms-actions-row">
        <h4 style="font-family: var(--font-title); font-size: 18px;">Active Media Services (${state.services.length})</h4>
        <button class="btn btn-primary btn-sm" id="cms_add_service_btn">
          <ion-icon name="add-circle-outline"></ion-icon>
          ${t('cmsAddService')}
        </button>
      </div>
      
      <div class="cms-table-wrapper">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Icon</th>
              <th>Service Title</th>
              <th>Base Price</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
  } else if (activeTab === 'orders') {
    const rows = state.orders.map(o => `
      <tr>
        <td><span style="font-family: monospace; font-weight: 700;">${o.id}</span></td>
        <td><strong>${o.clientName}</strong><br><span style="font-size: 11px; color: var(--text-muted);">${o.clientEmail}</span></td>
        <td>${o.serviceName}</td>
        <td><span style="text-transform: capitalize; font-weight: 600; color: var(--accent-blue);">${o.tier}</span></td>
        <td>
          <span style="font-size: 12px; font-weight:700; text-transform:uppercase; padding: 4px 8px; border-radius:20px;" class="${o.status === 'completed' ? 'tag-paid' : 'tag-pending'}">
            ${o.status}
          </span>
        </td>
        <td>
          <div class="cms-actions-cell" style="flex-wrap: wrap; gap: 4px;">
            ${o.status !== 'completed' ? `
              <button class="btn btn-primary btn-sm cms-deliver-ai-btn" data-id="${o.id}" style="background:#10B981; box-shadow:none;">
                <ion-icon name="sparkles-outline"></ion-icon> Deliver AI
              </button>
            ` : ''}
            <button class="btn btn-secondary btn-sm cms-edit-item-btn" data-type="order" data-id="${o.id}">${t('cmsEdit')}</button>
          </div>
        </td>
      </tr>
    `).join('');

    tabContentHTML = `
      <h4 style="font-family: var(--font-title); font-size: 18px;">Customer Orders Database (${state.orders.length})</h4>
      
      ${state.orders.length === 0 ? `
        <div style="text-align: center; padding: 60px 20px; border: 1px dashed var(--border-color); border-radius: var(--border-radius-md);">
          <p style="color: var(--text-muted);">No orders registered in client session database yet.</p>
        </div>
      ` : `
        <div class="cms-table-wrapper">
          <table class="cms-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Client</th>
                <th>Service</th>
                <th>Tier</th>
                <th>Progress Status</th>
                <th>Control Actions</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      `}
    `;
  }

  return `
    <section style="padding-top: 140px; min-height: calc(100vh - 350px);">
      <div class="container">
        <div class="section-header">
          <span class="section-tag">${t('navCMS')}</span>
          <h2 class="section-title">${t('cmsTitle')}</h2>
          <p class="section-sub">${t('cmsSub')}</p>
        </div>
        
        <div class="cms-layout glass-card">
          <div class="cms-nav">
            <button class="cms-nav-btn ${activeTab === 'portfolio' ? 'active' : ''}" data-tab="portfolio">${t('cmsTabPortfolio')}</button>
            <button class="cms-nav-btn ${activeTab === 'services' ? 'active' : ''}" data-tab="services">${t('cmsTabServices')}</button>
            <button class="cms-nav-btn ${activeTab === 'orders' ? 'active' : ''}" data-tab="orders">Orders Console</button>
          </div>
          
          ${tabContentHTML}
        </div>
      </div>
    </section>
  `;
}

function renderChatbotHTML() {
  return `
    <div class="chat-widget">
      <!-- Chat Trigger Floating Icon -->
      <button class="chat-trigger" id="chat_trigger_btn">
        <ion-icon name="${state.chatOpen ? 'close-outline' : 'chatbubble-ellipses-outline'}"></ion-icon>
      </button>
      
      <!-- Chat Box window -->
      <div class="chat-box glass-card ${state.chatOpen ? 'open' : ''}">
        <div class="chat-head">
          <div class="chat-agent-info">
            <div class="chat-avatar">
              <ion-icon name="sparkles-sharp"></ion-icon>
            </div>
            <div>
              <div class="chat-agent-name">${t('chatHeader')}</div>
              <div class="chat-agent-status">
                <span class="status-dot"></span>
                Active Support Agent
              </div>
            </div>
          </div>
          <button class="chat-close" id="chat_close_btn"><ion-icon name="close"></ion-icon></button>
        </div>
        
        <div class="chat-messages" id="chat_messages">
          <!-- Populated dynamically -->
        </div>
        
        <!-- Suggestions chips -->
        <div class="chat-suggestions">
          <span class="chat-chip" data-text="What is HERA?">What is NeuroMedia?</span>
          <span class="chat-chip" data-text="Check starter plan price">Check prices</span>
          <span class="chat-chip" data-text="Track code NM-12345678">Track an order</span>
        </div>
        
        <div class="chat-input-area">
          <input type="text" id="chat_input" class="form-input" placeholder="${t('chatPlaceholder')}">
          <button class="chat-send-btn" id="chat_send_btn">
            <ion-icon name="send"></ion-icon>
          </button>
        </div>
      </div>
    </div>
  `;
}

// Lightbox modal component
function renderLightboxHTML() {
  return `
    <div class="lightbox" id="app_lightbox">
      <div class="lightbox-content">
        <span class="lightbox-close" id="lightbox_close_btn">&times;</span>
        <img class="lightbox-img" id="lightbox_img_target" src="">
        <div class="lightbox-title-wrap">
          <h4 class="lightbox-title" id="lightbox_title_target"></h4>
          <p class="lightbox-desc" id="lightbox_desc_target"></p>
        </div>
      </div>
    </div>
  `;
}

// Service detailed modal component
function renderServiceModalHTML() {
  const service = state.selectedServiceModal;
  if (!service) return '';
  
  return `
    <div class="modal-overlay open" id="service_detail_modal">
      <div class="modal-content glass-card">
        <button class="modal-close" id="service_modal_close_btn"><ion-icon name="close"></ion-icon></button>
        <div class="modal-header">
          <div class="modal-icon-box">
            <ion-icon name="${service.icon}-outline"></ion-icon>
          </div>
          <div class="modal-title-wrap">
            <h3>${getLocalized(service.title)}</h3>
          </div>
        </div>
        <div class="modal-body">
          <p class="modal-desc">${getLocalized(service.desc)}</p>
          <div class="modal-details">
            <div class="modal-detail-row">
              <span class="modal-detail-label">Base Cost estimate:</span>
              <span class="modal-detail-val" style="color: var(--accent-blue); font-size:16px;">${service.price}</span>
            </div>
            <div class="modal-detail-row">
              <span class="modal-detail-label">Format delivery:</span>
              <span class="modal-detail-val">PNG, JPG, TIFF, MP4</span>
            </div>
            <div class="modal-detail-row">
              <span class="modal-detail-label">Commercial usage rights:</span>
              <span class="modal-detail-val">Full Ownership</span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" id="service_modal_close_secondary">Close Details</button>
            <button class="btn btn-primary" id="service_modal_book_btn" data-service-id="${service.id}">Book Service Now</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Payment simulated Checkout Modal
function renderPaymentModalHTML() {
  if (!state.checkoutModalOpen) return '';
  
  const selectedServiceObj = state.services.find(s => s.id === state.orderFormData.service);
  const serviceName = selectedServiceObj ? getLocalized(selectedServiceObj.title) : state.orderFormData.service;
  
  let finalCost = selectedServiceObj ? selectedServiceObj.price : 'Custom';
  if (state.orderFormData.tier === 'starter') finalCost = '$299';
  else if (state.orderFormData.tier === 'premium') finalCost = '$999';
  else if (state.orderFormData.tier === 'professional') finalCost = '$599';

  return `
    <div class="modal-overlay open" style="z-index: 10010;">
      <div class="modal-content glass-card payment-modal">
        <button class="modal-close" id="payment_modal_close_btn"><ion-icon name="close"></ion-icon></button>
        <div style="padding: 24px;">
          <h3 style="font-family: var(--font-title); font-size: 20px; font-weight:700; margin-bottom: 8px; text-align:center;">
            ${t('checkoutTitle')}
          </h3>
          <p style="color: var(--text-secondary); font-size: 13px; text-align:center; margin-bottom: 24px;">
            ${t('checkoutSub')}
          </p>
          
          <div class="payment-card-visual">
            <div class="card-logo">Hera Pay <div class="card-chip"></div></div>
            <div class="card-number-vis" id="card_number_vis">•••• •••• •••• ••••</div>
            <div class="card-meta-vis">
              <div>
                <span>Cardholder</span>
                <div class="card-holder-vis" id="card_holder_vis">JOHN DOE</div>
              </div>
              <div>
                <span>Expires</span>
                <div id="card_exp_vis">12 / 29</div>
              </div>
            </div>
          </div>
          
          <form id="card_checkout_form" style="display: flex; flex-direction: column; gap: 16px;">
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">${t('checkoutCardName')}</label>
              <input type="text" id="card_name_input" class="form-input" placeholder="JOHN DOE" required>
            </div>
            <div class="form-group" style="margin-bottom: 0;">
              <label class="form-label">${t('checkoutCardNum')}</label>
              <input type="text" id="card_number_input" class="form-input" placeholder="4000 1234 5678 9010" maxlength="19" required>
            </div>
            <div class="form-row" style="margin-bottom: 0;">
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label">${t('checkoutCardExp')}</label>
                <input type="text" id="card_exp_input" class="form-input" placeholder="MM / YY" maxlength="5" required>
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label class="form-label">${t('checkoutCardCvv')}</label>
                <input type="password" id="card_cvv_input" class="form-input" placeholder="•••" maxlength="3" required>
              </div>
            </div>
            
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 16px;" ${state.checkoutProcessing ? 'disabled' : ''}>
              <ion-icon name="lock-closed-outline"></ion-icon>
              ${state.checkoutProcessing ? t('checkoutProcessing') : `${t('checkoutPayBtn')} (${finalCost})`}
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

// CMS Admin Editor Overlay Modal (Handles all additions & edits)
function renderCmsEditorModalHTML() {
  const item = state.cmsEditingItem;
  const type = state.cmsEditingType;
  if (!item) return '';

  const isPortfolio = type === 'portfolio';
  const isService = type === 'service';
  const isOrder = type === 'order';
  
  let inputsHTML = '';
  
  if (isPortfolio) {
    inputsHTML = `
      <div class="form-group">
        <label class="form-label">Item Title (English) *</label>
        <input type="text" id="cms_field_title_en" class="form-input" value="${item.title.en}" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Item Title (Russian)</label>
          <input type="text" id="cms_field_title_ru" class="form-input" value="${item.title.ru || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Item Title (Kazakh)</label>
          <input type="text" id="cms_field_title_kk" class="form-input" value="${item.title.kk || ''}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Category *</label>
          <select id="cms_field_category" class="form-input" required>
            <option value="photos" ${item.category === 'photos' ? 'selected' : ''}>AI Photos</option>
            <option value="videos" ${item.category === 'videos' ? 'selected' : ''}>AI Videos</option>
            <option value="product" ${item.category === 'product' ? 'selected' : ''}>Product Photography</option>
            <option value="invitations" ${item.category === 'invitations' ? 'selected' : ''}>Invitations</option>
            <option value="branding" ${item.category === 'branding' ? 'selected' : ''}>Branding</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Image URL *</label>
          <input type="url" id="cms_field_img" class="form-input" value="${item.img}" placeholder="https://images.unsplash.com/..." required>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Description (English)</label>
        <textarea id="cms_field_desc_en" class="form-input" rows="3">${item.desc.en || ''}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Description (Russian)</label>
          <textarea id="cms_field_desc_ru" class="form-input" rows="2">${item.desc.ru || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Description (Kazakh)</label>
          <textarea id="cms_field_desc_kk" class="form-input" rows="2">${item.desc.kk || ''}</textarea>
        </div>
      </div>
    `;
  } else if (isService) {
    const isEdit = !!item.id && state.cmsEditingItem.isEditMode;
    inputsHTML = `
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Service ID Code *</label>
          <input type="text" id="cms_field_id" class="form-input" value="${item.id}" ${isEdit ? 'disabled' : ''} placeholder="e.g. fashion-photoshoot" required>
        </div>
        <div class="form-group">
          <label class="form-label">Icon Identifier *</label>
          <input type="text" id="cms_field_icon" class="form-input" value="${item.icon}" placeholder="e.g. camera, video, mail" required>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Service Title (English) *</label>
        <input type="text" id="cms_field_title_en" class="form-input" value="${item.title.en}" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Service Title (Russian)</label>
          <input type="text" id="cms_field_title_ru" class="form-input" value="${item.title.ru || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Service Title (Kazakh)</label>
          <input type="text" id="cms_field_title_kk" class="form-input" value="${item.title.kk || ''}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Base Cost / Price Tag *</label>
        <input type="text" id="cms_field_price" class="form-input" value="${item.price}" placeholder="e.g. $299" required>
      </div>
      <div class="form-group">
        <label class="form-label">Description (English)</label>
        <textarea id="cms_field_desc_en" class="form-input" rows="3">${item.desc.en || ''}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Description (Russian)</label>
          <textarea id="cms_field_desc_ru" class="form-input" rows="2">${item.desc.ru || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Description (Kazakh)</label>
          <textarea id="cms_field_desc_kk" class="form-input" rows="2">${item.desc.kk || ''}</textarea>
        </div>
      </div>
    `;
  } else if (isOrder) {
    inputsHTML = `
      <div style="margin-bottom: 20px;">
        <span style="font-size: 13px; color: var(--text-muted);">Tracking reference:</span>
        <h4 style="font-family: monospace; font-size:18px; font-weight:700;">${item.id}</h4>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Client Name</label>
          <input type="text" id="cms_field_order_name" class="form-input" value="${item.clientName}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Progress Status</label>
          <select id="cms_field_order_status" class="form-input" required>
            <option value="created" ${item.status === 'created' ? 'selected' : ''}>Order Registered</option>
            <option value="processing" ${item.status === 'processing' ? 'selected' : ''}>Processing details</option>
            <option value="generating" ${item.status === 'generating' ? 'selected' : ''}>Generating AI concepts</option>
            <option value="polishing" ${item.status === 'polishing' ? 'selected' : ''}>Polishing & Retouching</option>
            <option value="completed" ${item.status === 'completed' ? 'selected' : ''}>Completed & Ready</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Payment Status</label>
          <select id="cms_field_order_payment" class="form-input" required>
            <option value="pending" ${item.paymentStatus === 'pending' ? 'selected' : ''}>Pending Verification</option>
            <option value="paid" ${item.paymentStatus === 'paid' ? 'selected' : ''}>Paid (Secure)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Selected Tier</label>
          <input type="text" id="cms_field_order_tier" class="form-input" value="${item.tier}" disabled>
        </div>
      </div>
    `;
  }

  return `
    <div class="modal-overlay open" style="z-index: 10020;">
      <div class="modal-content glass-card cms-editor-modal">
        <button class="modal-close" id="cms_editor_close_btn"><ion-icon name="close"></ion-icon></button>
        <div style="padding: 24px;">
          <h3 style="font-family: var(--font-title); font-size: 20px; font-weight:700; margin-bottom: 24px;">
            ${item.id && !isOrder ? 'Edit Resource Asset' : isOrder ? 'Update Order Lifecycle' : 'Add Creative Asset'}
          </h3>
          
          <form id="cms_editor_submit_form" style="display: flex; flex-direction: column; gap: 12px;">
            ${inputsHTML}
            <div style="display: flex; gap: 12px; margin-top: 24px;">
              <button type="button" class="btn btn-secondary" id="cms_editor_cancel_btn" style="flex: 1;">Cancel</button>
              <button type="submit" class="btn btn-primary" style="flex: 1;">Save Configuration</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// RENDER BOOTSTRAPPER (CENTRAL ROUTING AND RENDER DISPATCHER)
// ==========================================================================
function renderApp() {
  const root = document.getElementById('app');
  if (!root) return;
  
  // Outer Container wrapper and dynamic background orbs
  let appHTML = `
    <div class="bg-orbs">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>
  `;
  
  // Render Header
  appHTML += renderHeaderHTML();
  
  // Render dynamic main page contents
  if (state.activePage === 'home') {
    appHTML += renderHeroHTML();
    appHTML += renderStatsHTML();
    appHTML += renderServicesHTML();
    appHTML += renderBeforeAfterHTML();
    appHTML += renderPortfolioHTML();
    appHTML += renderPricingHTML();
    appHTML += renderOrderFormHTML();
    appHTML += renderTestimonialsHTML();
    appHTML += renderFAQHTML();
    appHTML += renderAboutHTML();
    appHTML += renderContactHTML();
  } else if (state.activePage === 'dashboard') {
    appHTML += renderMainDashboardHTML();
  } else if (state.activePage === 'cms') {
    appHTML += renderCMSHTML();
  }
  
  // Render Footer
  appHTML += renderFooterHTML();
  
  // Render Chatbot floating panel
  appHTML += renderChatbotHTML();
  
  // Render Visual Lightbox Overlay
  appHTML += renderLightboxHTML();
  
  // Render Service Details Modal Overlay
  appHTML += renderServiceModalHTML();
  
  // Render Card Payment Gateway Modal Overlay
  appHTML += renderPaymentModalHTML();
  
  // Render CMS Configuration Modals
  appHTML += renderCmsEditorModalHTML();
  
  // Render complete HTML to root DOM
  root.innerHTML = appHTML;
  
  // Bind all interactive events back to the DOM
  bindAppEvents();
  
  // Run component initializers
  if (state.activePage === 'home') {
    initSliderDrag();
  }
  renderChatbotHistory();
}

// ==========================================================================
// DOM INTERACTIVE EVENT BINDINGS
// ==========================================================================
function bindAppEvents() {
  // Navigation actions bindings
  const setNavHandler = (elementId, targetPage) => {
    const el = document.getElementById(elementId);
    if (el) el.addEventListener('click', (e) => { e.preventDefault(); navigateTo(targetPage); });
  };
  
  setNavHandler('header_logo_btn', 'home');
  setNavHandler('nav_btn_home', 'home');
  setNavHandler('nav_btn_db', 'dashboard');
  setNavHandler('nav_btn_cms', 'cms');
  setNavHandler('footer_btn_home', 'home');
  setNavHandler('footer_btn_db', 'dashboard');

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobile_menu_toggle');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      renderApp();
    });
  }

  // Theme Switching Toggle
  const themeToggle = document.getElementById('theme_toggle_btn');
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
  
  // Language switcher dropdown triggers
  const langDropdownBtn = document.getElementById('lang_dropdown_btn');
  if (langDropdownBtn) {
    langDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dropdown = document.querySelector('.lang-dropdown');
      if (dropdown) dropdown.classList.toggle('show');
    });
  }
  
  const langOpts = document.querySelectorAll('.lang-opt');
  langOpts.forEach(opt => {
    opt.addEventListener('click', (e) => {
      const selectedLang = e.target.getAttribute('data-lang');
      setLanguage(selectedLang);
    });
  });

  // Services category details clicking triggers
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach(card => {
    card.addEventListener('click', () => {
      const serviceId = card.getAttribute('data-service-id');
      const serviceObj = state.services.find(s => s.id === serviceId);
      state.selectedServiceModal = serviceObj;
      renderApp();
    });
  });
  
  // Close service modal
  const closeModalBtn = document.getElementById('service_modal_close_btn');
  if (closeModalBtn) closeModalBtn.addEventListener('click', () => { state.selectedServiceModal = null; renderApp(); });
  const closeModalSec = document.getElementById('service_modal_close_secondary');
  if (closeModalSec) closeModalSec.addEventListener('click', () => { state.selectedServiceModal = null; renderApp(); });
  
  // Book service from detail modal -> auto-selects and scrolls
  const modalBookBtn = document.getElementById('service_modal_book_btn');
  if (modalBookBtn) {
    modalBookBtn.addEventListener('click', () => {
      const serviceId = modalBookBtn.getAttribute('data-service-id');
      state.orderFormData.service = serviceId;
      state.selectedServiceModal = null;
      navigateTo('home');
      setTimeout(() => {
        const orderSection = document.getElementById('order');
        if (orderSection) orderSection.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
  }

  // Portfolio categories filtering triggers
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeFilter = btn.getAttribute('data-filter');
      renderApp();
      // Scroll smoothly back to portfolio category menu header
      document.getElementById('portfolio').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Portfolio items click -> Open Lightbox viewer
  const portfolioItems = document.querySelectorAll('.portfolio-item');
  portfolioItems.forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.getAttribute('data-portfolio-id'));
      const obj = state.portfolio.find(p => p.id === id);
      if (obj) {
        const lightbox = document.getElementById('app_lightbox');
        const lImg = document.getElementById('lightbox_img_target');
        const lTitle = document.getElementById('lightbox_title_target');
        const lDesc = document.getElementById('lightbox_desc_target');
        
        if (lightbox && lImg && lTitle && lDesc) {
          lImg.src = obj.img;
          lTitle.textContent = getLocalized(obj.title);
          lDesc.textContent = getLocalized(obj.desc);
          lightbox.classList.add('open');
        }
      }
    });
  });

  const lightboxCloseBtn = document.getElementById('lightbox_close_btn');
  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', () => {
      document.getElementById('app_lightbox').classList.remove('open');
    });
  }

  // Pricing Card Tier selectors
  const tierBtns = document.querySelectorAll('.select-tier-btn');
  tierBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tier = btn.getAttribute('data-tier');
      triggerTierCheckout(tier);
    });
  });

  // Booking step wizard navigation clicks
  const step1Next = document.getElementById('step1_next_btn');
  if (step1Next) step1Next.addEventListener('click', () => setOrderStep(2));
  
  const step2Back = document.getElementById('step2_back_btn');
  if (step2Back) step2Back.addEventListener('click', () => setOrderStep(1));
  
  const step2Next = document.getElementById('step2_next_btn');
  if (step2Next) step2Next.addEventListener('click', () => setOrderStep(3));
  
  const step3Back = document.getElementById('step3_back_btn');
  if (step3Back) step3Back.addEventListener('click', () => setOrderStep(2));

  // File Dropzone triggers
  const dropzone = document.getElementById('file_dropzone_target');
  const fileInput = document.getElementById('file_input_element');
  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleOrderImageUpload(e.target.files));
    
    // Drag & drop listeners
    dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.style.borderColor = 'var(--accent-blue)'; });
    dropzone.addEventListener('dragleave', () => { dropzone.style.borderColor = 'var(--border-color-rich)'; });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--border-color-rich)';
      handleOrderImageUpload(e.dataTransfer.files);
    });
  }

  // Remove uploaded file preview item
  const removeFileBtns = document.querySelectorAll('.file-preview-remove');
  removeFileBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-index'));
      removeUploadedFile(idx);
    });
  });

  // Order Submission Form -> Proceed to secure Payment checkout modal
  const orderPaymentForm = document.getElementById('order_payment_form');
  if (orderPaymentForm) orderPaymentForm.addEventListener('submit', proceedToSecurePayment);
  
  // Close Payment checkout modal
  const closePayModalBtn = document.getElementById('payment_modal_close_btn');
  if (closePayModalBtn) closePayModalBtn.addEventListener('click', () => { state.checkoutModalOpen = false; renderApp(); });

  // Visa card simulated fields updates on keyup
  const cardNameInput = document.getElementById('card_name_input');
  if (cardNameInput) {
    cardNameInput.addEventListener('keyup', (e) => {
      const vis = document.getElementById('card_holder_vis');
      if (vis) vis.textContent = e.target.value.toUpperCase() || 'JOHN DOE';
    });
  }
  const cardNumInput = document.getElementById('card_number_input');
  if (cardNumInput) {
    cardNumInput.addEventListener('input', (e) => {
      // Add formatting spaces every 4 characters
      let val = e.target.value.replace(/\s+/g, '').replace(/[^0-8]/gi, '');
      let formatted = '';
      for (let i = 0; i < val.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += val[i];
      }
      e.target.value = formatted;
      
      const vis = document.getElementById('card_number_vis');
      if (vis) vis.textContent = formatted || '•••• •••• •••• ••••';
    });
  }
  const cardExpInput = document.getElementById('card_exp_input');
  if (cardExpInput) {
    cardExpInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      if (val.length > 2) {
        val = val.slice(0, 2) + ' / ' + val.slice(2, 4);
      }
      e.target.value = val;
      const vis = document.getElementById('card_exp_vis');
      if (vis) vis.textContent = val || '12 / 29';
    });
  }

  // Submit actual card transaction details
  const cardCheckoutForm = document.getElementById('card_checkout_form');
  if (cardCheckoutForm) cardCheckoutForm.addEventListener('submit', processCardPayment);

  // Success Wizard redirect triggers
  const successDbBtn = document.getElementById('success_dashboard_btn');
  if (successDbBtn) successDbBtn.addEventListener('click', () => navigateTo('dashboard'));
  const successNewBtn = document.getElementById('success_new_order_btn');
  if (successNewBtn) successNewBtn.addEventListener('click', () => { state.orderStep = 1; renderApp(); });

  // Copy success order reference code to clipboard
  const copyCodeBtn = document.getElementById('copy_tracking_code_btn');
  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', () => {
      const code = document.getElementById('created_order_code').textContent;
      navigator.clipboard.writeText(code).then(() => {
        alert(state.lang === 'ru' ? 'Код успешно скопирован!' : 
              state.lang === 'kk' ? 'Код сәтті көшірілді!' : 
              'Tracking code copied to clipboard!');
      });
    });
  }

  // Dashboard search tracking code binds
  const searchBtn = document.getElementById('dashboard_search_btn');
  const searchInput = document.getElementById('dashboard_search_input');
  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => trackOrderSearch(searchInput.value));
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') trackOrderSearch(searchInput.value);
    });
  }

  // Deliverables visual items click in dashboard -> simulates a download
  const dlItems = document.querySelectorAll('.deliverable-item');
  dlItems.forEach(item => {
    item.addEventListener('click', () => {
      const url = item.getAttribute('data-url');
      const a = document.createElement('a');
      a.href = url;
      a.download = `neuromedia_deliverable_${state.trackingCode}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  });

  // Testimonials Carousel left/right switching clicks
  const prevReview = document.getElementById('prev_review_btn');
  if (prevReview) prevReview.addEventListener('click', () => moveCarousel('prev'));
  const nextReview = document.getElementById('next_review_btn');
  if (nextReview) nextReview.addEventListener('click', () => moveCarousel('next'));
  
  const carouselDots = document.querySelectorAll('.carousel-dot');
  carouselDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'));
      setCarouselIndex(idx);
    });
  });

  // Animated FAQ accordions toggling triggers
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question-btn');
    const panel = item.querySelector('.faq-answer-panel');
    
    if (btn && panel) {
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        // Close other FAQs
        faqItems.forEach(other => {
          other.classList.remove('open');
          other.querySelector('.faq-answer-panel').style.maxHeight = null;
        });
        
        if (!isOpen) {
          item.classList.add('open');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    }
  });

  // Direct contact direct form submits
  const contactForm = document.getElementById('contact_direct_form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert(state.lang === 'ru' ? 'Ваш запрос отправлен!' : 
            state.lang === 'kk' ? 'Сіздің сұранысыңыз жіберілді!' : 
            'Thank you! Your message has been sent directly to HERA directors.');
      contactForm.reset();
    });
  }

  // Floating Chatbot trigger behaviors
  const chatTrigger = document.getElementById('chat_trigger_btn');
  if (chatTrigger) {
    chatTrigger.addEventListener('click', () => {
      state.chatOpen = !state.chatOpen;
      renderApp();
    });
  }
  
  const chatClose = document.getElementById('chat_close_btn');
  if (chatClose) {
    chatClose.addEventListener('click', () => {
      state.chatOpen = false;
      renderApp();
    });
  }

  // Chat message submission Binds
  const chatSend = document.getElementById('chat_send_btn');
  const chatInput = document.getElementById('chat_input');
  if (chatSend && chatInput) {
    chatSend.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendChatMessage();
    });
  }

  // Chat suggestion chips
  const chatChips = document.querySelectorAll('.chat-chip');
  chatChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const text = chip.getAttribute('data-text');
      sendChatSuggestion(text);
    });
  });

  // ==========================================================================
  // ADMINISTRATIVE CMS EVENTS
  // ==========================================================================
  // Password validation form submit
  const cmsLoginForm = document.getElementById('cms_login_form');
  if (cmsLoginForm) cmsLoginForm.addEventListener('submit', handleCmsLogin);
  
  // Tab selector tabs switching
  const cmsNavBtns = document.querySelectorAll('.cms-nav-btn');
  cmsNavBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleCmsTab(btn.getAttribute('data-tab'));
    });
  });

  // Add Item actions click triggers
  const addPortfolioBtn = document.getElementById('cms_add_portfolio_btn');
  if (addPortfolioBtn) addPortfolioBtn.addEventListener('click', () => openCmsAddModal('portfolio'));
  const addServiceBtn = document.getElementById('cms_add_service_btn');
  if (addServiceBtn) addServiceBtn.addEventListener('click', () => openCmsAddModal('service'));
  
  // Cancel edit modal overlay
  const cmsCancelBtn = document.getElementById('cms_editor_cancel_btn');
  if (cmsCancelBtn) cmsCancelBtn.addEventListener('click', closeCmsEditor);
  const cmsCloseModalBtn = document.getElementById('cms_editor_close_btn');
  if (cmsCloseModalBtn) cmsCloseModalBtn.addEventListener('click', closeCmsEditor);

  // Edit action clicks inside lists
  const editBtns = document.querySelectorAll('.cms-edit-item-btn');
  editBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      const id = btn.getAttribute('data-id');
      
      let itemObj = null;
      if (type === 'portfolio') {
        itemObj = state.portfolio.find(p => p.id === parseInt(id));
      } else if (type === 'service') {
        itemObj = state.services.find(s => s.id === id);
        itemObj.isEditMode = true; // Flag to prevent ID collisions on save
      } else if (type === 'order') {
        itemObj = state.orders.find(o => o.id === id);
      }
      
      if (itemObj) openCmsEditModal(type, itemObj);
    });
  });

  // Deliver simulated AI completed products directly to order
  const deliverAiBtns = document.querySelectorAll('.cms-deliver-ai-btn');
  deliverAiBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      simulateAiDeliverableAddition(id);
      alert('Simulated AI visual products have been rendered, attached, and sent to client dashboard!');
    });
  });

  // Delete action clicks inside CMS list elements
  const deleteBtns = document.querySelectorAll('.cms-delete-item-btn');
  deleteBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      const id = btn.getAttribute('data-id');
      
      // Handle string vs numeric IDs
      const finalId = type === 'portfolio' ? parseInt(id) : id;
      deleteCmsItem(type, finalId);
    });
  });

  // Administrative form updates collection before submit
  const cmsSubmitForm = document.getElementById('cms_editor_submit_form');
  if (cmsSubmitForm) {
    cmsSubmitForm.addEventListener('submit', (e) => {
      const type = state.cmsEditingType;
      
      if (type === 'portfolio') {
        state.cmsEditingItem.title.en = document.getElementById('cms_field_title_en').value.trim();
        state.cmsEditingItem.title.ru = document.getElementById('cms_field_title_ru').value.trim();
        state.cmsEditingItem.title.kk = document.getElementById('cms_field_title_kk').value.trim();
        state.cmsEditingItem.category = document.getElementById('cms_field_category').value;
        state.cmsEditingItem.img = document.getElementById('cms_field_img').value.trim();
        state.cmsEditingItem.desc.en = document.getElementById('cms_field_desc_en').value.trim();
        state.cmsEditingItem.desc.ru = document.getElementById('cms_field_desc_ru').value.trim();
        state.cmsEditingItem.desc.kk = document.getElementById('cms_field_desc_kk').value.trim();
      } else if (type === 'service') {
        state.cmsEditingItem.id = document.getElementById('cms_field_id').value.trim();
        state.cmsEditingItem.icon = document.getElementById('cms_field_icon').value.trim();
        state.cmsEditingItem.title.en = document.getElementById('cms_field_title_en').value.trim();
        state.cmsEditingItem.title.ru = document.getElementById('cms_field_title_ru').value.trim();
        state.cmsEditingItem.title.kk = document.getElementById('cms_field_title_kk').value.trim();
        state.cmsEditingItem.price = document.getElementById('cms_field_price').value.trim();
        state.cmsEditingItem.desc.en = document.getElementById('cms_field_desc_en').value.trim();
        state.cmsEditingItem.desc.ru = document.getElementById('cms_field_desc_ru').value.trim();
        state.cmsEditingItem.desc.kk = document.getElementById('cms_field_desc_kk').value.trim();
      } else if (type === 'order') {
        state.cmsEditingItem.clientName = document.getElementById('cms_field_order_name').value.trim();
        state.cmsEditingItem.status = document.getElementById('cms_field_order_status').value;
        state.cmsEditingItem.paymentStatus = document.getElementById('cms_field_order_payment').value;
      }
      
      saveCmsItem(e);
    });
  }
}

// Initial boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderApp();
  });
} else {
  initTheme();
  renderApp();
}
