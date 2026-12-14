// Stored locations carry Arabic labels; this turns them into English for non-Arabic UI.
// Import-free so the service worker can use it too.
const EN = {
  'القاهرة': 'Cairo', 'الجيزة والدقي': 'Giza & Dokki', 'الإسكندرية': 'Alexandria',
  'المنصورة (الدقهلية)': 'Mansoura', 'طنطا (الغربية)': 'Tanta', 'بورسعيد': 'Port Said',
  'السويس': 'Suez', 'الإسماعيلية': 'Ismailia', 'الفيوم': 'Faiyum', 'الزقازيق (الشرقية)': 'Zagazig',
  'دمنهور (البحيرة)': 'Damanhour', 'شبين الكوم (المنوفية)': 'Shebin El Koum', 'بني سويف': 'Beni Suef',
  'المنيا': 'Minya', 'أسيوط': 'Asyut', 'سوهاج': 'Sohag', 'قنا': 'Qena', 'الأقصر': 'Luxor',
  'أسوان': 'Aswan', 'الغردقة (البحر الأحمر)': 'Hurghada', 'شرم الشيخ (جنوب سيناء)': 'Sharm El-Sheikh',
  'العريش (شمال سيناء)': 'Arish', 'مرسى مطروح': 'Marsa Matruh', 'مكة المكرمة': 'Makkah',
  'المدينة المنورة': 'Madinah', 'الرياض': 'Riyadh', 'القدس الشريف': 'Jerusalem', 'دبي': 'Dubai',
  'الدوحة': 'Doha', 'عمّان': 'Amman', 'بغداد': 'Baghdad', 'الدار البيضاء': 'Casablanca',
  'الجزائر العاصمة': 'Algiers', 'تونس العاصمة': 'Tunis', 'إسطنبول': 'Istanbul',
  'مصر': 'Egypt', 'السعودية': 'Saudi Arabia', 'فلسطين': 'Palestine', 'الإمارات': 'UAE',
  'الكويت': 'Kuwait', 'قطر': 'Qatar', 'الأردن': 'Jordan', 'العراق': 'Iraq', 'المغرب': 'Morocco',
  'الجزائر': 'Algeria', 'تونس': 'Tunisia', 'تركيا': 'Turkey',
};

// Country codes, so other languages can name a saved country themselves.
const CODES = {
  Egypt: 'EG', 'Saudi Arabia': 'SA', Palestine: 'PS', UAE: 'AE', Kuwait: 'KW', Qatar: 'QA',
  Jordan: 'JO', Iraq: 'IQ', Morocco: 'MA', Algeria: 'DZ', Tunisia: 'TN', Turkey: 'TR',
};

export function placeName(name, lang) {
  return lang === 'ar' ? name : (EN[name] || name);
}

/** City and country of a saved location in the UI language. */
export function localizedPlace(loc, lang) {
  let city = loc.city || loc.name || '';
  let country = loc.country || '';
  if (lang !== 'ar') {
    city = loc.cityEn || placeName(city, lang);
    country = EN[country] || country;
    // Manually picked cities store the country name in the language used while picking.
    const code = loc.countryCode || CODES[country];
    if (code && (lang !== 'en' || /[\u0600-\u06FF]/.test(country))) {
      country = new Intl.DisplayNames([lang], { type: 'region' }).of(code);
    }
  }
  return { city, country };
}
