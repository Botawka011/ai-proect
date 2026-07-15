const initialServices = [
  {
    id: "photoshoot",
    icon: "camera",
    title: {
      en: "AI Photoshoot",
      ru: "AI Фотосессия",
      kk: "AI Фотосессия"
    },
    price: "$299",
    desc: {
      en: "Studio-quality model and portrait photography with fully customizable backgrounds and styling.",
      ru: "Студийное качество портретной съемки с полной кастомизацией одежды, локации и освещения.",
      kk: "Толық теңшелетін киімдері, орындары және жарығы бар студиялық сапалы портреттік түсірілім."
    }
  },
  {
    id: "video-gen",
    icon: "video",
    title: {
      en: "AI Video Generation",
      ru: "AI Генерация Видео",
      kk: "AI Бейне Генерациясы"
    },
    price: "$599",
    desc: {
      en: "Cinematic commercial videos and ads, generated from text or image prompts, with fluid motion.",
      ru: "Кинематографичные рекламные видеоролики, сгенерированные по описанию или изображениям.",
      kk: "Мәтіндік немесе сурет сипаттамасы негізінде жасалған кинематографиялық жарнамалық бейнелер."
    }
  },
  {
    id: "invitation",
    icon: "mail",
    title: {
      en: "AI Invitation Design",
      ru: "AI Дизайн Пригласительных",
      kk: "AI Шақыру Билеттері"
    },
    price: "$149",
    desc: {
      en: "Luxury bespoke digital invitations for VIP galas, weddings, and corporate summits.",
      ru: "Люксовые персонализированные цифровые пригласительные для свадеб, гала-вечеров и саммитов.",
      kk: "Үйлену тойларына, гала-кештерге және саммиттерге арналған люкс цифрлық шақыру билеттері."
    }
  },
  {
    id: "product-photo",
    icon: "package",
    title: {
      en: "AI Product Photography",
      ru: "AI Предметная Съемка",
      kk: "AI Заттық Түсірілім"
    },
    price: "$349",
    desc: {
      en: "Hyper-realistic commercial renders of cosmetics, perfumes, watches and tech on luxury backdrops.",
      ru: "Гиперреалистичные коммерческие кадры косметики, парфюмерии, часов и техники на люкс-фонах.",
      kk: "Косметика, парфюмерия, сағаттар мен техниканың сәнді фондардағы гиперреалистік кадрлары."
    }
  },
  {
    id: "infographic",
    icon: "bar-chart",
    title: {
      en: "Marketplace Infographics",
      ru: "Инфографика для Маркетплейсов",
      kk: "Маркетплейс Инфографикасы"
    },
    price: "$199",
    desc: {
      en: "High-converting graphical cards and details optimized for Wildberries, Amazon, and Ozon.",
      ru: "Высококонверсионные карточки товаров с детальным инфографическим описанием для маркетплейсов.",
      kk: "Маркетплейстерге арналған егжей-тегжейлі инфографикалық сипаттамасы бар жоғары конверсиялы карточкалар."
    }
  },
  {
    id: "advertising",
    icon: "award",
    title: {
      en: "AI Advertising Creatives",
      ru: "AI Рекламные Креативы",
      kk: "AI Жарнамалық Креативтер"
    },
    price: "$249",
    desc: {
      en: "Eye-catching banner concepts and social ads specifically optimized for high click-through rates.",
      ru: "Привлекающие внимание баннеры и рекламные посты, оптимизированные под высокие конверсии.",
      kk: "Жоғары конверсияға оңтайландырылған, назар аударатын баннерлер мен жарнамалық жазбалар."
    }
  },
  {
    id: "banner-design",
    icon: "layout",
    title: {
      en: "AI Banner Design",
      ru: "AI Дизайн Баннеров",
      kk: "AI Баннер Дизайны"
    },
    price: "$179",
    desc: {
      en: "Modern widescreen banners for homepages, web platforms, and large scale billboards.",
      ru: "Современные широкоформатные баннеры для главных страниц сайтов и уличных билбордов.",
      kk: "Сайттардың басты беттеріне және көше билбордтарына арналған заманауи кең форматты баннерлер."
    }
  },
  {
    id: "social-media",
    icon: "instagram",
    title: {
      en: "Social Media Content",
      ru: "Контент для Соцсетей",
      kk: "Әлеуметтік Желі Контенті"
    },
    price: "$299",
    desc: {
      en: "A comprehensive aesthetic aesthetic pack of posts, stories, and reels styled to your brand guidelines.",
      ru: "Комплект эстетичного контента (посты, сторис, рилс), оформленный в едином стиле вашего бренда.",
      kk: "Брендіңіздің бірыңғай стилінде ресімделген эстетикалық контент жиынтығы (жазбалар, сторис, рилс)."
    }
  },
  {
    id: "prompt-eng",
    icon: "code",
    title: {
      en: "Prompt Engineering",
      ru: "Промпт Инжиниринг",
      kk: "Промпт Инжиниринг"
    },
    price: "$199/hr",
    desc: {
      en: "Tailored Midjourney, Stable Diffusion, and LLM prompts built specifically for your internal workflows.",
      ru: "Разработка специализированных промптов для Midjourney и Stable Diffusion под ваши рабочие процессы.",
      kk: "Жұмыс процестеріңізге арналған Midjourney және Stable Diffusion үшін арнайы промпттарды әзірлеу."
    }
  },
  {
    id: "consultation",
    icon: "message-square",
    title: {
      en: "AI Consultation",
      ru: "AI Консультация",
      kk: "AI Консультация"
    },
    price: "$150/hr",
    desc: {
      en: "1-on-1 strategic calls to integrate generative AI models and automation into your media pipeline.",
      ru: "Индивидуальные стратегические сессии по внедрению генеративного ИИ в ваши медиа-процессы.",
      kk: "Медиа-процестеріңізге генеративті ИИ енгізу бойынша жеке стратегиялық сессиялар."
    }
  }
];

