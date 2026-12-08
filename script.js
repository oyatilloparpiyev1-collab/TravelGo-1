/* ==========================================================================
   TRAVELGO — FULL INTERACTIVE APPLICATION LOGIC
   - 55+ Countries & 180 Curated Destinations
   - Automatic & Touch/Hover Carousel
   - 55 Hotels with Star & City Search
   - Demo Flight Search Engine
   - 6 Tour Packages
   - Persistent Cart (LocalStorage)
   - Register & Login Modal Validation + Demo Auth (LocalStorage)
   - Multi-language Support (UZ / EN / RU)
   - Dark / Light Theme (LocalStorage)
   - Leaflet.js Interactive World Map
   - Scroll Reveal & Hero Parallax
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     STORAGE KEYS & STATE
  ------------------------------------------------------------------------ */
  const STORAGE_KEYS = {
    CART: "travelgo_cart_v1",
    LANG: "travelgo_lang_v1",
    THEME: "travelgo_theme_v1",
    USERS: "travelgo_users_v1",
    SESSION: "travelgo_session_v1"
  };

  const state = {
    lang: localStorage.getItem(STORAGE_KEYS.LANG) || "uz",
    theme: localStorage.getItem(STORAGE_KEYS.THEME) || "light",
    cart: loadJSON(STORAGE_KEYS.CART, []),
    users: loadJSON(STORAGE_KEYS.USERS, []),
    currentUser: loadJSON(STORAGE_KEYS.SESSION, null),

    // Destinations filter & pagination
    destSearch: "",
    destCountry: "all",
    destCategory: "all",
    destDuration: "all",
    destSort: "featured",
    destPage: 1,
    destPerPage: 9,

    // Hotels filter & pagination
    hotelSearch: "",
    hotelStars: "all",
    hotelPage: 1,
    hotelPerPage: 6,

    // Carousel state
    carouselIndex: 0,
    carouselTimer: null,
    carouselPaused: false,

    // Leaflet map
    mapInstance: null,
    activeMapCountry: "Turkey"
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* ------------------------------------------------------------------------
     TRANSLATIONS (UZBEK, ENGLISH, RUSSIAN)
  ------------------------------------------------------------------------ */
  const I18N = {
    uz: {
      "nav.home": "Bosh sahifa",
      "nav.destinations": "Yo'nalishlar",
      "nav.hotels": "Mehmonxonalar",
      "nav.flights": "Aviachiplettar",
      "nav.tours": "Tur paketlar",
      "nav.about": "Biz haqimizda",
      "nav.contact": "Aloqa",
      "auth.login": "Kirish",
      "auth.register": "Ro'yxatdan o'tish",
      "auth.logout": "Chiqish",
      "hero.badge": "55+ Davlat • 180+ Saralangan Yo'nalish",
      "hero.title": "Explore The World With TravelGo",
      "hero.subtitle": "Your Journey Begins Here",
      "hero.exploreBtn": "Explore Now",
      "hero.bookBtn": "Book Your Trip",
      "search.country": "Davlat",
      "search.allCountries": "Barcha davlatlar (55+)",
      "search.date": "Sana",
      "search.travelers": "Sayohatchilar",
      "search.findBtn": "Qidirish",
      "carousel.tag": "Eng sara manzillar",
      "carousel.title": "Dunyo bo'ylab unutilmas joylar",
      "carousel.desc": "Avtomatik almashishni to'xtatish uchun kursor ustiga olib boring yoki strelkalar va nuqtalardan foydalaning.",
      "dest.tag": "180 Sayohat Yo'nalishi • 55+ Davlat",
      "dest.title": "Davlatlar va Sayohat Yo'nalishlari",
      "dest.desc": "Davlat, kategoriya, davomiylik, narx yoki reyting bo'yicha darhol filtrlash.",
      "map.tag": "Interaktiv Xarita",
      "map.title": "Sayohat Davlatlarini Xaritada Ko'ring",
      "map.desc": "Xaritadagi davlat markerini bosing va batafsil ma'lumot hamda yo'nalishlarni ko'ring.",
      "hotels.tag": "55+ Tanlangan Mehmonxona",
      "hotels.title": "Premium va Butik Mehmonxonalar",
      "hotels.desc": "Yulduzli reyting, xonalar haqida ma'lumot va savatchaga tezkor bron qilish.",
      "flights.tag": "Aviachiplettar",
      "flights.title": "Xalqaro Reoslarni Qidirish",
      "flights.desc": "Yo'nalish, sana va yo'lovchilar sonini tanlab demo reyslarni solishtiring.",
      "tours.tag": "Maxsus Paketlar",
      "tours.title": "Tur Paketlari",
      "tours.desc": "Standard, Premium, Luxury, Family, Adventure va Honeymoon paketlaridan tanlang.",
      "about.tag": "TravelGo Haqida",
      "about.title": "2016-yildan beri unutilmas sayohatlar",
      "about.p1": "TravelGo 55 dan ortiq davlat, 180 ta tayyor marshrut va ishonchli hamkorlar orqali sayohatchilarni dunyo bilan bog'laydi.",
      "about.p2": "Orollar, tog'lar, tarixiy shaharlar yoki romantik dam olish — har bir detal puxta rejalashtiriladi."
    },
    en: {
      "nav.home": "Home",
      "nav.destinations": "Destinations",
      "nav.hotels": "Hotels",
      "nav.flights": "Flights",
      "nav.tours": "Tours",
      "nav.about": "About Us",
      "nav.contact": "Contact",
      "auth.login": "Login",
      "auth.register": "Register",
      "auth.logout": "Logout",
      "hero.badge": "55+ Countries • 180+ Curated Journeys",
      "hero.title": "Explore The World With TravelGo",
      "hero.subtitle": "Your Journey Begins Here",
      "hero.exploreBtn": "Explore Now",
      "hero.bookBtn": "Book Your Trip",
      "search.country": "Country",
      "search.allCountries": "All Countries (55+)",
      "search.date": "Date",
      "search.travelers": "Travelers",
      "search.findBtn": "Search",
      "carousel.tag": "Signature Highlights",
      "carousel.title": "Iconic Places Around The Globe",
      "carousel.desc": "Hover over any slide to pause auto-play, swipe on touchscreens, or click arrows and dots to navigate.",
      "dest.tag": "180 Curated Routes • 55+ Countries",
      "dest.title": "Countries & Travel Destinations",
      "dest.desc": "Filter instant results by country name, category, duration, price, or rating.",
      "map.tag": "Interactive Globe",
      "map.title": "Explore Destinations On The Map",
      "map.desc": "Click any country marker on the interactive map to view travel highlights, climate, starting prices, and jump to routes.",
      "hotels.tag": "55+ Handpicked Properties",
      "hotels.title": "Luxury & Boutique Hotels",
      "hotels.desc": "Verified star ratings, room details, and instant booking into your travel cart.",
      "flights.tag": "Flight Booking",
      "flights.title": "Search International Flights",
      "flights.desc": "Find routes, compare schedules, and add flight tickets directly to your booking bag.",
      "tours.tag": "Tailored Experiences",
      "tours.title": "Exclusive Tour Packages",
      "tours.desc": "Choose from Standard, Premium, Luxury, Family, Adventure, and Honeymoon packages.",
      "about.tag": "About TravelGo",
      "about.title": "Crafting Unforgettable Journeys Since 2016",
      "about.p1": "TravelGo connects curious explorers with over 55 countries, 180 curated itineraries, and trusted hospitality partners worldwide.",
      "about.p2": "Whether you seek tranquil tropical islands, alpine trails, historic capitals, or romantic escapes, every detail is crafted with care."
    },
    ru: {
      "nav.home": "Главная",
      "nav.destinations": "Направления",
      "nav.hotels": "Отели",
      "nav.flights": "Авиабилеты",
      "nav.tours": "Туры",
      "nav.about": "О нас",
      "nav.contact": "Контакты",
      "auth.login": "Войти",
      "auth.register": "Регистрация",
      "auth.logout": "Выйти",
      "hero.badge": "55+ Стран • 180+ Маршрутов",
      "hero.title": "Explore The World With TravelGo",
      "hero.subtitle": "Your Journey Begins Here",
      "hero.exploreBtn": "Explore Now",
      "hero.bookBtn": "Book Your Trip",
      "search.country": "Страна",
      "search.allCountries": "Все страны (55+)",
      "search.date": "Дата",
      "search.travelers": "Путешественники",
      "search.findBtn": "Поиск",
      "carousel.tag": "Лучшие места",
      "carousel.title": "Знаковые места по всему миру",
      "carousel.desc": "Наведите курсор на слайд для паузы, свайпайте на смартфоне или используйте стрелки и точки.",
      "dest.tag": "180 Маршрутов • 55+ Стран",
      "dest.title": "Страны и Туристические Направления",
      "dest.desc": "Мгновенная фильтрация по стране, категории, длительности, цене или рейтингу.",
      "map.tag": "Интерактивная Карта",
      "map.title": "Направления На Интерактивной Карте",
      "map.desc": "Нажмите на маркер страны на карте, чтобы увидеть описание, сезон, цены и маршруты.",
      "hotels.tag": "55+ Проверенных Отелей",
      "hotels.title": "Роскошные и Бутик-Отели",
      "hotels.desc": "Звездный рейтинг, описание номеров и быстрое добавление в корзину.",
      "flights.tag": "Авиабилеты",
      "flights.title": "Поиск Международных Рейсов",
      "flights.desc": "Сравнивайте демо-рейсы по направлению, датам и числу пассажиров.",
      "tours.tag": "Особые Программы",
      "tours.title": "Турпакеты",
      "tours.desc": "Выберите Standard, Premium, Luxury, Family, Adventure или Honeymoon пакет.",
      "about.tag": "О TravelGo",
      "about.title": "Создаем незабываемые путешествия с 2016 года",
      "about.p1": "TravelGo объединяет 55+ стран, 180 продуманных маршрутов и надежных партнеров по всему миру.",
      "about.p2": "Острова, горы, столицы или романтический отдых — каждая деталь продумана до мелочей."
    }
  };

  function applyLanguage(lang) {
    state.lang = I18N[lang] ? lang : "uz";
    saveJSON(STORAGE_KEYS.LANG, state.lang);
    document.documentElement.lang = state.lang;
    const dict = I18N[state.lang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });
  }

  /* ------------------------------------------------------------------------
     THEME (DARK / LIGHT MODE)
  ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    saveJSON(STORAGE_KEYS.THEME, state.theme);
    document.documentElement.setAttribute("data-theme", state.theme);

    const icon = document.querySelector("#themeToggle i");
    if (icon) {
      icon.className = state.theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
  }

  /* ------------------------------------------------------------------------
     CURATED MEDIA PHOTOS (MATCHING REGIONS & SCENES)
  ------------------------------------------------------------------------ */
  const PHOTOS = {
    turkey: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80",
    cappadocia: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=900&q=80",
    france: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=80",
    italy: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=900&q=80",
    venice: "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=900&q=80",
    japan: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80",
    korea: "https://images.unsplash.com/photo-1538485399081-719137755412?auto=format&fit=crop&w=900&q=80",
    usa: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=900&q=80",
    uae: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
    switzerland: "https://images.unsplash.com/photo-1530122046265-a5d5351b1014?auto=format&fit=crop&w=900&q=80",
    germany: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=900&q=80",
    spain: "https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=900&q=80",
    egypt: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=900&q=80",
    maldives: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80",
    thailand: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=900&q=80",
    indonesia: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
    uk: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80",
    greece: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=900&q=80",
    iceland: "https://images.unsplash.com/photo-1476610182048-b716b8518aae?auto=format&fit=crop&w=900&q=80",
    norway: "https://images.unsplash.com/photo-1507272931001-fc06c17e4f43?auto=format&fit=crop&w=900&q=80",
    peru: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&w=900&q=80",
    morocco: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=900&q=80",
    singapore: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80",
    australia: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=900&q=80",
    hotelLuxury: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
    hotelResort: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
    hotelBoutique: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80",
    hotelSuite: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80"
  };

  /* ------------------------------------------------------------------------
     55+ COUNTRIES METADATA (FOR FILTERING, MAP & 180 DESTINATIONS)
  ------------------------------------------------------------------------ */
  const COUNTRIES_DATA = [
    { name: "Turkey", uz: "Turkiya", region: "Europe & Asia", capital: "Ankara", lat: 39.93, lng: 32.86, season: "Apr – Oct", img: PHOTOS.turkey, cities: ["Istanbul", "Cappadocia", "Antalya", "Bodrum"], desc: "Iconic Bosphorus straits, Cappadocia fairy chimneys, turquoise coastlines, and vibrant bazaars." },
    { name: "France", uz: "Fransiya", region: "Western Europe", capital: "Paris", lat: 46.22, lng: 2.21, season: "Apr – Oct", img: PHOTOS.france, cities: ["Paris", "Nice", "Lyon", "Chamonix"], desc: "Art museums, Eiffel Tower vistas, French Riviera beaches, and Alpine peaks." },
    { name: "Italy", uz: "Italiya", region: "Southern Europe", capital: "Rome", lat: 41.87, lng: 12.56, season: "Apr – Oct", img: PHOTOS.italy, cities: ["Rome", "Venice", "Florence", "Amalfi"], desc: "Ancient Roman heritage, Renaissance art, Venetian canals, and coastal cliffs." },
    { name: "Japan", uz: "Yaponiya", region: "East Asia", capital: "Tokyo", lat: 36.20, lng: 138.25, season: "Mar – May, Oct – Nov", img: PHOTOS.japan, cities: ["Tokyo", "Kyoto", "Osaka", "Hakone"], desc: "Futuristic skylines blended with serene temples, cherry blossoms, and bullet trains." },
    { name: "South Korea", uz: "Janubiy Koreya", region: "East Asia", capital: "Seoul", lat: 35.90, lng: 127.76, season: "Apr – Jun, Sep – Nov", img: PHOTOS.korea, cities: ["Seoul", "Busan", "Jeju Island", "Gyeongju"], desc: "Royal palaces, coastal cliffs of Jeju, vibrant street food, and modern design." },
    { name: "USA", uz: "AQSH", region: "North America", capital: "Washington, D.C.", lat: 39.82, lng: -98.57, season: "May – Oct", img: PHOTOS.usa, cities: ["New York", "San Francisco", "Maui", "Las Vegas"], desc: "Skyscrapers, national parks, Pacific coastlines, and world-class entertainment." },
    { name: "UAE", uz: "BAA", region: "Middle East", capital: "Abu Dhabi", lat: 24.45, lng: 54.37, season: "Nov – Mar", img: PHOTOS.uae, cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ras Al Khaimah"], desc: "Desert safaris, architectural marvels, luxury shopping, and Arabian Gulf resorts." },
    { name: "Switzerland", uz: "Shveytsariya", region: "Central Europe", capital: "Bern", lat: 46.81, lng: 8.22, season: "Jun – Sep, Dec – Mar", img: PHOTOS.switzerland, cities: ["Zermatt", "Interlaken", "Lucerne", "Zurich"], desc: "Snow-capped Matterhorn peaks, crystal alpine lakes, and scenic panoramic railways." },
    { name: "Germany", uz: "Germaniya", region: "Central Europe", capital: "Berlin", lat: 51.16, lng: 10.45, season: "May – Sep", img: PHOTOS.germany, cities: ["Berlin", "Munich", "Hamburg", "Bavaria"], desc: "Historic castles, Bavarian Alps, lively cultural capitals, and Rhine valleys." },
    { name: "Spain", uz: "Ispaniya", region: "Southern Europe", capital: "Madrid", lat: 40.46, lng: -3.74, season: "Apr – Oct", img: PHOTOS.spain, cities: ["Barcelona", "Madrid", "Seville", "Mallorca"], desc: "Gaudí architecture, flamenco rhythms, Mediterranean islands, and sunny plazas." },
    { name: "Egypt", uz: "Misr", region: "North Africa", capital: "Cairo", lat: 26.82, lng: 30.80, season: "Oct – Apr", img: PHOTOS.egypt, cities: ["Cairo", "Luxor", "Sharm El Sheikh", "Aswan"], desc: "Ancient pyramids, Nile river cruises, pharaonic temples, and Red Sea coral reefs." },
    { name: "Maldives", uz: "Maldiv orollari", region: "Indian Ocean", capital: "Male", lat: 3.20, lng: 73.22, season: "Nov – Apr", img: PHOTOS.maldives, cities: ["Male Atoll", "Baa Atoll", "Ari Atoll"], desc: "Overwater villas, turquoise lagoons, white sand atolls, and vibrant marine life." },
    { name: "Thailand", uz: "Tailand", region: "Southeast Asia", capital: "Bangkok", lat: 15.87, lng: 100.99, season: "Nov – Mar", img: PHOTOS.thailand, cities: ["Bangkok", "Phuket", "Chiang Mai", "Krabi"], desc: "Golden temples, limestone bays, tropical jungles, and renowned culinary markets." },
    { name: "Indonesia", uz: "Indoneziya", region: "Southeast Asia", capital: "Jakarta", lat: -0.78, lng: 113.92, season: "May – Sep", img: PHOTOS.indonesia, cities: ["Bali (Ubud)", "Seminyak", "Lombok", "Yogyakarta"], desc: "Emerald rice terraces, volcanic peaks, surf beaches, and rich island traditions." },
    { name: "United Kingdom", uz: "Buyuk Britaniya", region: "Northern Europe", capital: "London", lat: 55.37, lng: -3.43, season: "May – Sep", img: PHOTOS.uk, cities: ["London", "Edinburgh", "Bath", "Scottish Highlands"], desc: "Royal heritage, theatrical West End, historic universities, and dramatic highlands." },
    { name: "Greece", uz: "Gretsiya", region: "Southern Europe", capital: "Athens", lat: 39.07, lng: 21.82, img: PHOTOS.greece, cities: ["Santorini", "Athens", "Mykonos", "Crete"], desc: "Whitewashed cliffside villages, Aegean sunsets, and classical antiquity." },
    { name: "Iceland", uz: "Islandiya", region: "North Atlantic", capital: "Reykjavik", lat: 64.96, lng: -19.02, img: PHOTOS.iceland, cities: ["Reykjavik", "Vik", "Akureyri"], desc: "Northern lights, geothermal lagoons, basalt waterfalls, and glaciers." },
    { name: "Norway", uz: "Norvegiya", region: "Northern Europe", capital: "Oslo", lat: 60.47, lng: 8.46, img: PHOTOS.norway, cities: ["Bergen", "Tromso", "Oslo", "Geiranger"], desc: "Deep coastal fjords, midnight sun, Arctic wildlife, and scenic rail routes." },
    { name: "Peru", uz: "Peru", region: "South America", capital: "Lima", lat: -9.19, lng: -75.01, img: PHOTOS.peru, cities: ["Cusco", "Machu Picchu", "Lima"], desc: "Incan citadel ruins, Sacred Valley peaks, and Andean heritage." },
    { name: "Morocco", uz: "Marokash", region: "North Africa", capital: "Rabat", lat: 31.79, lng: -7.09, img: PHOTOS.morocco, cities: ["Marrakech", "Chefchaouen", "Casablanca"], desc: "Blue medinas, spice souks, Atlas mountain passes, and Sahara dunes." },
    { name: "Singapore", uz: "Singapur", region: "Southeast Asia", capital: "Singapore", lat: 1.35, lng: 103.81, img: PHOTOS.singapore, cities: ["Marina Bay", "Sentosa"], desc: "Futuristic botanical gardens, sky pools, and diverse culinary neighborhoods." },
    { name: "Australia", uz: "Avstraliya", region: "Oceania", capital: "Canberra", lat: -25.27, lng: 133.77, img: PHOTOS.australia, cities: ["Sydney", "Melbourne", "Cairns"], desc: "Harbor landmarks, Great Barrier Reef adventures, and coastal lifestyle." },
    // Additional 33 countries to exceed 55+ countries cleanly
    { name: "Canada", uz: "Kanada", region: "North America", capital: "Ottawa", lat: 56.13, lng: -106.34, cities: ["Banff", "Vancouver", "Toronto"], img: PHOTOS.switzerland },
    { name: "Brazil", uz: "Braziliya", region: "South America", capital: "Brasilia", lat: -14.23, lng: -51.92, cities: ["Rio de Janeiro", "Iguazu"], img: PHOTOS.indonesia },
    { name: "Mexico", uz: "Meksika", region: "North America", capital: "Mexico City", lat: 23.63, lng: -102.55, cities: ["Cancun", "Mexico City"], img: PHOTOS.spain },
    { name: "Portugal", uz: "Portugaliya", region: "Southern Europe", capital: "Lisbon", lat: 39.39, lng: -8.22, cities: ["Lisbon", "Porto", "Algarve"], img: PHOTOS.italy },
    { name: "Netherlands", uz: "Niderlandiya", region: "Western Europe", capital: "Amsterdam", lat: 52.13, lng: 5.29, cities: ["Amsterdam", "Rotterdam"], img: PHOTOS.germany },
    { name: "Austria", uz: "Avstriya", region: "Central Europe", capital: "Vienna", lat: 47.51, lng: 14.55, cities: ["Vienna", "Salzburg", "Hallstatt"], img: PHOTOS.switzerland },
    { name: "Czechia", uz: "Chexiya", region: "Central Europe", capital: "Prague", lat: 49.81, lng: 15.47, cities: ["Prague", "Cesky Krumlov"], img: PHOTOS.germany },
    { name: "Croatia", uz: "Xorvatiya", region: "Southern Europe", capital: "Zagreb", lat: 45.10, lng: 15.20, cities: ["Dubrovnik", "Split"], img: PHOTOS.greece },
    { name: "Hungary", uz: "Vengriya", region: "Central Europe", capital: "Budapest", lat: 47.16, lng: 19.50, cities: ["Budapest"], img: PHOTOS.germany },
    { name: "Poland", uz: "Polsha", region: "Central Europe", capital: "Warsaw", lat: 51.91, lng: 19.14, cities: ["Krakow", "Warsaw"], img: PHOTOS.germany },
    { name: "Sweden", uz: "Shvetsiya", region: "Northern Europe", capital: "Stockholm", lat: 60.12, lng: 18.64, cities: ["Stockholm", "Gothenburg"], img: PHOTOS.norway },
    { name: "Denmark", uz: "Daniya", region: "Northern Europe", capital: "Copenhagen", lat: 56.26, lng: 9.50, cities: ["Copenhagen"], img: PHOTOS.uk },
    { name: "Finland", uz: "Finlandiya", region: "Northern Europe", capital: "Helsinki", lat: 61.92, lng: 25.74, cities: ["Helsinki", "Lapland"], img: PHOTOS.iceland },
    { name: "Ireland", uz: "Irlandiya", region: "Northern Europe", capital: "Dublin", lat: 53.14, lng: -7.69, cities: ["Dublin", "Galway"], img: PHOTOS.uk },
    { name: "Belgium", uz: "Belgiya", region: "Western Europe", capital: "Brussels", lat: 50.50, lng: 4.46, cities: ["Brussels", "Bruges"], img: PHOTOS.france },
    { name: "Vietnam", uz: "Vyetnam", region: "Southeast Asia", capital: "Hanoi", lat: 14.05, lng: 108.27, cities: ["Ha Long Bay", "Da Nang", "Hanoi"], img: PHOTOS.thailand },
    { name: "Malaysia", uz: "Malayziya", region: "Southeast Asia", capital: "Kuala Lumpur", lat: 4.21, lng: 101.97, cities: ["Kuala Lumpur", "Langkawi"], img: PHOTOS.singapore },
    { name: "India", uz: "Hindiston", region: "South Asia", capital: "New Delhi", lat: 20.59, lng: 78.96, cities: ["Jaipur", "Agra", "Kerala"], img: PHOTOS.egypt },
    { name: "Sri Lanka", uz: "Shri-Lanka", region: "South Asia", capital: "Sri Jayawardenepura Kotte", lat: 7.87, lng: 80.77, cities: ["Ella", "Galle", "Kandy"], img: PHOTOS.indonesia },
    { name: "Nepal", uz: "Nepal", region: "South Asia", capital: "Kathmandu", lat: 28.39, lng: 84.12, cities: ["Kathmandu", "Pokhara"], img: PHOTOS.switzerland },
    { name: "Qatar", uz: "Qatar", region: "Middle East", capital: "Doha", lat: 25.35, lng: 51.18, cities: ["Doha"], img: PHOTOS.uae },
    { name: "Saudi Arabia", uz: "Saudiya Arabistoni", region: "Middle East", capital: "Riyadh", lat: 23.88, lng: 45.07, cities: ["Riyadh", "AlUla", "Jeddah"], img: PHOTOS.egypt },
    { name: "Jordan", uz: "Iordaniya", region: "Middle East", capital: "Amman", lat: 30.58, lng: 36.23, cities: ["Petra", "Wadi Rum"], img: PHOTOS.egypt },
    { name: "Oman", uz: "Ummon", region: "Middle East", capital: "Muscat", lat: 21.47, lng: 55.97, cities: ["Muscat", "Salalah"], img: PHOTOS.uae },
    { name: "South Africa", uz: "Janubiy Afrika", region: "Southern Africa", capital: "Pretoria", lat: -30.55, lng: 22.93, cities: ["Cape Town", "Kruger"], img: PHOTOS.morocco },
    { name: "Kenya", uz: "Keniya", region: "East Africa", capital: "Nairobi", lat: -0.02, lng: 37.90, cities: ["Nairobi", "Maasai Mara"], img: PHOTOS.morocco },
    { name: "Tanzania", uz: "Tanzaniya", region: "East Africa", capital: "Dodoma", lat: -6.36, lng: 34.88, cities: ["Zanzibar", "Serengeti"], img: PHOTOS.maldives },
    { name: "New Zealand", uz: "Yangi Zelandiya", region: "Oceania", capital: "Wellington", lat: -40.90, lng: 174.88, cities: ["Queenstown", "Auckland"], img: PHOTOS.australia },
    { name: "Argentina", uz: "Argentina", region: "South America", capital: "Buenos Aires", lat: -38.41, lng: -63.61, cities: ["Buenos Aires", "Patagonia"], img: PHOTOS.peru },
    { name: "Chile", uz: "Chili", region: "South America", capital: "Santiago", lat: -35.67, lng: -71.54, cities: ["Santiago", "Atacama"], img: PHOTOS.peru },
    { name: "Cyprus", uz: "Kipr", region: "Southern Europe", capital: "Nicosia", lat: 35.12, lng: 33.42, cities: ["Limassol", "Paphos"], img: PHOTOS.greece },
    { name: "Georgia", uz: "Gruziya", region: "Caucasus", capital: "Tbilisi", lat: 42.31, lng: 43.35, cities: ["Tbilisi", "Batumi", "Kazbegi"], img: PHOTOS.turkey },
    { name: "Azerbaijan", uz: "Ozarbayjon", region: "Caucasus", capital: "Baku", lat: 40.14, lng: 47.57, cities: ["Baku", "Gabala"], img: PHOTOS.turkey }
  ];

  /* ------------------------------------------------------------------------
     GENERATE 180 CURATED TRAVEL DESTINATIONS ACROSS 55+ COUNTRIES
  ------------------------------------------------------------------------ */
  const CATEGORIES = [
    "Beach & Islands",
    "Culture & History",
    "Mountains & Nature",
    "City & Luxury",
    "Adventure"
  ];

  function buildDestinationsDataset() {
    const list = [];
    let idCounter = 1;

    // Rich featured entries first
    const featuredSeeds = [
      { country: "Turkey", city: "Istanbul & Cappadocia", title: "Bosphorus & Balloon Escape", price: 890, days: 6, rating: 4.9, category: "Culture & History", img: PHOTOS.cappadocia },
      { country: "France", city: "Paris", title: "Seine Lights & Louvre Grand Tour", price: 1340, days: 5, rating: 4.9, category: "City & Luxury", img: PHOTOS.france },
      { country: "Italy", city: "Rome, Venice & Florence", title: "Classic Italian Renaissance", price: 1490, days: 7, rating: 4.8, category: "Culture & History", img: PHOTOS.italy },
      { country: "Japan", city: "Tokyo & Kyoto", title: "Shrines, Neon & Bullet Train", price: 2150, days: 9, rating: 5.0, category: "Culture & History", img: PHOTOS.japan },
      { country: "South Korea", city: "Seoul & Jeju Island", title: "Palaces & Volcanic Coast", price: 1780, days: 8, rating: 4.9, category: "City & Luxury", img: PHOTOS.korea },
      { country: "USA", city: "New York & San Francisco", title: "East to West Coast Highlights", price: 2290, days: 10, rating: 4.8, category: "City & Luxury", img: PHOTOS.usa },
      { country: "UAE", city: "Dubai & Abu Dhabi", title: "Skyline & Desert Luxury", price: 1120, days: 5, rating: 4.9, category: "City & Luxury", img: PHOTOS.uae },
      { country: "Switzerland", city: "Zermatt & Lucerne", title: "Glacier Express & Alpine Lakes", price: 2450, days: 7, rating: 5.0, category: "Mountains & Nature", img: PHOTOS.switzerland },
      { country: "Germany", city: "Berlin & Bavarian Alps", title: "Heritage & Alpine Castles", price: 1190, days: 6, rating: 4.7, category: "Culture & History", img: PHOTOS.germany },
      { country: "Spain", city: "Barcelona & Madrid", title: "Mediterranean Art & Tapas", price: 1260, days: 6, rating: 4.8, category: "Culture & History", img: PHOTOS.spain },
      { country: "Egypt", city: "Cairo, Luxor & Red Sea", title: "Pyramids & Nile Discovery", price: 960, days: 7, rating: 4.8, category: "Adventure", img: PHOTOS.egypt },
      { country: "Maldives", city: "Baa Atoll", title: "Overwater Lagoon Sanctuary", price: 2690, days: 6, rating: 5.0, category: "Beach & Islands", img: PHOTOS.maldives },
      { country: "Thailand", city: "Bangkok, Phuket & Krabi", title: "Tropical Islands & Temples", price: 1180, days: 8, rating: 4.8, category: "Beach & Islands", img: PHOTOS.thailand },
      { country: "Indonesia", city: "Bali (Ubud & Seminyak)", title: "Rice Terraces & Ocean Sunset", price: 1320, days: 8, rating: 4.9, category: "Beach & Islands", img: PHOTOS.indonesia },
      { country: "United Kingdom", city: "London & Edinburgh", title: "Royal Capitals & Highlands", price: 1580, days: 7, rating: 4.8, category: "Culture & History", img: PHOTOS.uk }
    ];

    featuredSeeds.forEach((item) => {
      const cMeta = COUNTRIES_DATA.find((c) => c.name === item.country);
      list.push({
        id: `dest-${idCounter++}`,
        country: item.country,
        countryUz: cMeta ? cMeta.uz : item.country,
        city: item.city,
        title: item.title,
        price: item.price,
        days: item.days,
        rating: item.rating,
        category: item.category,
        img: item.img,
        summary: `Curated ${item.days}-day journey through ${item.city} in ${item.country}, including guided experiences, handpicked stays, and airport transfers.`
      });
    });

    // Generate remaining items up to 180 across all 55+ countries
    const experiencePrefixes = [
      "Panoramic Discovery",
      "Coastal & Scenic Escape",
      "Cultural Heritage Trail",
      "Peak & Valley Expedition",
      "Signature City & Nature"
    ];

    let idx = 0;
    while (list.length < 180) {
      const c = COUNTRIES_DATA[idx % COUNTRIES_DATA.length];
      const cities = c.cities && c.cities.length ? c.cities : [c.capital];
      const city = cities[list.length % cities.length];
      const category = CATEGORIES[(list.length + idx) % CATEGORIES.length];
      const days = 3 + ((list.length * 2) % 9); // 3 to 11 days
      const price = 650 + ((list.length * 73) % 2350);
      const ratingNumber = (4.5 + ((list.length % 6) * 0.1)).toFixed(1);
      const rating = Math.min(5.0, parseFloat(ratingNumber));
      const prefix = experiencePrefixes[list.length % experiencePrefixes.length];

      list.push({
        id: `dest-${idCounter++}`,
        country: c.name,
        countryUz: c.uz,
        city,
        title: `${city} ${prefix}`,
        price,
        days,
        rating,
        category,
        img: c.img || PHOTOS.turkey,
        summary: `Explore ${city}, ${c.name} (${c.uz}) on a ${days}-day ${category.toLowerCase()} route crafted by TravelGo specialists.`
      });

      idx++;
    }

    return list;
  }

  const DESTINATIONS = buildDestinationsDataset();

  /* ------------------------------------------------------------------------
     GENERATE 55 HOTELS ACROSS COUNTRIES & CITIES
  ------------------------------------------------------------------------ */
  function buildHotelsDataset() {
    const hotelBrands = [
      "Grand Azure Palace",
      "Mirage Horizon Resort",
      "Velvet Crown Hotel",
      "Solstice Boutique Suites",
      "Imperial Oasis Retreat",
      "Blue Lagoon Villas",
      "Metropol Sky Residence",
      "Alpine Crest Lodge"
    ];
    const roomTypes = [
      "Deluxe King Room, Sea/City View, Breakfast Included",
      "Executive Suite, Private Balcony, Spa Access",
      "Family Connecting Suite, Lounge Access, Free Wi-Fi",
      "Panoramic Villa, Heated Pool, Airport Shuttle"
    ];
    const hotelImgs = [PHOTOS.hotelLuxury, PHOTOS.hotelResort, PHOTOS.hotelBoutique, PHOTOS.hotelSuite];

    const hotels = [];
    for (let i = 0; i < 55; i++) {
      const c = COUNTRIES_DATA[i % COUNTRIES_DATA.length];
      const city = (c.cities && c.cities[i % c.cities.length]) || c.capital;
      const brand = hotelBrands[i % hotelBrands.length];
      const stars = i % 3 === 0 ? 4 : 5;
      const pricePerNight = stars === 5 ? 190 + ((i * 29) % 420) : 110 + ((i * 19) % 140);

      hotels.push({
        id: `hotel-${i + 1}`,
        name: `${brand} ${city}`,
        country: c.name,
        city,
        stars,
        pricePerNight,
        roomsInfo: roomTypes[i % roomTypes.length],
        img: hotelImgs[i % hotelImgs.length]
      });
    }
    return hotels;
  }

  const HOTELS = buildHotelsDataset();

  /* ------------------------------------------------------------------------
     CAROUSEL SLIDES DATA
  ------------------------------------------------------------------------ */
  const CAROUSEL_SLIDES = [
    {
      tag: "Maldives • Indian Ocean",
      title: "Crystal Waters & Overwater Bliss",
      desc: "Wake up above turquoise lagoons with private sun decks, coral snorkeling, and sunset dining.",
      img: PHOTOS.maldives,
      targetCountry: "Maldives"
    },
    {
      tag: "Japan • East Asia",
      title: "Timeless Kyoto & Electric Tokyo",
      desc: "Experience serene bamboo groves, lantern-lit alleys, Michelin dining, and high-speed rail.",
      img: PHOTOS.japan,
      targetCountry: "Japan"
    },
    {
      tag: "Turkey • Europe & Asia",
      title: "Sunrise Balloons Over Cappadocia",
      desc: "Soar above sculpted valleys and pair ancient Istanbul wonders with Aegean coastal charm.",
      img: PHOTOS.cappadocia,
      targetCountry: "Turkey"
    },
    {
      tag: "Switzerland • Central Europe",
      title: "Majestic Alpine Peaks & Scenic Rails",
      desc: "Journey through snow-dusted mountain passes, emerald lakes, and charming Swiss villages.",
      img: PHOTOS.switzerland,
      targetCountry: "Switzerland"
    },
    {
      tag: "Italy • Southern Europe",
      title: "Canals of Venice & Roman Classics",
      desc: "Discover timeless architecture, artisan cuisine, and sun-drenched Mediterranean coastlines.",
      img: PHOTOS.venice,
      targetCountry: "Italy"
    }
  ];

  /* ------------------------------------------------------------------------
     6 TOUR PACKAGES DATA
  ------------------------------------------------------------------------ */
  const TOUR_PACKAGES = [
    {
      id: "pkg-standard",
      tier: "Standard",
      name: "Standard Explorer",
      duration: "5 – 6 Days",
      price: 790,
      featured: false,
      features: [
        "3–4 star central hotel accommodation",
        "Daily breakfast included",
        "Airport arrival & departure transfer",
        "Guided city walking tour",
        "24/7 online travel support"
      ]
    },
    {
      id: "pkg-premium",
      tier: "Premium",
      name: "Premium Comfort",
      duration: "7 – 8 Days",
      price: 1450,
      featured: true,
      features: [
        "4–5 star curated hotels with views",
        "Daily breakfast + 3 signature dinners",
        "Private city & excursion transfers",
        "Skip-the-line attraction passes",
        "Dedicated TravelGo trip coordinator"
      ]
    },
    {
      id: "pkg-luxury",
      tier: "Luxury",
      name: "Luxury Royal",
      duration: "8 – 10 Days",
      price: 2890,
      featured: false,
      features: [
        "5-star luxury suites & resorts",
        "Fine dining & private tasting experiences",
        "Chauffeured luxury vehicle & VIP lounge",
        "Private local historian or guide",
        "Complimentary spa or yacht session"
      ]
    },
    {
      id: "pkg-family",
      tier: "Family Tour",
      name: "Family Bond Adventure",
      duration: "7 Days",
      price: 1690,
      featured: false,
      features: [
        "Family suites or connecting rooms",
        "Kid-friendly theme parks & interactive tours",
        "Flexible pace & stress-free transfers",
        "All-day family activity passes",
        "Child-friendly dining recommendations"
      ]
    },
    {
      id: "pkg-adventure",
      tier: "Adventure Tour",
      name: "Wild & Summit Quest",
      duration: "8 Days",
      price: 1590,
      featured: false,
      features: [
        "Mountain treks, desert safaris & water sports",
        "Certified outdoor adventure guides",
        "Eco-lodges & scenic basecamps",
        "Safety gear & expedition briefing",
        "Action photo & route logbook"
      ]
    },
    {
      id: "pkg-honeymoon",
      tier: "Honeymoon Tour",
      name: "Romantic Honeymoon",
      duration: "7 Days",
      price: 2350,
      featured: false,
      features: [
        "Romantic ocean or mountain suite upgrade",
        "Candlelit sunset dinner & welcome amenities",
        "Private couple photoshoot session",
        "Couples spa & wellness ritual",
        "Private transfers throughout"
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     TOAST HELPER
  ------------------------------------------------------------------------ */
  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const iconMap = {
      success: "fa-circle-check",
      error: "fa-circle-exclamation",
      warning: "fa-triangle-exclamation",
      info: "fa-circle-info"
    };

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${iconMap[type] || iconMap.info}"></i><span>${escapeHTML(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(24px)";
      toast.style.transition = "0.3s ease";
      setTimeout(() => toast.remove(), 320);
    }, 3200);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     NAVBAR, MOBILE HAMBURGER & SCROLL SPY
  ------------------------------------------------------------------------ */
  function initNavbar() {
    const navbar = document.getElementById("navbar");
    const hamburger = document.getElementById("hamburgerBtn");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-link");

    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 24) {
          navbar.classList.add("scrolled");
        } else {
          navbar.classList.remove("scrolled");
        }

        // Update active nav link based on scroll position
        const scrollPos = window.scrollY + 130;
        document.querySelectorAll("main section[id]").forEach((sec) => {
          const top = sec.offsetTop;
          const height = sec.offsetHeight;
          const id = sec.getAttribute("id");
          if (scrollPos >= top && scrollPos < top + height) {
            navLinks.forEach((lnk) => {
              lnk.classList.toggle("active", lnk.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { passive: true }
    );

    hamburger.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      hamburger.classList.toggle("open", isOpen);
      hamburger.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        hamburger.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------------
     HERO PARALLAX & SEARCH FORM
  ------------------------------------------------------------------------ */
  function initHero() {
    const parallaxEl = document.getElementById("heroParallaxBg");
    const countrySelect = document.getElementById("heroCountrySelect");
    const dateInput = document.getElementById("heroDateInput");
    const searchForm = document.getElementById("heroSearchForm");

    // Set default date to 14 days from today
    if (dateInput) {
      const future = new Date(Date.now() + 14 * 86400000);
      dateInput.min = new Date().toISOString().split("T")[0];
      dateInput.value = future.toISOString().split("T")[0];
    }

    // Populate country options
    if (countrySelect) {
      COUNTRIES_DATA.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = `${c.name} (${c.uz})`;
        countrySelect.appendChild(opt);
      });
    }

    // Subtle GPU parallax on scroll
    window.addEventListener(
      "scroll",
      () => {
        if (!parallaxEl || window.innerWidth < 768) return;
        const offset = Math.min(window.scrollY * 0.25, 140);
        parallaxEl.style.transform = `translate3d(0, ${offset}px, 0)`;
      },
      { passive: true }
    );

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const chosenCountry = countrySelect.value;
        const chosenDate = dateInput.value;
        const travelers = document.getElementById("heroTravelersSelect").value;

        state.destCountry = chosenCountry;
        state.destSearch = "";
        state.destPage = 1;
        const destInput = document.getElementById("destSearchInput");
        if (destInput) destInput.value = "";

        renderCountryChips();
        renderDestinations();

        document.getElementById("destinations").scrollIntoView({ behavior: "smooth" });
        showToast(
          `Searching ${chosenCountry === "all" ? "all countries" : chosenCountry} for ${travelers} traveler(s) (${chosenDate || "flexible dates"}).`,
          "info"
        );
      });
    }
  }

  /* ------------------------------------------------------------------------
     CAROUSEL (AUTO-PLAY, HOVER PAUSE, ARROWS, DOTS & TOUCH SWIPE)
  ------------------------------------------------------------------------ */
  function initCarousel() {
    const wrapper = document.getElementById("mainCarousel");
    const track = document.getElementById("carouselTrack");
    const dotsBox = document.getElementById("carouselDots");
    const prevBtn = document.getElementById("carouselPrev");
    const nextBtn = document.getElementById("carouselNext");

    if (!track || !dotsBox) return;

    track.innerHTML = CAROUSEL_SLIDES.map(
      (slide) => `
      <div class="carousel-slide">
        <img src="${slide.img}" alt="${escapeHTML(slide.title)}" loading="lazy" />
        <div class="carousel-caption">
          <span><i class="fa-solid fa-location-dot"></i> ${escapeHTML(slide.tag)}</span>
          <h3>${escapeHTML(slide.title)}</h3>
          <p>${escapeHTML(slide.desc)}</p>
          <div>
            <button type="button" class="btn btn-accent btn-sm carousel-explore-btn" data-country="${escapeHTML(slide.targetCountry)}">
              Explore ${escapeHTML(slide.targetCountry)} <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    `
    ).join("");

    dotsBox.innerHTML = CAROUSEL_SLIDES.map(
      (_, idx) => `<button type="button" class="carousel-dot ${idx === 0 ? "active" : ""}" data-slide="${idx}" aria-label="Go to slide ${idx + 1}"></button>`
    ).join("");

    function goToSlide(index) {
      const total = CAROUSEL_SLIDES.length;
      state.carouselIndex = ((index % total) + total) % total;
      track.style.transform = `translate3d(-${state.carouselIndex * 100}%, 0, 0)`;

      dotsBox.querySelectorAll(".carousel-dot").forEach((dot, idx) => {
        dot.classList.toggle("active", idx === state.carouselIndex);
      });
    }

    function startAutoPlay() {
      stopAutoPlay();
      state.carouselTimer = setInterval(() => {
        if (!state.carouselPaused) {
          goToSlide(state.carouselIndex + 1);
        }
      }, 4500);
    }

    function stopAutoPlay() {
      if (state.carouselTimer) {
        clearInterval(state.carouselTimer);
        state.carouselTimer = null;
      }
    }

    prevBtn.addEventListener("click", () => goToSlide(state.carouselIndex - 1));
    nextBtn.addEventListener("click", () => goToSlide(state.carouselIndex + 1));

    dotsBox.addEventListener("click", (e) => {
      const btn = e.target.closest(".carousel-dot");
      if (btn) {
        goToSlide(Number(btn.dataset.slide));
      }
    });

    // Pause on hover
    wrapper.addEventListener("mouseenter", () => {
      state.carouselPaused = true;
    });
    wrapper.addEventListener("mouseleave", () => {
      state.carouselPaused = false;
    });

    // Touch swipe support
    let touchStartX = 0;
    track.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    track.addEventListener(
      "touchend",
      (e) => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 45) {
          goToSlide(diff > 0 ? state.carouselIndex + 1 : state.carouselIndex - 1);
        }
      },
      { passive: true }
    );

    // Explore button inside carousel
    track.addEventListener("click", (e) => {
      const btn = e.target.closest(".carousel-explore-btn");
      if (btn) {
        state.destCountry = btn.dataset.country;
        state.destPage = 1;
        renderCountryChips();
        renderDestinations();
        document.getElementById("destinations").scrollIntoView({ behavior: "smooth" });
      }
    });

    startAutoPlay();
  }

  /* ------------------------------------------------------------------------
     DESTINATIONS (FILTERING, SORTING, PAGINATION, DETAILS & CART)
  ------------------------------------------------------------------------ */
  function renderCountryChips() {
    const chipsBar = document.getElementById("countryChipsBar");
    if (!chipsBar) return;

    const topCountries = ["all", ...COUNTRIES_DATA.slice(0, 18).map((c) => c.name)];
    chipsBar.innerHTML = topCountries
      .map((cName) => {
        const active = state.destCountry === cName ? "active" : "";
        const label = cName === "all" ? "All Countries" : cName;
        return `<button type="button" class="country-chip ${active}" data-chip-country="${escapeHTML(cName)}">${escapeHTML(label)}</button>`;
      })
      .join("");
  }

  function getFilteredDestinations() {
    const q = state.destSearch.trim().toLowerCase();

    let filtered = DESTINATIONS.filter((item) => {
      const matchesQuery =
        !q ||
        item.country.toLowerCase().includes(q) ||
        item.countryUz.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q);

      const matchesCountry = state.destCountry === "all" || item.country === state.destCountry;
      const matchesCategory = state.destCategory === "all" || item.category === state.destCategory;

      let matchesDuration = true;
      if (state.destDuration === "short") matchesDuration = item.days >= 3 && item.days <= 5;
      else if (state.destDuration === "medium") matchesDuration = item.days >= 6 && item.days <= 8;
      else if (state.destDuration === "long") matchesDuration = item.days >= 9;

      return matchesQuery && matchesCountry && matchesCategory && matchesDuration;
    });

    if (state.destSort === "price-asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (state.destSort === "price-desc") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (state.destSort === "rating-desc") {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    return filtered;
  }

  function renderDestinations() {
    const grid = document.getElementById("destinationsGrid");
    const counter = document.getElementById("destResultsCount");
    const pagination = document.getElementById("destPagination");
    if (!grid) return;

    const filtered = getFilteredDestinations();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.destPerPage));
    if (state.destPage > totalPages) state.destPage = 1;

    const start = (state.destPage - 1) * state.destPerPage;
    const pageItems = filtered.slice(start, start + state.destPerPage);

    if (counter) {
      counter.textContent = `Showing ${filtered.length} of ${DESTINATIONS.length} routes`;
    }

    if (pageItems.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 16px; background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
          <i class="fa-solid fa-earth-asia" style="font-size: 2.5rem; color: var(--primary); margin-bottom: 10px;"></i>
          <h3>No matching travel routes found</h3>
          <p style="color: var(--text-muted); margin: 8px 0 18px;">Try adjusting your country, category, or duration filter.</p>
          <button type="button" id="emptyResetDestBtn" class="btn btn-primary btn-sm">Reset All Filters</button>
        </div>
      `;
      if (pagination) pagination.innerHTML = "";
      return;
    }

    grid.innerHTML = pageItems
      .map(
        (d) => `
      <article class="travel-card reveal-up revealed">
        <div class="card-img-wrap">
          <img src="${d.img}" alt="${escapeHTML(d.title)} - ${escapeHTML(d.city)}" loading="lazy" />
          <span class="card-badge">${escapeHTML(d.category)}</span>
          <span class="card-rating-pill"><i class="fa-solid fa-star"></i> ${d.rating.toFixed(1)}</span>
        </div>
        <div class="card-body">
          <div class="card-location"><i class="fa-solid fa-location-dot"></i> ${escapeHTML(d.country)} (${escapeHTML(d.countryUz)}) • ${escapeHTML(d.city)}</div>
          <h3 class="card-title">${escapeHTML(d.title)}</h3>
          <div class="card-meta-row">
            <span><i class="fa-regular fa-clock"></i> ${d.days} Days</span>
            <div class="card-price">$${d.price.toLocaleString()} <span>/ person</span></div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-outline btn-sm detail-dest-btn" data-id="${d.id}">
              <i class="fa-regular fa-eye"></i> Details
            </button>
            <button type="button" class="btn btn-primary btn-sm book-dest-btn" data-id="${d.id}">
              <i class="fa-solid fa-cart-plus"></i> Book Now
            </button>
          </div>
        </div>
      </article>
    `
      )
      .join("");

    // Render pagination buttons
    if (pagination) {
      if (totalPages <= 1) {
        pagination.innerHTML = "";
      } else {
        let html = "";
        if (state.destPage > 1) {
          html += `<button type="button" class="page-btn" data-page="${state.destPage - 1}"><i class="fa-solid fa-chevron-left"></i></button>`;
        }
        const maxVisible = 7;
        const startPage = Math.max(1, state.destPage - 3);
        const endPage = Math.min(totalPages, startPage + maxVisible - 1);

        for (let p = startPage; p <= endPage; p++) {
          html += `<button type="button" class="page-btn ${p === state.destPage ? "active" : ""}" data-page="${p}">${p}</button>`;
        }
        if (state.destPage < totalPages) {
          html += `<button type="button" class="page-btn" data-page="${state.destPage + 1}"><i class="fa-solid fa-chevron-right"></i></button>`;
        }
        pagination.innerHTML = html;
      }
    }
  }

  function initDestinationControls() {
    const searchInput = document.getElementById("destSearchInput");
    const catSelect = document.getElementById("destCategoryFilter");
    const durSelect = document.getElementById("destDurationFilter");
    const sortSelect = document.getElementById("destSortSelect");
    const clearBtn = document.getElementById("clearFiltersBtn");
    const chipsBar = document.getElementById("countryChipsBar");
    const pagination = document.getElementById("destPagination");
    const grid = document.getElementById("destinationsGrid");

    searchInput?.addEventListener("input", (e) => {
      state.destSearch = e.target.value;
      state.destPage = 1;
      renderDestinations();
    });

    catSelect?.addEventListener("change", (e) => {
      state.destCategory = e.target.value;
      state.destPage = 1;
      renderDestinations();
    });

    durSelect?.addEventListener("change", (e) => {
      state.destDuration = e.target.value;
      state.destPage = 1;
      renderDestinations();
    });

    sortSelect?.addEventListener("change", (e) => {
      state.destSort = e.target.value;
      state.destPage = 1;
      renderDestinations();
    });

    function resetAll() {
      state.destSearch = "";
      state.destCountry = "all";
      state.destCategory = "all";
      state.destDuration = "all";
      state.destSort = "featured";
      state.destPage = 1;
      if (searchInput) searchInput.value = "";
      if (catSelect) catSelect.value = "all";
      if (durSelect) durSelect.value = "all";
      if (sortSelect) sortSelect.value = "featured";
      renderCountryChips();
      renderDestinations();
      showToast("Destination filters reset.", "info");
    }

    clearBtn?.addEventListener("click", resetAll);

    chipsBar?.addEventListener("click", (e) => {
      const chip = e.target.closest(".country-chip");
      if (!chip) return;
      state.destCountry = chip.dataset.chipCountry;
      state.destPage = 1;
      renderCountryChips();
      renderDestinations();
    });

    pagination?.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-btn");
      if (!btn) return;
      state.destPage = Number(btn.dataset.page);
      renderDestinations();
      document.getElementById("destinations").scrollIntoView({ behavior: "smooth" });
    });

    grid?.addEventListener("click", (e) => {
      if (e.target.closest("#emptyResetDestBtn")) {
        resetAll();
        return;
      }

      const detailBtn = e.target.closest(".detail-dest-btn");
      if (detailBtn) {
        const dest = DESTINATIONS.find((x) => x.id === detailBtn.dataset.id);
        if (dest) openDestinationModal(dest);
        return;
      }

      const bookBtn = e.target.closest(".book-dest-btn");
      if (bookBtn) {
        const dest = DESTINATIONS.find((x) => x.id === bookBtn.dataset.id);
        if (dest) {
          addToCart({
            id: dest.id,
            title: `${dest.title} (${dest.country})`,
            subtitle: `${dest.city} • ${dest.days} Days`,
            price: dest.price
          });
        }
      }
    });
  }

  function openDestinationModal(dest) {
    const titleEl = document.getElementById("detailModalTitle");
    const bodyEl = document.getElementById("detailModalBody");
    if (!titleEl || !bodyEl) return;

    titleEl.textContent = dest.title;
    bodyEl.innerHTML = `
      <img src="${dest.img}" alt="${escapeHTML(dest.title)}" class="detail-hero-img" />
      <div class="detail-tags">
        <span class="detail-tag"><i class="fa-solid fa-globe"></i> ${escapeHTML(dest.country)} (${escapeHTML(dest.countryUz)})</span>
        <span class="detail-tag"><i class="fa-solid fa-location-dot"></i> ${escapeHTML(dest.city)}</span>
        <span class="detail-tag"><i class="fa-regular fa-clock"></i> ${dest.days} Days</span>
        <span class="detail-tag"><i class="fa-solid fa-star" style="color: var(--gold);"></i> ${dest.rating.toFixed(1)} Rating</span>
        <span class="detail-tag"><i class="fa-solid fa-tag"></i> ${escapeHTML(dest.category)}</span>
      </div>
      <p style="color: var(--text-muted); margin-bottom: 18px;">${escapeHTML(dest.summary)}</p>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 14px; border-top: 1px solid var(--border-color);">
        <div>
          <span style="font-size: 0.82rem; color: var(--text-muted); display: block;">Package Price</span>
          <strong style="font-size: 1.5rem; color: var(--primary);">$${dest.price.toLocaleString()}</strong>
        </div>
        <button type="button" id="modalBookDestBtn" class="btn btn-primary">
          <i class="fa-solid fa-cart-plus"></i> Book This Trip
        </button>
      </div>
    `;

    openModal("detailModal");

    document.getElementById("modalBookDestBtn")?.addEventListener("click", () => {
      addToCart({
        id: dest.id,
        title: `${dest.title} (${dest.country})`,
        subtitle: `${dest.city} • ${dest.days} Days`,
        price: dest.price
      });
      closeModal("detailModal");
    });
  }

  /* ------------------------------------------------------------------------
     12. LEAFLET INTERACTIVE WORLD MAP
  ------------------------------------------------------------------------ */
  function initWorldMap() {
    const mapContainer = document.getElementById("worldMap");
    if (!mapContainer || typeof L === "undefined") return;

    const map = L.map("worldMap", {
      worldCopyJump: true
    }).setView([25, 25], 2);

    state.mapInstance = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    const featuredMapCountries = COUNTRIES_DATA.slice(0, 22);

    featuredMapCountries.forEach((c) => {
      const marker = L.circleMarker([c.lat, c.lng], {
        radius: 8,
        fillColor: "#0284c7",
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9
      }).addTo(map);

      marker.bindTooltip(`${c.name} (${c.uz})`, { direction: "top" });
      marker.on("click", () => selectMapCountry(c.name));
    });

    selectMapCountry("Turkey");

    document.getElementById("mapFilterCountryBtn")?.addEventListener("click", () => {
      state.destCountry = state.activeMapCountry;
      state.destPage = 1;
      renderCountryChips();
      renderDestinations();
      document.getElementById("destinations").scrollIntoView({ behavior: "smooth" });
    });
  }

  function selectMapCountry(countryName) {
    const c = COUNTRIES_DATA.find((item) => item.name === countryName) || COUNTRIES_DATA[0];
    state.activeMapCountry = c.name;

    const countryRoutes = DESTINATIONS.filter((d) => d.country === c.name);
    const minPrice = countryRoutes.length ? Math.min(...countryRoutes.map((r) => r.price)) : 850;

    const titleEl = document.getElementById("mapCountryTitle");
    const regEl = document.getElementById("mapCountryRegion");
    const imgEl = document.getElementById("mapCountryImg");
    const routesEl = document.getElementById("mapCountryRoutes");
    const priceEl = document.getElementById("mapCountryPrice");
    const seasonEl = document.getElementById("mapCountrySeason");
    const descEl = document.getElementById("mapCountryDesc");
    const btnEl = document.getElementById("mapFilterCountryBtn");

    if (titleEl) titleEl.textContent = `${c.name} (${c.uz})`;
    if (regEl) regEl.textContent = `${c.region || "Global"} • Capital: ${c.capital}`;
    if (imgEl) {
      imgEl.src = c.img || PHOTOS.turkey;
      imgEl.alt = c.name;
    }
    if (routesEl) routesEl.textContent = String(countryRoutes.length);
    if (priceEl) priceEl.textContent = `$${minPrice.toLocaleString()}`;
    if (seasonEl) seasonEl.textContent = c.season || "Year-round";
    if (descEl) descEl.textContent = c.desc || `Discover curated journeys and scenic highlights across ${c.name} (${c.uz}).`;
    if (btnEl) btnEl.innerHTML = `<i class="fa-solid fa-plane"></i> View Routes in ${escapeHTML(c.name)}`;

    if (state.mapInstance && typeof c.lat === "number" && typeof c.lng === "number") {
      state.mapInstance.panTo([c.lat, c.lng], { animate: true });
    }
  }

  /* ------------------------------------------------------------------------
     5. HOTELS SECTION (55 HOTELS)
  ------------------------------------------------------------------------ */
  function renderHotels() {
    const grid = document.getElementById("hotelsGrid");
    const pagEl = document.getElementById("hotelsPagination");
    if (!grid) return;

    const q = state.hotelSearch.trim().toLowerCase();
    const list = HOTELS.filter((h) => {
      const matchSearch =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.country.toLowerCase().includes(q);
      const matchStars = state.hotelStars === "all" || h.stars === Number(state.hotelStars);
      return matchSearch && matchStars;
    });

    const totalPages = Math.max(1, Math.ceil(list.length / state.hotelPerPage));
    if (state.hotelPage > totalPages) state.hotelPage = 1;

    const start = (state.hotelPage - 1) * state.hotelPerPage;
    const slice = list.slice(start, start + state.hotelPerPage);

    grid.innerHTML = slice
      .map(
        (h) => `
      <article class="travel-card reveal-up revealed">
        <div class="card-img-wrap">
          <img src="${h.img}" alt="${escapeHTML(h.name)}" loading="lazy" />
          <span class="card-badge"><i class="fa-solid fa-hotel"></i> ${escapeHTML(h.country)}</span>
        </div>
        <div class="card-body">
          <div class="hotel-stars">${"★".repeat(h.stars)} <span style="color: var(--text-muted); font-size: 0.78rem;">(${h.stars}-Star)</span></div>
          <h3 class="card-title">${escapeHTML(h.name)}</h3>
          <div class="card-location"><i class="fa-solid fa-location-dot"></i> ${escapeHTML(h.city)}, ${escapeHTML(h.country)}</div>
          <p class="hotel-rooms-info"><i class="fa-solid fa-bed"></i> ${escapeHTML(h.roomsInfo)}</p>
          <div class="card-meta-row">
            <span>Nightly Rate</span>
            <div class="card-price">$${h.pricePerNight} <span>/ night</span></div>
          </div>
          <button type="button" class="btn btn-primary btn-sm btn-block book-hotel-btn" data-id="${h.id}">
            <i class="fa-solid fa-calendar-check"></i> Book Hotel
          </button>
        </div>
      </article>
    `
      )
      .join("");

    if (pagEl) {
      if (totalPages <= 1) {
        pagEl.innerHTML = "";
      } else {
        let btns = "";
        for (let p = 1; p <= totalPages; p++) {
          btns += `<button type="button" class="page-btn ${p === state.hotelPage ? "active" : ""}" data-hpage="${p}">${p}</button>`;
        }
        pagEl.innerHTML = btns;
      }
    }
  }

  function initHotels() {
    document.getElementById("hotelSearchInput")?.addEventListener("input", (e) => {
      state.hotelSearch = e.target.value;
      state.hotelPage = 1;
      renderHotels();
    });

    document.getElementById("hotelStarsFilter")?.addEventListener("change", (e) => {
      state.hotelStars = e.target.value;
      state.hotelPage = 1;
      renderHotels();
    });

    document.getElementById("hotelsPagination")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hpage]");
      if (btn) {
        state.hotelPage = Number(btn.dataset.hpage);
        renderHotels();
      }
    });

    document.getElementById("hotelsGrid")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".book-hotel-btn");
      if (!btn) return;
      const h = HOTELS.find((item) => item.id === btn.dataset.id);
      if (h) {
        addToCart({
          id: h.id,
          title: h.name,
          subtitle: `${h.stars}★ • ${h.city} (1 Night)`,
          price: h.pricePerNight
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. FLIGHTS SECTION (DEMO DATA ENGINE)
  ------------------------------------------------------------------------ */
  function generateDemoFlights(from, to, departDate, passengers) {
    const airlines = [
      { name: "SkyWay Airways (Demo)", code: "SW-402", time1: "08:30", time2: "12:15", duration: "4h 45m", stops: "Non-stop", base: 420 },
      { name: "GlobalHorizon Air (Demo)", code: "GH-819", time1: "14:10", time2: "19:40", duration: "6h 30m", stops: "1 Stop", base: 365 },
      { name: "AeroAtlas Premium (Demo)", code: "AA-114", time1: "21:20", time2: "01:05", duration: "4h 45m", stops: "Non-stop", base: 510 }
    ];

    return airlines.map((al, idx) => {
      const total = al.base * Number(passengers || 1);
      return {
        id: `flight-${al.code}-${idx}`,
        airline: al.name,
        code: al.code,
        from,
        to,
        departDate,
        time1: al.time1,
        time2: al.time2,
        duration: al.duration,
        stops: al.stops,
        passengers: Number(passengers || 1),
        totalPrice: total
      };
    });
  }

  function renderFlightsList(flights) {
    const container = document.getElementById("flightResultsList");
    if (!container) return;

    container.innerHTML = flights
      .map(
        (f) => `
      <div class="flight-item-card reveal-up revealed">
        <div>
          <span class="pkg-tier-badge" style="margin-bottom: 6px;">DEMO FLIGHT</span>
          <strong style="display: block; font-size: 1rem;">${escapeHTML(f.airline)}</strong>
          <small style="color: var(--text-muted);">${escapeHTML(f.code)} • ${escapeHTML(f.departDate)}</small>
        </div>

        <div class="flight-route-line">
          <div>
            <strong>${escapeHTML(f.time1)}</strong>
            <span style="display: block; font-size: 0.8rem; color: var(--text-muted);">${escapeHTML(f.from)}</span>
          </div>
          <div class="line"><i class="fa-solid fa-plane"></i></div>
          <div style="text-align: right;">
            <strong>${escapeHTML(f.time2)}</strong>
            <span style="display: block; font-size: 0.8rem; color: var(--text-muted);">${escapeHTML(f.to)}</span>
          </div>
        </div>

        <div style="font-size: 0.85rem; color: var(--text-muted);">
          <div><i class="fa-regular fa-clock"></i> ${escapeHTML(f.duration)}</div>
          <div><i class="fa-solid fa-route"></i> ${escapeHTML(f.stops)} • ${f.passengers} pax</div>
        </div>

        <div class="flight-price-box">
          <strong>$${f.totalPrice.toLocaleString()}</strong>
          <span>Total for ${f.passengers} pax</span>
          <div style="margin-top: 8px;">
            <button type="button" class="btn btn-primary btn-sm book-flight-btn" data-flight-json='${escapeHTML(JSON.stringify(f))}'>
              <i class="fa-solid fa-ticket"></i> Select Ticket
            </button>
          </div>
        </div>
      </div>
    `
      )
      .join("");
  }

  function initFlights() {
    const form = document.getElementById("flightSearchForm");
    const departInput = document.getElementById("flightDepartDate");
    const returnInput = document.getElementById("flightReturnDate");

    const todayStr = new Date().toISOString().split("T")[0];
    const nextWeekStr = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
    const twoWeeksStr = new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0];

    if (departInput) {
      departInput.min = todayStr;
      departInput.value = nextWeekStr;
    }
    if (returnInput) {
      returnInput.min = todayStr;
      returnInput.value = twoWeeksStr;
    }

    // Initial demo flights
    renderFlightsList(generateDemoFlights("Tashkent (TAS)", "Istanbul (IST)", nextWeekStr, 1));

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const from = document.getElementById("flightFrom").value.trim() || "Tashkent (TAS)";
      const to = document.getElementById("flightTo").value.trim() || "Istanbul (IST)";
      const dep = departInput.value || nextWeekStr;
      const pax = document.getElementById("flightPassengers").value;

      renderFlightsList(generateDemoFlights(from, to, dep, pax));
      showToast(`Showing demo flights from ${from} to ${to}.`, "info");
    });

    document.getElementById("flightResultsList")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".book-flight-btn");
      if (!btn) return;
      try {
        const f = JSON.parse(btn.dataset.flightJson);
        addToCart({
          id: `${f.id}-${Date.now()}`,
          title: `Flight: ${f.from} → ${f.to}`,
          subtitle: `${f.airline} • ${f.departDate} (${f.passengers} pax)`,
          price: f.totalPrice
        });
      } catch {
        showToast("Could not add flight ticket.", "error");
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. TOUR PACKAGES
  ------------------------------------------------------------------------ */
  function renderTourPackages() {
    const grid = document.getElementById("tourPackagesGrid");
    if (!grid) return;

    grid.innerHTML = TOUR_PACKAGES.map(
      (pkg) => `
      <article class="tour-package-card ${pkg.featured ? "featured-pkg" : ""} reveal-up revealed">
        <span class="pkg-tier-badge">${escapeHTML(pkg.tier)}</span>
        <h3>${escapeHTML(pkg.name)}</h3>
        <div class="pkg-duration"><i class="fa-regular fa-calendar"></i> Duration: ${escapeHTML(pkg.duration)}</div>
        <div class="pkg-price">$${pkg.price.toLocaleString()} <span>/ package</span></div>
        <ul class="pkg-features">
          ${pkg.features.map((feat) => `<li><i class="fa-solid fa-circle-check"></i> ${escapeHTML(feat)}</li>`).join("")}
        </ul>
        <button type="button" class="btn ${pkg.featured ? "btn-primary" : "btn-outline"} btn-block book-pkg-btn" data-id="${pkg.id}">
          <i class="fa-solid fa-suitcase-rolling"></i> Book ${escapeHTML(pkg.tier)}
        </button>
      </article>
    `
    ).join("");

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".book-pkg-btn");
      if (!btn) return;
      const pkg = TOUR_PACKAGES.find((p) => p.id === btn.dataset.id);
      if (pkg) {
        addToCart({
          id: pkg.id,
          title: `${pkg.name} (${pkg.tier})`,
          subtitle: `${pkg.duration} All-Curated Tour`,
          price: pkg.price
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. CART (SAVATCHA) SYSTEM WITH LOCALSTORAGE
  ------------------------------------------------------------------------ */
  function addToCart(item) {
    state.cart.push({
      uid: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: item.title,
      subtitle: item.subtitle,
      price: Number(item.price)
    });
    saveJSON(STORAGE_KEYS.CART, state.cart);
    renderCart();
    showToast(`Added "${item.title}" to cart!`, "success");
  }

  function removeFromCart(uid) {
    state.cart = state.cart.filter((item) => item.uid !== uid);
    saveJSON(STORAGE_KEYS.CART, state.cart);
    renderCart();
    showToast("Item removed from cart.", "info");
  }

  function renderCart() {
    const countBadge = document.getElementById("cartCount");
    const container = document.getElementById("cartItemsContainer");
    const totalEl = document.getElementById("cartTotalPrice");

    if (countBadge) {
      countBadge.textContent = String(state.cart.length);
    }

    const totalPrice = state.cart.reduce((sum, item) => sum + item.price, 0);
    if (totalEl) {
      totalEl.textContent = `$${totalPrice.toLocaleString()}`;
    }

    if (!container) return;

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty-state">
          <i class="fa-solid fa-cart-shopping"></i>
          <h4>Your cart is empty</h4>
          <p style="font-size: 0.88rem; margin-top: 6px;">Explore destinations, hotels, flights, or tour packages to add bookings.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${escapeHTML(item.title)}</strong>
          <span>${escapeHTML(item.subtitle)}</span>
        </div>
        <div class="cart-item-right">
          <span class="cart-item-price">$${item.price.toLocaleString()}</span>
          <button type="button" class="remove-cart-btn" data-uid="${escapeHTML(item.uid)}" aria-label="Remove item">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `
      )
      .join("");
  }

  function initCart() {
    renderCart();

    document.getElementById("openCartBtn")?.addEventListener("click", () => {
      renderCart();
      openModal("cartModal");
    });

    document.getElementById("cartItemsContainer")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".remove-cart-btn");
      if (btn) {
        removeFromCart(btn.dataset.uid);
      }
    });

    document.getElementById("clearCartBtn")?.addEventListener("click", () => {
      if (state.cart.length === 0) {
        showToast("Cart is already empty.", "warning");
        return;
      }
      state.cart = [];
      saveJSON(STORAGE_KEYS.CART, state.cart);
      renderCart();
      showToast("Cart cleared.", "info");
    });

    document.getElementById("checkoutBtn")?.addEventListener("click", () => {
      if (state.cart.length === 0) {
        showToast("Your cart is empty. Add a trip or service first!", "warning");
        return;
      }
      const total = state.cart.reduce((sum, i) => sum + i.price, 0);
      const travelerLabel = state.currentUser ? state.currentUser.firstName : "Guest Traveler";
      state.cart = [];
      saveJSON(STORAGE_KEYS.CART, state.cart);
      renderCart();
      closeModal("cartModal");
      showToast(`Order confirmed for ${travelerLabel}! Total: $${total.toLocaleString()}.`, "success");
    });
  }

  /* ------------------------------------------------------------------------
     9. REGISTER & LOGIN WITH VALIDATION & LOCALSTORAGE DEMO AUTH
  ------------------------------------------------------------------------ */
  function setFieldError(inputEl, msg) {
    const group = inputEl.closest(".form-group");
    if (!group) return;
    const small = group.querySelector(".error-msg");
    if (msg) {
      group.classList.add("invalid");
      if (small) small.textContent = msg;
    } else {
      group.classList.remove("invalid");
      if (small) small.textContent = "";
    }
  }

  function showFormAlert(boxEl, msg, type = "error") {
    if (!boxEl) return;
    boxEl.textContent = msg;
    boxEl.className = `form-alert ${type}`;
  }

  function updateAuthUI() {
    const guestBox = document.getElementById("authGuestButtons");
    const userBox = document.getElementById("authUserBox");
    const nameSpan = document.getElementById("currentUserName");

    if (state.currentUser) {
      guestBox?.classList.add("hidden");
      userBox?.classList.remove("hidden");
      if (nameSpan) {
        nameSpan.innerHTML = `<i class="fa-solid fa-user-check"></i> ${escapeHTML(state.currentUser.firstName)}`;
      }
    } else {
      guestBox?.classList.remove("hidden");
      userBox?.classList.add("hidden");
    }
  }

  function initAuth() {
    updateAuthUI();

    document.getElementById("openLoginBtn")?.addEventListener("click", () => openModal("loginModal"));
    document.getElementById("openRegisterBtn")?.addEventListener("click", () => openModal("registerModal"));

    document.getElementById("switchToRegisterBtn")?.addEventListener("click", () => {
      closeModal("loginModal");
      openModal("registerModal");
    });

    document.getElementById("switchToLoginBtn")?.addEventListener("click", () => {
      closeModal("registerModal");
      openModal("loginModal");
    });

    document.getElementById("logoutBtn")?.addEventListener("click", () => {
      state.currentUser = null;
      saveJSON(STORAGE_KEYS.SESSION, null);
      updateAuthUI();
      showToast("Logged out successfully.", "info");
    });

    // Register validation & save
    const regForm = document.getElementById("registerForm");
    regForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const firstInput = document.getElementById("regFirstName");
      const lastInput = document.getElementById("regLastName");
      const emailInput = document.getElementById("regEmail");
      const phoneInput = document.getElementById("regPhone");
      const passInput = document.getElementById("regPassword");
      const confInput = document.getElementById("regConfirmPassword");
      const alertBox = document.getElementById("registerFeedback");

      let valid = true;
      const firstName = firstInput.value.trim();
      const lastName = lastInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput.value.trim();
      const password = passInput.value;
      const confirmPass = confInput.value;

      setFieldError(firstInput, firstName.length < 2 ? "First name is required (min 2 chars)." : "");
      if (firstName.length < 2) valid = false;

      setFieldError(lastInput, lastName.length < 2 ? "Last name is required (min 2 chars)." : "");
      if (lastName.length < 2) valid = false;

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      setFieldError(emailInput, !emailOk ? "Enter a valid email address." : "");
      if (!emailOk) valid = false;

      const phoneOk = /^[+\d\s()-]{7,20}$/.test(phone);
      setFieldError(phoneInput, !phoneOk ? "Enter a valid phone number." : "");
      if (!phoneOk) valid = false;

      setFieldError(passInput, password.length < 6 ? "Password must be at least 6 characters." : "");
      if (password.length < 6) valid = false;

      setFieldError(confInput, confirmPass !== password ? "Passwords do not match." : "");
      if (confirmPass !== password) valid = false;

      if (!valid) {
        showFormAlert(alertBox, "Please fix the highlighted fields.", "error");
        return;
      }

      const exists = state.users.some((u) => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        showFormAlert(alertBox, "This email is already registered. Please login.", "error");
        return;
      }

      const newUser = { firstName, lastName, email, phone, password };
      state.users.push(newUser);
      saveJSON(STORAGE_KEYS.USERS, state.users);

      state.currentUser = { firstName, lastName, email };
      saveJSON(STORAGE_KEYS.SESSION, state.currentUser);
      updateAuthUI();

      showFormAlert(alertBox, "Account created! Welcome to TravelGo.", "success");
      regForm.reset();
      setTimeout(() => {
        alertBox.classList.add("hidden");
        closeModal("registerModal");
        showToast(`Welcome aboard, ${firstName}!`, "success");
      }, 700);
    });

    // Login validation & auth
    const loginForm = document.getElementById("loginForm");
    loginForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("loginEmail");
      const passInput = document.getElementById("loginPassword");
      const alertBox = document.getElementById("loginFeedback");

      const email = emailInput.value.trim();
      const password = passInput.value;

      setFieldError(emailInput, !email ? "Email is required." : "");
      setFieldError(passInput, !password ? "Password is required." : "");

      if (!email || !password) {
        showFormAlert(alertBox, "Please enter both email and password.", "error");
        return;
      }

      const matchedUser = state.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!matchedUser) {
        showFormAlert(alertBox, "Invalid email or password. Register first if new.", "error");
        return;
      }

      state.currentUser = {
        firstName: matchedUser.firstName,
        lastName: matchedUser.lastName,
        email: matchedUser.email
      };
      saveJSON(STORAGE_KEYS.SESSION, state.currentUser);
      updateAuthUI();

      showFormAlert(alertBox, `Welcome back, ${matchedUser.firstName}!`, "success");
      loginForm.reset();
      setTimeout(() => {
        alertBox.classList.add("hidden");
        closeModal("loginModal");
        showToast(`Signed in as ${matchedUser.firstName}.`, "success");
      }, 650);
    });
  }

  /* ------------------------------------------------------------------------
     CONTACT FORM VALIDATION
  ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("contactName");
      const emailEl = document.getElementById("contactEmail");
      const subjEl = document.getElementById("contactSubject");
      const msgEl = document.getElementById("contactMessage");

      let ok = true;
      setFieldError(nameEl, nameEl.value.trim().length < 2 ? "Please enter your name." : "");
      if (nameEl.value.trim().length < 2) ok = false;

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim());
      setFieldError(emailEl, !emailValid ? "Please enter a valid email." : "");
      if (!emailValid) ok = false;

      setFieldError(subjEl, subjEl.value.trim().length < 2 ? "Subject is required." : "");
      if (subjEl.value.trim().length < 2) ok = false;

      setFieldError(msgEl, msgEl.value.trim().length < 6 ? "Message must be at least 6 characters." : "");
      if (msgEl.value.trim().length < 6) ok = false;

      if (!ok) {
        showToast("Please check your contact form inputs.", "error");
        return;
      }

      form.reset();
      showToast("Message sent to TravelGo! We will reply shortly.", "success");
    });
  }

  /* ------------------------------------------------------------------------
     MODAL HELPERS
  ------------------------------------------------------------------------ */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove("open");
      const anyOpen = document.querySelector(".modal-backdrop.open");
      if (!anyOpen) document.body.style.overflow = "";
    }
  }

  function initModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => closeModal(m.id));
      }
    });
  }

  /* ------------------------------------------------------------------------
     SCROLL REVEAL & PRELOADER
  ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal-up");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) return;
    window.addEventListener("load", () => {
      setTimeout(() => {
        preloader.classList.add("fade-out");
      }, 300);
    });
    // Fallback safety timer
    setTimeout(() => {
      preloader.classList.add("fade-out");
    }, 1800);
  }

  /* ------------------------------------------------------------------------
     BOOT APPLICATION
  ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();

    // Theme & Language
    applyTheme(state.theme);
    const langSelect = document.getElementById("langSelect");
    if (langSelect) {
      langSelect.value = state.lang;
      langSelect.addEventListener("change", (e) => {
        applyLanguage(e.target.value);
        showToast(`Language switched to ${e.target.value.toUpperCase()}.`, "info");
      });
    }
    applyLanguage(state.lang);

    document.getElementById("themeToggle")?.addEventListener("click", () => {
      const nextTheme = state.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      showToast(`${nextTheme === "dark" ? "Dark" : "Light"} mode enabled.`, "info");
    });

    // Footer year
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Initialize sections & features
    initNavbar();
    initHero();
    initCarousel();
    renderCountryChips();
    initDestinationControls();
    renderDestinations();
    initWorldMap();
    initHotels();
    renderHotels();
    initFlights();
    renderTourPackages();
    initCart();
    initAuth();
    initContactForm();
    initModals();
    initScrollReveal();
  });
})();