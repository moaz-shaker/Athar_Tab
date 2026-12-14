// Azan sound labels for languages other than Arabic and English (those come from AZAN_VOICES).
// Muezzin names stay in Latin script; countries come from Intl.DisplayNames.

const W = {
  ur: { azan: 'اذان', fajr: 'اذانِ فجر', lib: 'اذان لائبریری — آواز #', haram: 'مسجد الحرام', nabawi: 'مسجد نبوی', aqsa: 'مسجد اقصیٰ', makkah: 'مکہ', madinah: 'مدینہ', jerusalem: 'القدس', cairo: 'قاہرہ', riyadh: 'ریاض', dubai: 'دبئی', damascus: 'دمشق', muscat: 'مسقط', istanbul: 'استنبول' },
  fr: { azan: 'Adhan', fajr: 'Adhan du Fajr', lib: "Bibliothèque d'adhans — voix n° ", haram: 'Mosquée sacrée', nabawi: 'Mosquée du Prophète', aqsa: 'Mosquée Al-Aqsa', makkah: 'La Mecque', madinah: 'Médine', jerusalem: 'Jérusalem', cairo: 'Le Caire', riyadh: 'Riyad', dubai: 'Dubaï', damascus: 'Damas', muscat: 'Mascate', istanbul: 'Istanbul' },
  tr: { azan: 'Ezan', fajr: 'Sabah Ezanı', lib: 'Ezan Kütüphanesi — Ses #', haram: 'Mescid-i Haram', nabawi: 'Mescid-i Nebevi', aqsa: 'Mescid-i Aksa', makkah: 'Mekke', madinah: 'Medine', jerusalem: 'Kudüs', cairo: 'Kahire', riyadh: 'Riyad', dubai: 'Dubai', damascus: 'Şam', muscat: 'Maskat', istanbul: 'İstanbul' },
  id: { azan: 'Azan', fajr: 'Azan Subuh', lib: 'Pustaka Azan — Suara #', haram: 'Masjidil Haram', nabawi: 'Masjid Nabawi', aqsa: 'Masjid Al-Aqsa', makkah: 'Makkah', madinah: 'Madinah', jerusalem: 'Yerusalem', cairo: 'Kairo', riyadh: 'Riyadh', dubai: 'Dubai', damascus: 'Damaskus', muscat: 'Muskat', istanbul: 'Istanbul' },
  es: { azan: 'Adhan', fajr: 'Adhan del Fajr', lib: 'Biblioteca de adhan — Voz n.º ', haram: 'Mezquita Sagrada', nabawi: 'Mezquita del Profeta', aqsa: 'Mezquita de Al-Aqsa', makkah: 'La Meca', madinah: 'Medina', jerusalem: 'Jerusalén', cairo: 'El Cairo', riyadh: 'Riad', dubai: 'Dubái', damascus: 'Damasco', muscat: 'Mascate', istanbul: 'Estambul' },
  de: { azan: 'Gebetsruf', fajr: 'Fadschr-Gebetsruf', lib: 'Gebetsruf-Bibliothek — Stimme #', haram: 'Al-Haram-Moschee', nabawi: 'Prophetenmoschee', aqsa: 'Al-Aqsa-Moschee', makkah: 'Mekka', madinah: 'Medina', jerusalem: 'Jerusalem', cairo: 'Kairo', riyadh: 'Riad', dubai: 'Dubai', damascus: 'Damaskus', muscat: 'Maskat', istanbul: 'Istanbul' },
  ru: { azan: 'Азан', fajr: 'Азан на фаджр', lib: 'Библиотека азанов — голос №', haram: 'Заповедная мечеть', nabawi: 'Мечеть Пророка', aqsa: 'Мечеть Аль-Акса', makkah: 'Мекка', madinah: 'Медина', jerusalem: 'Иерусалим', cairo: 'Каир', riyadh: 'Эр-Рияд', dubai: 'Дубай', damascus: 'Дамаск', muscat: 'Маскат', istanbul: 'Стамбул' },
  hi: { azan: 'अज़ान', fajr: 'फ़ज्र की अज़ान', lib: 'अज़ान लाइब्रेरी — आवाज़ #', haram: 'मस्जिद अल-हराम', nabawi: 'मस्जिद-ए-नबवी', aqsa: 'मस्जिद अल-अक़्सा', makkah: 'मक्का', madinah: 'मदीना', jerusalem: 'यरूशलम', cairo: 'काहिरा', riyadh: 'रियाद', dubai: 'दुबई', damascus: 'दमिश्क', muscat: 'मस्कत', istanbul: 'इस्तांबुल' }
};

// [muezzin, place word key or country code]
const MUEZZINS = {
  hadrawe: ['Faruq Hadrawe', 'makkah'],
  raml: ['Muhammad Khalil Raml', 'makkah'],
  fedah: ['Nayf Fedah', 'makkah'],
  alafasy: ['Mishary Rashid Alafasy', 'KW'],
  dosari: ['Yasser Al-Dosari', 'SA'],
  qatami: ['Nasser Al-Qatami'],
  zahrani: ['Mansour Al-Zahrani'],
  daghriri: ['Hamad Al-Daghriri'],
  abdulbasit: ['Abdul Basit Abdus Samad', 'EG'],
  minshawi: ['Muhammad Siddiq Al-Minshawi', 'EG'],
  husary: ['Mahmoud Khalil Al-Husary', 'EG'],
  egypt: ['Muhammad Refaat', 'cairo'],
  ismail: ['Mustafa Ismail', 'EG'],
  banna: ['Mahmoud Ali Al-Banna', 'EG'],
  nainaa: ['Ahmed Nuinaa', 'EG'],
  shuaisha: ['Abul-Ainain Shuaisha', 'cairo'],
  naqshbandi: ['Sayed Al-Naqshbandi'],
  toubar: ['Nasreddine Toubar'],
  kazabri: ['Omar Al-Kazabri', 'MA'],
  arkani: ['Abdul-Wali Al-Arkani'],
  junayd: ['Taha Al-Junayd'],
  yamani: ['Wadi Al-Yamani'],
  nafees: ['Ahmad Al-Nafees'],
  trablsy: ['Ahmad Al-Tarabulsi']
};

const PLACES = {
  makkah: ['haram', 'makkah'], madinah: ['nabawi', 'madinah'], aqsa: ['aqsa', 'jerusalem'],
  riyadh: ['riyadh', 'SA'], dubai: ['dubai', 'AE'], kuwait: ['KW'], syria: ['damascus', 'SY'],
  muscat: ['muscat', 'OM'], tunisia: ['TN'], turkey: ['istanbul', 'TR']
};

export function azanLabel(v, lang) {
  if (lang === 'ar') return v.name;
  const w = W[lang];
  if (!w) return v.nameEn || v.name;

  const countries = new Intl.DisplayNames([lang], { type: 'region' });
  const word = (key) => w[key] || countries.of(key);

  const library = /^aladhan_(\d+)$/.exec(v.id);
  if (library) return w.lib + library[1];

  const fajr = /^(makkah|madinah)_fajr$/.exec(v.id);
  if (fajr) return `${w.fajr} — ${word(PLACES[fajr[1]][0])}`;

  if (PLACES[v.id]) return `${w.azan} — ${PLACES[v.id].map(word).join(', ')}`;

  const muezzin = MUEZZINS[v.id];
  if (!muezzin) return v.nameEn || v.name;
  const [person, place] = muezzin;
  return `${w.azan} — ${person}${place ? ` (${word(place)})` : ''}`;
}