const initialPortfolio = [
  {
    id: 1,
    category: "photos",
    title: {
      en: "Aura Fragrance Concept",
      ru: "Концепт Аромата Aura",
      kk: "Aura Хош Иіс Концепті"
    },
    desc: {
      en: "High-end luxury cosmetic presentation featuring liquid glass and mineral crystals.",
      ru: "Люксовая презентация косметики с использованием жидкого стекла и природных кристаллов.",
      kk: "Сұйық шыны мен табиғи кристалдарды қолдана отырып косметиканы сәнді ұсыну."
    },
    img: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    category: "product",
    title: {
      en: "Chronos Obsidian Watch",
      ru: "Часы Chronos Obsidian",
      kk: "Chronos Obsidian Сағаты"
    },
    desc: {
      en: "Luxury product shoot mimicking high-speed photography in volcanic sand settings.",
      ru: "Люксовая съемка часов на вулканическом песке с эффектом брызг и высокой выдержкой.",
      kk: "Вулкан құмында су шашырауы мен жоғары экспозиция әсері бар сәнді сағат түсірілімі."
    },
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    category: "branding",
    title: {
      en: "Minimalist Seoul Skincare",
      ru: "Сеульский Минималистичный Уход",
      kk: "Сеулдік Минималистік Күтім"
    },
    desc: {
      en: "Brand visual assets created for an eco-conscious luxury skin therapy line.",
      ru: "Бренд-активы, созданные для экологичной линейки косметики класса люкс.",
      kk: "Люкс класты экологиялық косметика желісіне арналған бренд-активтер."
    },
    img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 4,
    category: "invitations",
    title: {
      en: "Gala Golden Invitation",
      ru: "Золотое Пригласительное Гала",
      kk: "Алтын Гала Шақыру Билеті"
    },
    desc: {
      en: "Premium wedding invitation with gold-leaf foils and 3D glass texture aesthetics.",
      ru: "Премиальное пригласительное с золотым тиснением и эффектом 3D стекла.",
      kk: "Алтын жалатылған және 3D шыны әсері бар премиум шақыру билеті."
    },
    img: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 5,
    category: "videos",
    title: {
      en: "Silk & Glass Metamorphosis",
      ru: "Метаморфоза Шелка и Стекла",
      kk: "Жібек пен Шыны Метаморфозасы"
    },
    desc: {
      en: "Concept video render showcasing organic flowing fabrics in zero gravity.",
      ru: "Концептуальный рендер видео, демонстрирующий органично плывущий шелк в невесомости.",
      kk: "Салмақсыздықта органикалық түрде қалқыған жібекті көрсететін бейне концепт."
    },
    img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 6,
    category: "photos",
    title: {
      en: "Korean Glass Skin Model",
      ru: "Модель Korean Glass Skin",
      kk: "Korean Glass Skin Моделі"
    },
    desc: {
      en: "Premium studio portrait demonstrating advanced skin retouch and lighting.",
      ru: "Студийный портрет, демонстрирующий продвинутую ретушь и стеклянное сияние кожи.",
      kk: "Теріні терең өңдеу мен шыны тәрізді жылтырлықты көрсететін студиялық портрет."
    },
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80"
  }
];

