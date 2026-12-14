/**
 * First-run welcome guide: a short, skippable spotlight tour shown once after installing.
 * It can be reopened from Settings > About. Text exists in all ten interface
 * languages; nothing here touches the network.
 */
const STORE_KEY = 'welcomeDone';

const ICONS = {
  hello: '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',
  quran: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  prayer: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  tune: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  done: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'
};

const TEXT = {
  ar: {
    steps: [
      { icon: 'hello', title: 'أهلاً بك في أثر تاب', body: 'مع كل تبويب جديد تصلك آية من القرآن الكريم، ومعها مواقيت الصلاة والطقس وخلفية هادئة. سنأخذك في جولة قصيرة (أقل من دقيقة) لتتعرّف على أهم الأشياء.' },
      { icon: 'quran', title: 'الآيات والتلاوة', body: 'اضغط زر التشغيل لسماع الآية بصوت قارئك المفضل، وستتوهّج الكلمات أثناء التلاوة. اختر القارئ من الإعدادات › القارئ والتلاوة، وفعّل «آية جديدة تلقائياً» لتتغيّر الآية مع كل تبويب.' },
      { icon: 'prayer', title: 'مواقيت الصلاة والأذان', body: 'يحدد أثر تاب موقعك تلقائياً، أو اختر مدينتك يدوياً من الإعدادات › الموقع الجغرافي. ستجد عداً تنازلياً للصلاة القادمة، وتنبيهات الأذان تعمل حتى والتبويب مغلق.' },
      { icon: 'tune', title: 'اجعلها على ذوقك', body: 'من أيقونة الإعدادات اختر المظهر والخلفيات والخطوط. اضغط ❤ لتثبيت الخلفية التي أعجبتك. ومن «تخصيص الواجهة والعرض» أظهر أو أخفِ أي زر أو الشريط كاملاً — كل زر مستقل بذاته.' },
      { icon: 'done', title: 'أنت جاهز', body: 'زر «ما الجديد» يخبرك بكل تحديث، وتجد هذا الدليل دائماً في الإعدادات › حول الإضافة. نسأل الله أن يجعلها لك نوراً وأثراً طيباً.' }
    ],
    next: 'التالي', back: 'السابق', skip: 'تخطي', start: 'ابدأ الآن', settings: 'افتح الإعدادات', close: 'إغلاق',
    count: (i, n) => `الخطوة ${i} من ${n}`
  },
  en: {
    steps: [
      { icon: 'hello', title: 'Welcome to Athar TAB', body: 'Every new tab brings you a verse from the Quran, with prayer times, weather and a calm background. Here is a quick tour (under a minute) of the essentials.' },
      { icon: 'quran', title: 'Verses & recitation', body: 'Press play to hear the verse in your favourite reciter’s voice; words glow as they are recited. Pick a reciter in Settings › Reciter & Recitation, and turn on “New verse on every tab” to keep it fresh.' },
      { icon: 'prayer', title: 'Prayer times & Azan', body: 'Athar TAB finds your location automatically, or choose your city in Settings › Location. You get a countdown to the next prayer, and Azan alerts work even when no tab is open.' },
      { icon: 'tune', title: 'Make it yours', body: 'Use the Settings icon for themes, backgrounds and fonts. Tap ❤ to pin a background you love. Under “Display & Interface” show or hide any button, or the whole bar — each button works on its own.' },
      { icon: 'done', title: 'You’re all set', body: 'The “What’s New” button tells you about every update, and you can reopen this guide any time from Settings › About. May it bring you light and good reward.' }
    ],
    next: 'Next', back: 'Back', skip: 'Skip', start: 'Get started', settings: 'Open Settings', close: 'Close',
    count: (i, n) => `Step ${i} of ${n}`
  },
  fr: {
    steps: [
      { icon: 'hello', title: 'Bienvenue dans Athar TAB', body: 'Chaque nouvel onglet vous offre un verset du Coran, avec les heures de prière, la météo et un arrière-plan apaisant. Voici une visite rapide (moins d’une minute) de l’essentiel.' },
      { icon: 'quran', title: 'Versets et récitation', body: 'Appuyez sur lecture pour écouter le verset avec la voix de votre récitateur préféré ; les mots s’illuminent au fil de la récitation. Choisissez un récitateur dans les Paramètres.' },
      { icon: 'prayer', title: 'Heures de prière et Adhan', body: 'Athar TAB détecte votre position automatiquement, ou choisissez votre ville dans Paramètres › Emplacement Géographique. Un compte à rebours indique la prochaine prière, et les alertes d’Adhan fonctionnent même sans onglet ouvert.' },
      { icon: 'tune', title: 'Personnalisez-le', body: 'L’icône Paramètres donne accès aux thèmes, arrière-plans et polices. Touchez ❤ pour épingler un arrière-plan. Sous « Personnalisation de l’Affichage », affichez ou masquez chaque bouton, ou toute la barre.' },
      { icon: 'done', title: 'Tout est prêt', body: 'Le bouton « Nouveautés » vous informe de chaque mise à jour, et vous pouvez rouvrir ce guide à tout moment depuis les Paramètres. Qu’il vous apporte lumière et récompense.' }
    ],
    next: 'Suivant', back: 'Retour', skip: 'Passer', start: 'Commencer', settings: 'Ouvrir les Paramètres', close: 'Fermer',
    count: (i, n) => `Étape ${i} sur ${n}`
  },
  tr: {
    steps: [
      { icon: 'hello', title: 'Athar TAB’a hoş geldiniz', body: 'Her yeni sekme size Kur’an’dan bir ayet, namaz vakitleri, hava durumu ve sakin bir arka plan sunar. İşte temel özelliklere kısa bir tur (bir dakikadan az).' },
      { icon: 'quran', title: 'Ayetler ve tilavet', body: 'Ayeti sevdiğiniz hafızın sesinden dinlemek için oynat’a basın; okunurken kelimeler parlar. Hafızı Ayarlar’dan seçebilirsiniz.' },
      { icon: 'prayer', title: 'Namaz vakitleri ve ezan', body: 'Athar TAB konumunuzu otomatik bulur; dilerseniz Ayarlar › Coğrafi Konum bölümünden şehrinizi seçin. Sonraki namaza geri sayım görürsünüz; ezan uyarıları hiçbir sekme açık değilken de çalışır.' },
      { icon: 'tune', title: 'Kendinize göre ayarlayın', body: 'Temalar, arka planlar ve yazı tipleri için Ayarlar simgesini kullanın. Sevdiğiniz arka planı sabitlemek için ❤ simgesine dokunun. “Arayüz ve Görünüm Özelleştirme” altında her düğmeyi ya da tüm çubuğu gösterip gizleyin.' },
      { icon: 'done', title: 'Her şey hazır', body: '“Yenilikler” düğmesi her güncellemeyi bildirir; bu rehberi istediğiniz zaman Ayarlar’dan yeniden açabilirsiniz. Size nur ve hayırlı sevap getirsin.' }
    ],
    next: 'İleri', back: 'Geri', skip: 'Geç', start: 'Başlayın', settings: 'Ayarları aç', close: 'Kapat',
    count: (i, n) => `Adım ${i}/${n}`
  },
  ur: {
    steps: [
      { icon: 'hello', title: 'Athar TAB میں خوش آمدید', body: 'ہر نیا ٹیب آپ کے لیے قرآن کی ایک آیت، نماز کے اوقات، موسم اور پرسکون پس منظر لاتا ہے۔ یہ بنیادی خصوصیات کا مختصر تعارف ہے (ایک منٹ سے کم)۔' },
      { icon: 'quran', title: 'آیات اور تلاوت', body: 'اپنے پسندیدہ قاری کی آواز میں آیت سننے کے لیے پلے دبائیں؛ تلاوت کے ساتھ الفاظ روشن ہوتے ہیں۔ قاری ترتیبات میں منتخب کریں۔' },
      { icon: 'prayer', title: 'نماز کے اوقات اور اذان', body: 'Athar TAB آپ کا مقام خود معلوم کرتا ہے، یا ترتیبات › جغرافیائی مقام میں اپنا شہر چنیں۔ اگلی نماز کی الٹی گنتی دکھائی دیتی ہے، اور اذان کی اطلاع کوئی ٹیب کھلا نہ ہو تب بھی آتی ہے۔' },
      { icon: 'tune', title: 'اپنی پسند کے مطابق بنائیں', body: 'تھیم، پس منظر اور فونٹ کے لیے ترتیبات کا آئیکن استعمال کریں۔ پسندیدہ پس منظر محفوظ رکھنے کے لیے ❤ دبائیں۔ “ڈسپلے اور انٹرفیس” میں کوئی بھی بٹن یا پوری بار دکھائیں یا چھپائیں۔' },
      { icon: 'done', title: 'سب تیار ہے', body: '“نیا کیا ہے” بٹن ہر اپڈیٹ سے آگاہ کرتا ہے، اور آپ یہ رہنما ترتیبات سے کسی بھی وقت دوبارہ کھول سکتے ہیں۔ اللہ اسے آپ کے لیے نور اور اجر کا ذریعہ بنائے۔' }
    ],
    next: 'اگلا', back: 'پچھلا', skip: 'چھوڑیں', start: 'شروع کریں', settings: 'ترتیبات کھولیں', close: 'بند کریں',
    count: (i, n) => `مرحلہ ${i} از ${n}`
  },
  hi: {
    steps: [
      { icon: 'hello', title: 'Athar TAB में आपका स्वागत है', body: 'हर नया टैब आपके लिए क़ुरआन की एक आयत, नमाज़ के समय, मौसम और एक शांत पृष्ठभूमि लाता है। ज़रूरी सुविधाओं का एक छोटा परिचय (एक मिनट से कम)।' },
      { icon: 'quran', title: 'आयतें और तिलावत', body: 'अपने पसंदीदा क़ारी की आवाज़ में आयत सुनने के लिए प्ले दबाएँ; तिलावत के साथ शब्द चमकते हैं। क़ारी सेटिंग्स में चुनें।' },
      { icon: 'prayer', title: 'नमाज़ के समय और अज़ान', body: 'Athar TAB आपका स्थान अपने-आप खोज लेता है, या सेटिंग्स › भौगोलिक स्थान में अपना शहर चुनें। अगली नमाज़ तक उलटी गिनती दिखती है, और कोई टैब खुला न होने पर भी अज़ान की सूचना आती है।' },
      { icon: 'tune', title: 'अपने हिसाब से बनाएँ', body: 'थीम, पृष्ठभूमि और फ़ॉन्ट के लिए सेटिंग्स आइकन का उपयोग करें। पसंदीदा पृष्ठभूमि पिन करने के लिए ❤ दबाएँ। “डिस्प्ले और इंटरफ़ेस” में कोई भी बटन या पूरी पट्टी दिखाएँ या छिपाएँ।' },
      { icon: 'done', title: 'सब तैयार है', body: '“नया क्या है” बटन हर अपडेट बताता है, और आप यह गाइड सेटिंग्स से कभी भी दोबारा खोल सकते हैं। यह आपके लिए नूर और नेकी का ज़रिया बने।' }
    ],
    next: 'आगे', back: 'पीछे', skip: 'छोड़ें', start: 'शुरू करें', settings: 'सेटिंग्स खोलें', close: 'बंद करें',
    count: (i, n) => `चरण ${i}/${n}`
  },
  id: {
    steps: [
      { icon: 'hello', title: 'Selamat datang di Athar TAB', body: 'Setiap tab baru menghadirkan satu ayat Al-Qur’an, waktu shalat, cuaca, dan latar yang menenangkan. Berikut tur singkat (kurang dari semenit) tentang hal-hal penting.' },
      { icon: 'quran', title: 'Ayat dan tilawah', body: 'Tekan putar untuk mendengar ayat dengan suara qari favorit Anda; kata-kata menyala saat dibacakan. Pilih qari di Pengaturan.' },
      { icon: 'prayer', title: 'Waktu shalat dan azan', body: 'Athar TAB menemukan lokasi Anda secara otomatis, atau pilih kota di Pengaturan › Lokasi Geografis. Ada hitung mundur ke shalat berikutnya, dan pemberitahuan azan tetap berfungsi walau tidak ada tab terbuka.' },
      { icon: 'tune', title: 'Sesuaikan sesuka Anda', body: 'Gunakan ikon Pengaturan untuk tema, latar, dan font. Ketuk ❤ untuk menyematkan latar favorit. Di “Tampilan & Antarmuka”, tampilkan atau sembunyikan tombol mana pun, atau seluruh bilah.' },
      { icon: 'done', title: 'Semua siap', body: 'Tombol “Yang Baru” memberi tahu setiap pembaruan, dan panduan ini bisa dibuka lagi kapan saja dari Pengaturan. Semoga membawa cahaya dan pahala.' }
    ],
    next: 'Lanjut', back: 'Kembali', skip: 'Lewati', start: 'Mulai', settings: 'Buka Pengaturan', close: 'Tutup',
    count: (i, n) => `Langkah ${i} dari ${n}`
  },
  es: {
    steps: [
      { icon: 'hello', title: 'Te damos la bienvenida a Athar TAB', body: 'Cada pestaña nueva te trae un versículo del Corán, con los horarios de oración, el tiempo y un fondo sereno. Aquí tienes un recorrido rápido (menos de un minuto) por lo esencial.' },
      { icon: 'quran', title: 'Versículos y recitación', body: 'Pulsa reproducir para escuchar el versículo con la voz de tu recitador favorito; las palabras se iluminan mientras se recitan. Elige recitador en Ajustes.' },
      { icon: 'prayer', title: 'Horarios de oración y Adhan', body: 'Athar TAB encuentra tu ubicación automáticamente, o elige tu ciudad en Ajustes › Ubicación geográfica. Verás una cuenta atrás para la próxima oración, y los avisos de Adhan funcionan aunque no haya pestañas abiertas.' },
      { icon: 'tune', title: 'Hazlo tuyo', body: 'Usa el icono de Ajustes para temas, fondos y fuentes. Toca ❤ para fijar un fondo que te guste. En “Pantalla e interfaz” muestra u oculta cualquier botón, o la barra entera.' },
      { icon: 'done', title: 'Todo listo', body: 'El botón “Novedades” te informa de cada actualización, y puedes volver a abrir esta guía desde Ajustes. Que te traiga luz y buena recompensa.' }
    ],
    next: 'Siguiente', back: 'Atrás', skip: 'Omitir', start: 'Empezar', settings: 'Abrir Ajustes', close: 'Cerrar',
    count: (i, n) => `Paso ${i} de ${n}`
  },
  de: {
    steps: [
      { icon: 'hello', title: 'Willkommen bei Athar TAB', body: 'Jeder neue Tab bringt dir einen Koranvers, dazu Gebetszeiten, Wetter und einen ruhigen Hintergrund. Hier eine kurze Tour (unter einer Minute) durch das Wichtigste.' },
      { icon: 'quran', title: 'Verse und Rezitation', body: 'Drücke auf Wiedergabe, um den Vers mit der Stimme deines Lieblingsrezitators zu hören; die Wörter leuchten beim Vortrag auf. Den Rezitator wählst du in den Einstellungen.' },
      { icon: 'prayer', title: 'Gebetszeiten und Adhan', body: 'Athar TAB findet deinen Standort automatisch, oder wähle deine Stadt unter Einstellungen › Geografischer Standort. Ein Countdown zeigt das nächste Gebet, und Adhan-Hinweise kommen auch ohne geöffneten Tab.' },
      { icon: 'tune', title: 'Mach es zu deinem', body: 'Über das Einstellungssymbol findest du Designs, Hintergründe und Schriften. Tippe auf ❤, um einen Hintergrund anzuheften. Unter „Anzeige & Oberfläche“ blendest du einzelne Schaltflächen oder die ganze Leiste ein oder aus.' },
      { icon: 'done', title: 'Alles bereit', body: 'Die Schaltfläche „Neuigkeiten“ informiert über jedes Update, und diese Anleitung kannst du jederzeit in den Einstellungen erneut öffnen. Möge sie dir Licht und Lohn bringen.' }
    ],
    next: 'Weiter', back: 'Zurück', skip: 'Überspringen', start: 'Loslegen', settings: 'Einstellungen öffnen', close: 'Schließen',
    count: (i, n) => `Schritt ${i} von ${n}`
  },
  ru: {
    steps: [
      { icon: 'hello', title: 'Добро пожаловать в Athar TAB', body: 'Каждая новая вкладка дарит вам аят из Корана, время намазов, погоду и спокойный фон. Вот краткий обзор главного (меньше минуты).' },
      { icon: 'quran', title: 'Аяты и чтение', body: 'Нажмите воспроизведение, чтобы услышать аят голосом любимого чтеца; слова подсвечиваются по мере чтения. Чтеца можно выбрать в настройках.' },
      { icon: 'prayer', title: 'Время намаза и азан', body: 'Athar TAB сам определяет ваше местоположение, или выберите город в разделе Настройки › Географическое положение. Отсчёт показывает время до следующего намаза, а уведомления об азане приходят даже без открытых вкладок.' },
      { icon: 'tune', title: 'Настройте под себя', body: 'Темы, фоны и шрифты доступны через значок настроек. Нажмите ❤, чтобы закрепить понравившийся фон. В разделе «Экран и интерфейс» можно показать или скрыть любую кнопку или всю панель.' },
      { icon: 'done', title: 'Всё готово', body: 'Кнопка «Что нового» расскажет о каждом обновлении, а это руководство можно снова открыть в настройках. Пусть оно принесёт вам свет и благо.' }
    ],
    next: 'Далее', back: 'Назад', skip: 'Пропустить', start: 'Начать', settings: 'Открыть настройки', close: 'Закрыть',
    count: (i, n) => `Шаг ${i} из ${n}`
  }
};