const initialReviews = [
  {
    id: 1,
    name: "Yoon-Seo Park",
    role: "Art Director, Hera Cosmetics",
    rating: 5,
    text: {
      en: "NeuroMedia delivered stunning product visuals that exceeded our expectations. The glassmorphism backgrounds perfectly highlight our glass skin therapy line.",
      ru: "NeuroMedia предоставила великолепные предметные визуализации, которые превзошли все ожидания. Стеклянные фоны идеально подчеркнули нашу новую линейку.",
      kk: "NeuroMedia күткенімізден де асып түсетін тамаша заттық визуалдар ұсынды. Шыны фоны біздің жаңа өнімдер желісін керемет атап көрсетті."
    },
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: 2,
    name: "Alexander Volkov",
    role: "CEO, Prestige Homes",
    rating: 5,
    text: {
      en: "The AI Invitation designs they created for our luxury penthouse launch were spectacular. Our VIP clients were incredibly impressed by the quality.",
      ru: "Дизайн ИИ-пригласительных для запуска наших пентхаусов был потрясающим. Наши VIP-клиенты были глубоко впечатлены качеством.",
      kk: "Пентхаустарымыздың тұсаукесеріне арналған ИИ-шақыру билеттерінің дизайны керемет болды. VIP-клиенттеріміз сапаға өте риза болды."
    },
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: 3,
    name: "Aruzhan Kenesbay",
    role: "Founder, Qazaq Silk",
    rating: 5,
    text: {
      en: "Working with NeuroMedia transformed our branding. Their cinematic video loops captured the essence of Kazakh silk motion beautifully.",
      ru: "Работа с NeuroMedia преобразила наш брендинг. Их кинематографичные видеофрагменты великолепно передали плавность движения казахского шелка.",
      kk: "NeuroMedia-мен жұмыс біздің брендингімізді өзгертті. Олардың кинематографиялық бейнелері қазақ жібегінің қозғалысын тамаша жеткізді."
    },
    avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=150&h=150&q=80"
  }
];

const initialFAQs = [
  {
    question: {
      en: "How does the AI creative process work?",
      ru: "Как устроен процесс создания креатива с ИИ?",
      kk: "ИИ көмегімен креатив жасау процесі қалай жүреді?"
    },
    answer: {
      en: "We combine high-end prompt engineering, custom trained stable diffusion checkpoints, LORAs, and traditional art direction. First, you upload product references, then we generate multiple creative iterations, apply manual retouching, and supply you with high-resolution deliverables.",
      ru: "Мы сочетаем передовой промпт-инжиниринг, дообученные нейросети (LORA, Stable Diffusion) и традиционное художественное руководство. Сначала вы загружаете референсы, затем мы генерируем концепты, вручную ретушируем их до совершенства и передаем вам исходники в ультра-высоком качестве.",
      kk: "Біз озық промпт-инжинирингті, қосымша оқытылған нейрожелілерді (LORA, Stable Diffusion) және дәстүрлі көркемдік жетекшілікті біріктіреміз. Алдымен сіз референстерді жүктейсіз, содан кейін біз тұжырымдамаларды жасаймыз, оларды қолмен өңдейміз және сізге ультра жоғары сапалы файлдарды береміз."
    }
  },
  {
    question: {
      en: "What is the turnaround time for a project?",
      ru: "Каковы сроки выполнения проекта?",
      kk: "Жобаны орындау мерзімі қандай?"
    },
    answer: {
      en: "Standard photoshoots and product photography packages are delivered within 48 to 72 hours. Custom cinematic video generation takes 3 to 5 business days, depending on the complexity of motion and storyboards.",
      ru: "Стандартные фотосессии и пакеты предметной съемки доставляются в течение 48-72 часов. Создание кастомного кинематографичного видео занимает от 3 до 5 рабочих дней, в зависимости от сложности анимации.",
      kk: "Стандартты фотосессиялар мен заттық түсірілім пакеттері 48-72 сағат ішінде жеткізіледі. Кастомды кинематографиялық бейне жасау анимацияның күрделілігіне байланысты 3-тен 5 жұмыс күніне дейін созылады."
    }
  },
  {
    question: {
      en: "Do I get full commercial usage rights?",
      ru: "Получаю ли я полные коммерческие права?",
      kk: "Мен толық коммерциялық құқықтарды аламын ба?"
    },
    answer: {
      en: "Yes, once final payment is verified, you obtain full, unrestricted commercial usage and distribution rights for all visual assets generated for your brand.",
      ru: "Да, после подтверждения оплаты вы получаете полные, неограниченные коммерческие права на использование и распространение всех медиафайлов, созданных для вашего бренда.",
      kk: "Иә, төлем расталғаннан кейін сіз брендіңіз үшін жасалған барлық медиафайлдарды пайдалануға және таратуға толық, шектеусіз коммерциялық құқықтар аласыз."
    }
  },
  {
    question: {
      en: "Can I order custom integrations or consultation?",
      ru: "Могу ли я заказать индивидуальную интеграцию или консультацию?",
      kk: "Жеке интеграцияға немесе консультацияға тапсырыс бере аламын ба?"
    },
    answer: {
      en: "Absolutely. We offer tailored enterprise consulting and API integration pipelines for brands wishing to run automated high-volume product content creation internally. Book an AI Consultation to discuss terms.",
      ru: "Конечно. Мы предлагаем индивидуальный консалтинг для компаний и интеграцию API для брендов, желающих автоматизировать генерацию больших объемов предметного контента. Закажите AI-Консультацию для обсуждения.",
      kk: "Әрине. Біз ішкі өндірісте үлкен көлемдегі өнім контентін автоматты түрде жасағысы келетін брендтер үшін арнайы консалтинг пен API интеграциясын ұсынамыз. Толығырақ талқылау үшін AI консультациясына тапсырыс беріңіз."
    }
  }
];