/** Extra tour steps that point inside the Settings panel: [title, body]. */
const PANEL_TEXT = {
  ar: { lang: ['لغة الواجهة', 'اختر لغتك من هنا، وتتحول كل نصوص الإضافة إليها.'], location: ['موقعك', 'حدد مدينتك هنا ليكون حساب مواقيت الصلاة والطقس دقيقاً.'], font: ['حجم الخط', 'حرّك الشريط لتختار من «صغير جداً» إلى «كبير جداً» لخط الواجهة وخط الآية.'], themes: ['المظهر والخلفيات', 'اختر الألوان والخلفيات التي تريح عينك.'] },
  en: { lang: ['Interface language', 'Pick your language here and all of the extension’s text switches to it.'], location: ['Your location', 'Set your city here so prayer times and weather are accurate.'], font: ['Text size', 'Slide from “Very small” to “Very large” for the interface and the verse.'], themes: ['Themes & backgrounds', 'Choose the colours and backgrounds that are easy on your eyes.'] },
  fr: { lang: ['Langue de l’interface', 'Choisissez votre langue ici : tous les textes de l’extension changent.'], location: ['Votre position', 'Indiquez votre ville pour des horaires de prière et une météo précis.'], font: ['Taille du texte', 'Réglez de « Très petit » à « Très grand » pour l’interface et le verset.'], themes: ['Thèmes et arrière-plans', 'Choisissez les couleurs et les fonds agréables à vos yeux.'] },
  tr: { lang: ['Arayüz dili', 'Dilinizi buradan seçin; eklentideki tüm metinler o dile geçer.'], location: ['Konumunuz', 'Namaz vakitleri ve hava durumu doğru olsun diye şehrinizi buradan seçin.'], font: ['Yazı boyutu', 'Arayüz ve ayet için “Çok küçük”ten “Çok büyük”e kaydırın.'], themes: ['Temalar ve arka planlar', 'Gözünüze hoş gelen renkleri ve arka planları seçin.'] },
  ur: { lang: ['انٹرفیس کی زبان', 'یہاں اپنی زبان منتخب کریں، ایکسٹینشن کا تمام متن اسی زبان میں ہو جائے گا۔'], location: ['آپ کا مقام', 'اپنا شہر یہاں طے کریں تاکہ نماز کے اوقات اور موسم درست ہوں۔'], font: ['متن کا سائز', 'انٹرفیس اور آیت کے لیے «بہت چھوٹا» سے «بہت بڑا» تک منتخب کریں۔'], themes: ['تھیمز اور پس منظر', 'اپنی آنکھوں کو بھانے والے رنگ اور پس منظر منتخب کریں۔'] },
  hi: { lang: ['इंटरफ़ेस की भाषा', 'यहाँ अपनी भाषा चुनें, एक्सटेंशन का सारा टेक्स्ट उसी भाषा में हो जाएगा।'], location: ['आपका स्थान', 'नमाज़ के समय और मौसम सही रहें, इसलिए अपना शहर यहाँ चुनें।'], font: ['अक्षरों का आकार', 'इंटरफ़ेस और आयत के लिए “बहुत छोटा” से “बहुत बड़ा” तक चुनें।'], themes: ['थीम और पृष्ठभूमि', 'आँखों को सुकून देने वाले रंग और पृष्ठभूमि चुनें।'] },
  id: { lang: ['Bahasa antarmuka', 'Pilih bahasa Anda di sini, semua teks ekstensi akan berganti.'], location: ['Lokasi Anda', 'Atur kota Anda agar jadwal salat dan cuaca akurat.'], font: ['Ukuran teks', 'Geser dari “Sangat kecil” hingga “Sangat besar” untuk antarmuka dan ayat.'], themes: ['Tema & latar belakang', 'Pilih warna dan latar yang nyaman di mata.'] },
  es: { lang: ['Idioma de la interfaz', 'Elige tu idioma aquí y todos los textos de la extensión cambiarán.'], location: ['Tu ubicación', 'Indica tu ciudad para que los horarios de oración y el tiempo sean precisos.'], font: ['Tamaño del texto', 'Desliza de “Muy pequeño” a “Muy grande” para la interfaz y la aleya.'], themes: ['Temas y fondos', 'Elige los colores y fondos que te resulten agradables.'] },
  de: { lang: ['Sprache der Oberfläche', 'Wähle hier deine Sprache – alle Texte der Erweiterung wechseln mit.'], location: ['Dein Standort', 'Lege hier deine Stadt fest, damit Gebetszeiten und Wetter stimmen.'], font: ['Textgröße', 'Wähle von „Sehr klein“ bis „Sehr groß“ für Oberfläche und Vers.'], themes: ['Designs & Hintergründe', 'Wähle Farben und Hintergründe, die angenehm für die Augen sind.'] },
  ru: { lang: ['Язык интерфейса', 'Выберите язык здесь — все тексты расширения переключатся на него.'], location: ['Ваше местоположение', 'Укажите город, чтобы время намаза и погода были точными.'], font: ['Размер текста', 'Выберите от «Очень мелкий» до «Очень крупный» для интерфейса и аята.'], themes: ['Темы и фоны', 'Выберите цвета и фоны, приятные для глаз.'] }
};

export async function shouldShowWelcome() {
  try {
    const r = await chrome.storage.local.get([STORE_KEY, 'showWelcome']);
    return Boolean(r.showWelcome) && !r[STORE_KEY];
  } catch { return false; }
}

async function markDone() {
  try { await chrome.storage.local.set({ [STORE_KEY]: true }); await chrome.storage.local.remove('showWelcome'); } catch { /* ignore */ }
}

/** First selector that matches an element which is actually on screen (or scrollable to, inside the panel). */
function findTarget(selectors) {
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden') return el;
  }
  return null;
}

/**
 * Coach-mark tour: dims the page, spotlights a real control and explains it.
 * @param {{lang?: string, onOpenSettings?: () => void, onCloseSettings?: () => void}} opts
 */
export function showWelcomeGuide({ lang = 'ar', onOpenSettings, onCloseSettings } = {}) {
  if (document.getElementById('welcome-guide')) return;
  const t = TEXT[lang] || TEXT.en;
  const p = PANEL_TEXT[lang] || PANEL_TEXT.en;
  const rtl = lang === 'ar' || lang === 'ur';
  const [hello, quran, prayer, tune, done] = t.steps;
  const inPanel = (key, icon, selectors) => ({ icon, title: p[key][0], body: p[key][1], panel: true, selectors });
  const steps = [
    hello,
    { ...quran, selectors: ['#quran-footer', '#quran-section'] },
    { ...prayer, selectors: ['#prayer-strip'] },
    { ...tune, selectors: ['#btn-settings-float', '#btn-settings-bottom'] },
    inPanel('lang', 'tune', ['.settings-item:has(#setting-ui-lang)', '#setting-ui-lang']),
    inPanel('location', 'prayer', ['.settings-group:has(#title-group-location)']),
    inPanel('font', 'quran', ['.settings-item:has(#setting-ui-font)', '#sub-verse']),
    inPanel('themes', 'hello', ['.settings-group:has(#title-group-themes)']),
    done
  ];
  const total = steps.length;
  let i = 0;
  let target = null;
  let panelOpen = false;
  let timer = 0;
  const prevFocus = document.activeElement;

  const root = document.createElement('div');
  root.id = 'welcome-guide';
  root.className = 'wg-root';
  root.dir = rtl ? 'rtl' : 'ltr';
  root.lang = lang;
  root.innerHTML = `
    <div class="wg-spot"></div>
    <div class="wg-card" role="dialog" aria-modal="true" aria-labelledby="wg-title" aria-describedby="wg-body">
      <button type="button" class="wg-x" aria-label="${t.close}">&times;</button>
      <div class="wg-head">
        <div class="wg-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></svg></div>
        <div><div class="wg-count"></div><h2 class="wg-title" id="wg-title"></h2></div>
      </div>
      <p class="wg-body" id="wg-body"></p>
      <div class="wg-dots" role="presentation"></div>
      <div class="wg-actions">
        <button type="button" class="wg-skip"></button>
        <span class="wg-spacer"></span>
        <button type="button" class="wg-back"></button>
        <button type="button" class="wg-next"></button>
      </div>
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const spot = $('.wg-spot');
  const card = $('.wg-card');
  const dots = $('.wg-dots');
  for (let k = 0; k < total; k++) dots.appendChild(document.createElement('i'));

  const acquire = () => {
    const s = steps[i];
    target = s.selectors ? findTarget(s.selectors) : null;
    if (s.panel) { target?.scrollIntoView({ block: target.offsetHeight < window.innerHeight * 0.4 ? 'center' : 'start' }); return; }
    // the page itself can be taller than the window (the prayer strip in Arabic)
    window.scrollTo(0, 0);
    target?.scrollIntoView({ block: 'nearest' });
  };

  /** Puts the spotlight on the target and the bubble next to it, never outside the window. */
  const place = () => {
    // the settings panel is still hidden while it opens, so keep looking
    if (!target && steps[i].selectors) acquire();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const gap = 16;
    const clampX = (x) => Math.max(12, Math.min(vw - cw - 12, x));
    const clampY = (y) => Math.max(12, Math.min(vh - ch - 12, y));
    const r = target?.getBoundingClientRect();
    if (!r || !r.width) {
      spot.style.cssText = `left:${vw / 2}px;top:${vh / 2}px;width:0;height:0;border-color:transparent`;
      card.style.left = `${clampX((vw - cw) / 2)}px`;
      card.style.top = `${clampY((vh - ch) / 2)}px`;
      return;
    }
    const box = steps[i].panel ? document.getElementById('settings-panel').getBoundingClientRect() : { left: 0, top: 0, right: vw, bottom: vh };
    const left = Math.max(r.left - 8, box.left, 4);
    const top = Math.max(r.top - 8, box.top, 4);
    const right = Math.min(r.right + 8, box.right, vw - 4);
    // tall sections are cut short so the bubble still has room
    const bottom = Math.min(r.bottom + 8, box.bottom, vh - 4, top + vh * 0.45);
    spot.style.cssText = `left:${left}px;top:${top}px;width:${right - left}px;height:${Math.max(0, bottom - top)}px`;

    const centerX = clampX((left + right - cw) / 2);
    let x = centerX;
    let y;
    if (vh - bottom >= ch + gap) y = bottom + gap;
    else if (top >= ch + gap) y = top - gap - ch;
    else if (vw - right >= cw + gap) { x = right + gap; y = clampY(top); }
    else if (left >= cw + gap) { x = left - gap - cw; y = clampY(top); }
    else y = vh - ch - 12;
    card.style.left = `${x}px`;
    card.style.top = `${clampY(y)}px`;
  };

  const finish = async (openSettings) => {
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', place);
    clearInterval(timer);
    window.scrollTo(0, 0);
    root.classList.add('wg-out');
    if (panelOpen && !openSettings) onCloseSettings?.();
    await markDone();
    setTimeout(() => { root.remove(); try { prevFocus?.focus?.(); } catch { /* ignore */ } }, 220);
    if (openSettings) onOpenSettings?.();
  };

  const render = () => {
    const s = steps[i];
    if (s.panel && !panelOpen) { onOpenSettings?.(); panelOpen = true; }
    else if (!s.panel && panelOpen) { onCloseSettings?.(); panelOpen = false; }
    acquire();

    $('.wg-art svg').innerHTML = ICONS[s.icon] || '';
    $('.wg-count').textContent = t.count(i + 1, total);
    $('.wg-title').textContent = s.title;
    $('.wg-body').textContent = s.body;
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    const last = i === total - 1;
    $('.wg-skip').textContent = t.skip;
    $('.wg-skip').style.visibility = last ? 'hidden' : 'visible';
    $('.wg-back').textContent = t.back;
    $('.wg-back').style.display = i === 0 ? 'none' : '';
    $('.wg-next').textContent = last ? t.start : t.next;
    let more = $('.wg-more');
    if (last && !more) {
      more = document.createElement('button');
      more.type = 'button';
      more.className = 'wg-more';
      more.textContent = t.settings;
      more.addEventListener('click', () => finish(true));
      $('.wg-actions').insertBefore(more, $('.wg-back'));
    } else if (!last && more) more.remove();
    place();
  };

  const go = (d) => {
    if (d > 0 && i === total - 1) { finish(false); return; }
    i = Math.max(0, Math.min(total - 1, i + d));
    render();
    $('.wg-next').focus({ preventScroll: true });
  };

  function onKey(e) {
    // the page's own shortcuts stay quiet while the tour is up
    if (e.key === 'Tab') return;
    e.stopPropagation();
    if (e.key === 'Escape') finish(false);
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(rtl ? -1 : 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(rtl ? 1 : -1); }
    else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') go(1);
  }

  root.addEventListener('click', (e) => e.stopPropagation());
  $('.wg-next').addEventListener('click', () => go(1));
  $('.wg-back').addEventListener('click', () => go(-1));
  $('.wg-skip').addEventListener('click', () => finish(false));
  $('.wg-x').addEventListener('click', () => finish(false));
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', place);
  document.body.appendChild(root);
  render();
  // follows the panel's slide-in and late layout shifts (prayer times, verse text)
  timer = setInterval(place, 200);
  $('.wg-next').focus({ preventScroll: true });
}
