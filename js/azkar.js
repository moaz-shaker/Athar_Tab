/**
 * Athar TAB - Azkar Module
 * Comprehensive Islamic supplications database with progress tracking
 */

const AzkarModule = (() => {
  // ============================================================
  // Morning Azkar Database (أذكار الصباح)
  // ============================================================
  const morningAzkar = [
    {
      id: 1,
      text: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
      translation: "Allah! There is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.",
      reference: "آية الكرسي - البقرة ٢٥٥",
      count: 1,
      category: "morning"
    },
    {
      id: 2,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾",
      translation: "Say, He is Allah, [who is] One. Allah, the Eternal Refuge. He neither begets nor is born. Nor is there to Him any equivalent.",
      reference: "سورة الإخلاص - ٣ مرات",
      count: 3,
      category: "morning"
    },
    {
      id: 3,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾",
      translation: "Say, I seek refuge in the Lord of daybreak. From the evil of that which He created. And from the evil of darkness when it settles. And from the evil of the blowers in knots. And from the evil of an envier when he envies.",
      reference: "سورة الفلق - ٣ مرات",
      count: 3,
      category: "morning"
    },
    {
      id: 4,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾",
      translation: "Say, I seek refuge in the Lord of mankind. The Sovereign of mankind. The God of mankind. From the evil of the retreating whisperer. Who whispers in the breasts of mankind. Among jinn and among mankind.",
      reference: "سورة الناس - ٣ مرات",
      count: 3,
      category: "morning"
    },
    {
      id: 5,
      text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
      translation: "We have reached the morning and at this very time all sovereignty belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this day and the good of what follows it, and I seek refuge in You from the evil of this day and the evil of what follows it. My Lord, I seek refuge in You from laziness and senility. My Lord, I seek refuge in You from torment in the Fire and torment in the grave.",
      reference: "صحيح مسلم",
      count: 1,
      category: "morning"
    },
    {
      id: 6,
      text: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
      translation: "O Allah, by Your leave we have reached the morning and by Your leave we have reached the evening, by Your leave we live and die, and unto You is our resurrection.",
      reference: "سنن الترمذي",
      count: 1,
      category: "morning"
    },
    {
      id: 7,
      text: "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",
      translation: "O Allah, what blessing I or any of Your creation have risen upon, is from You alone, without partner, so for You is all praise and unto You all thanks.",
      reference: "سنن أبي داود",
      count: 1,
      category: "morning"
    },
    {
      id: 8,
      text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ",
      translation: "O Allah, grant my body health. O Allah, grant my hearing health. O Allah, grant my sight health. None has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped except You.",
      reference: "سنن أبي داود",
      count: 3,
      category: "morning"
    },
    {
      id: 9,
      text: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
      translation: "Allah is Sufficient for me, none has the right to be worshipped except Him, upon Him I rely and He is Lord of the exalted throne.",
      reference: "سورة التوبة ١٢٩ - سنن أبي داود",
      count: 7,
      category: "morning"
    },
    {
      id: 10,
      text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
      translation: "In the name of Allah with whose name nothing is harmed on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
      reference: "سنن أبي داود وسنن الترمذي",
      count: 3,
      category: "morning"
    },
    {
      id: 11,
      text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
      translation: "O Allah, I ask You for pardon and well-being in this life and the next. O Allah, I ask You for pardon and well-being in my religious and worldly affairs, and my family and my wealth. O Allah, veil my weaknesses and set at ease my dismay. O Allah, preserve me from the front and from behind, and on my right and on my left, and from above, and I seek refuge in Your greatness from being unexpectedly destroyed from beneath me.",
      reference: "سنن أبي داود وسنن ابن ماجه",
      count: 1,
      category: "morning"
    },
    {
      id: 12,
      text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ",
      translation: "O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped except You.",
      reference: "سنن أبي داود",
      count: 3,
      category: "morning"
    },
    {
      id: 13,
      text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
      translation: "I am pleased with Allah as a Lord, and Islam as a religion and Muhammad (peace be upon him) as a Prophet.",
      reference: "سنن أبي داود وسنن الترمذي",
      count: 3,
      category: "morning"
    },
    {
      id: 14,
      text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
      translation: "How perfect Allah is and I praise Him by the number of His creation, and His pleasure, and the weight of His throne, and the ink of His words.",
      reference: "صحيح مسلم",
      count: 3,
      category: "morning"
    },
    {
      id: 15,
      text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
      translation: "None has the right to be worshipped except Allah, alone, without partner, to Him belongs all sovereignty and praise, and He is over all things omnipotent.",
      reference: "صحيح البخاري ومسلم",
      count: 10,
      category: "morning"
    },
    {
      id: 16,
      text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
      translation: "How perfect Allah is and I praise Him.",
      reference: "صحيح البخاري ومسلم",
      count: 100,
      category: "morning"
    },
    {
      id: 17,
      text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
      translation: "I seek Allah's forgiveness and I repent to Him.",
      reference: "صحيح البخاري ومسلم",
      count: 100,
      category: "morning"
    },
    {
      id: 18,
      text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ",
      translation: "O Ever-Living, O Self-Sustaining, in Your mercy I seek relief. Rectify for me all of my affairs and do not leave me to myself even for the blink of an eye.",
      reference: "مسند أحمد",
      count: 1,
      category: "morning"
    },
    {
      id: 19,
      text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ",
      translation: "O Allah, send prayers and peace upon our Prophet Muhammad.",
      reference: "صحيح مسلم",
      count: 10,
      category: "morning"
    },
    {
      id: 20,
      text: "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",
      translation: "O Allah, verily I have reached the morning and I call upon You, the bearers of Your throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your slave and messenger.",
      reference: "سنن أبي داود",
      count: 4,
      category: "morning"
    }
  ];

  // ============================================================
  // Evening Azkar Database (أذكار المساء)
  // ============================================================
  const eveningAzkar = [
    {
      id: 101,
      text: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
      translation: "Allah! There is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.",
      reference: "آية الكرسي - البقرة ٢٥٥",
      count: 1,
      category: "evening"
    },
    {
      id: 102,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾",
      translation: "Say, He is Allah, [who is] One. Allah, the Eternal Refuge. He neither begets nor is born. Nor is there to Him any equivalent.",
      reference: "سورة الإخلاص - ٣ مرات",
      count: 3,
      category: "evening"
    },
    {
      id: 103,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾",
      translation: "Say, I seek refuge in the Lord of daybreak. From the evil of that which He created. And from the evil of darkness when it settles. And from the evil of the blowers in knots. And from the evil of an envier when he envies.",
      reference: "سورة الفلق - ٣ مرات",
      count: 3,
      category: "evening"
    },
    {
      id: 104,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾",
      translation: "Say, I seek refuge in the Lord of mankind. The Sovereign of mankind. The God of mankind. From the evil of the retreating whisperer. Who whispers in the breasts of mankind. Among jinn and among mankind.",
      reference: "سورة الناس - ٣ مرات",
      count: 3,
      category: "evening"
    },
    {
      id: 105,
      text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ",
      translation: "We have reached the evening and at this very time all sovereignty belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this night and the good of what follows it, and I seek refuge in You from the evil of this night and the evil of what follows it. My Lord, I seek refuge in You from laziness and senility. My Lord, I seek refuge in You from torment in the Fire and torment in the grave.",
      reference: "صحيح مسلم",
      count: 1,
      category: "evening"
    },
    {
      id: 106,
      text: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
      translation: "O Allah, by Your leave we have reached the evening and by Your leave we have reached the morning, by Your leave we live and die, and unto You is our return.",
      reference: "سنن الترمذي",
      count: 1,
      category: "evening"
    },
    {
      id: 107,
      text: "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ",
      translation: "O Allah, what blessing I or any of Your creation have come upon this evening, is from You alone, without partner, so for You is all praise and unto You all thanks.",
      reference: "سنن أبي داود",
      count: 1,
      category: "evening"
    },
    {
      id: 108,
      text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ",
      translation: "O Allah, grant my body health. O Allah, grant my hearing health. O Allah, grant my sight health. None has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped except You.",
      reference: "سنن أبي داود",
      count: 3,
      category: "evening"
    },
    {
      id: 109,
      text: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
      translation: "Allah is Sufficient for me, none has the right to be worshipped except Him, upon Him I rely and He is Lord of the exalted throne.",
      reference: "سورة التوبة ١٢٩ - سنن أبي داود",
      count: 7,
      category: "evening"
    },
    {
      id: 110,
      text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
      translation: "In the name of Allah with whose name nothing is harmed on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
      reference: "سنن أبي داود وسنن الترمذي",
      count: 3,
      category: "evening"
    },
    {
      id: 111,
      text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي",
      translation: "O Allah, I ask You for pardon and well-being in this life and the next. O Allah, I ask You for pardon and well-being in my religious and worldly affairs, and my family and my wealth. O Allah, veil my weaknesses and set at ease my dismay. O Allah, preserve me from the front and from behind, and on my right and on my left, and from above, and I seek refuge in Your greatness from being unexpectedly destroyed from beneath me.",
      reference: "سنن أبي داود وسنن ابن ماجه",
      count: 1,
      category: "evening"
    },
    {
      id: 112,
      text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
      translation: "I am pleased with Allah as a Lord, and Islam as a religion and Muhammad (peace be upon him) as a Prophet.",
      reference: "سنن أبي داود وسنن الترمذي",
      count: 3,
      category: "evening"
    },
    {
      id: 113,
      text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      translation: "I seek refuge in the perfect words of Allah from the evil of that which He has created.",
      reference: "صحيح مسلم",
      count: 3,
      category: "evening"
    },
    {
      id: 114,
      text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ",
      translation: "How perfect Allah is and I praise Him by the number of His creation, and His pleasure, and the weight of His throne, and the ink of His words.",
      reference: "صحيح مسلم",
      count: 3,
      category: "evening"
    },
    {
      id: 115,
      text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
      translation: "None has the right to be worshipped except Allah, alone, without partner, to Him belongs all sovereignty and praise, and He is over all things omnipotent.",
      reference: "صحيح البخاري ومسلم",
      count: 10,
      category: "evening"
    },
    {
      id: 116,
      text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
      translation: "How perfect Allah is and I praise Him.",
      reference: "صحيح البخاري ومسلم",
      count: 100,
      category: "evening"
    },
    {
      id: 117,
      text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
      translation: "I seek Allah's forgiveness and I repent to Him.",
      reference: "صحيح البخاري ومسلم",
      count: 100,
      category: "evening"
    },
    {
      id: 118,
      text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ",
      translation: "O Ever-Living, O Self-Sustaining, in Your mercy I seek relief. Rectify for me all of my affairs and do not leave me to myself even for the blink of an eye.",
      reference: "مسند أحمد",
      count: 1,
      category: "evening"
    },
    {
      id: 119,
      text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ",
      translation: "O Allah, send prayers and peace upon our Prophet Muhammad.",
      reference: "صحيح مسلم",
      count: 10,
      category: "evening"
    },
    {
      id: 120,
      text: "اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",
      translation: "O Allah, verily I have reached the evening and I call upon You, the bearers of Your throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your slave and messenger.",
      reference: "سنن أبي داود",
      count: 4,
      category: "evening"
    }
  ];

  // ============================================================
  // Quranic Supplications (أدعية قرآنية)
  // ============================================================
  const quranicDuas = [
    {
      id: 201,
      text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
      translation: "Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.",
      reference: "البقرة - ٢٠١",
      count: 1,
      category: "quran"
    },
    {
      id: 202,
      text: "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
      translation: "Our Lord, do not impose blame upon us if we have forgotten or erred. Our Lord, and lay not upon us a burden like that which You laid upon those before us. Our Lord, and burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us. You are our protector, so give us victory over the disbelieving people.",
      reference: "البقرة - ٢٨٦",
      count: 1,
      category: "quran"
    },
    {
      id: 203,
      text: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ",
      translation: "Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.",
      reference: "آل عمران - ٨",
      count: 1,
      category: "quran"
    },
    {
      id: 204,
      text: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
      translation: "My Lord, make me an establisher of prayer, and [many] from my descendants. Our Lord, and accept my supplication.",
      reference: "إبراهيم - ٤٠",
      count: 1,
      category: "quran"
    },
    {
      id: 205,
      text: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
      translation: "Our Lord, forgive me and my parents and the believers the Day the account is established.",
      reference: "إبراهيم - ٤١",
      count: 1,
      category: "quran"
    },
    {
      id: 206,
      text: "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ",
      translation: "My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to do righteousness of which You approve. And admit me by Your mercy into [the ranks of] Your righteous servants.",
      reference: "النمل - ١٩",
      count: 1,
      category: "quran"
    },
    {
      id: 207,
      text: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
      translation: "Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.",
      reference: "الفرقان - ٧٤",
      count: 1,
      category: "quran"
    },
    {
      id: 208,
      text: "رَبِّ اشْرَحْ لِي صَدْرِي ﴿٢٥﴾ وَيَسِّرْ لِي أَمْرِي ﴿٢٦﴾ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ﴿٢٧﴾ يَفْقَهُوا قَوْلِي ﴿٢٨﴾",
      translation: "My Lord, expand for me my breast. And ease for me my task. And untie the knot from my tongue. That they may understand my speech.",
      reference: "طه - ٢٥:٢٨",
      count: 1,
      category: "quran"
    },
    {
      id: 209,
      text: "رَبِّ زِدْنِي عِلْمًا",
      translation: "My Lord, increase me in knowledge.",
      reference: "طه - ١١٤",
      count: 1,
      category: "quran"
    },
    {
      id: 210,
      text: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
      translation: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
      reference: "الأنبياء - ٨٧",
      count: 1,
      category: "quran"
    },
    {
      id: 211,
      text: "رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ",
      translation: "My Lord, indeed I am, for whatever good You would send down to me, in need.",
      reference: "القصص - ٢٤",
      count: 1,
      category: "quran"
    },
    {
      id: 212,
      text: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
      translation: "Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.",
      reference: "الأعراف - ٢٣",
      count: 1,
      category: "quran"
    },
    {
      id: 213,
      text: "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
      translation: "Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people.",
      reference: "البقرة - ٢٥٠",
      count: 1,
      category: "quran"
    },
    {
      id: 214,
      text: "رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
      translation: "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.",
      reference: "الكهف - ١٠",
      count: 1,
      category: "quran"
    },
    {
      id: 215,
      text: "رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ",
      translation: "My Lord, grant me from Yourself a good offspring. Indeed, You are the Hearer of supplication.",
      reference: "آل عمران - ٣٨",
      count: 1,
      category: "quran"
    }
  ];

  // ============================================================
  // Storage Keys
  // ============================================================
  const STORAGE_KEYS = {
    CUSTOM_AZKAR: "athar_custom_azkar",
    AZKAR_PROGRESS: "athar_azkar_progress",
    PROGRESS_DATE: "athar_azkar_progress_date"
  };

  // ============================================================
  // Helper: Get today's date string
  // ============================================================
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  // ============================================================
  // Public API
  // ============================================================

  /**
   * Get all morning azkar
   * @returns {Array} Morning azkar list
   */
  function getMorningAzkar() {
    return JSON.parse(JSON.stringify(morningAzkar));
  }

  /**
   * Get all evening azkar
   * @returns {Array} Evening azkar list
   */
  function getEveningAzkar() {
    return JSON.parse(JSON.stringify(eveningAzkar));
  }

  /**
   * Get all Quranic supplications
   * @returns {Array} Quranic duas list
   */
  function getQuranicDuas() {
    return JSON.parse(JSON.stringify(quranicDuas));
  }

  /**
   * Get user's custom azkar from storage
   * @returns {Promise<Array>} Custom azkar list
   */
  async function getCustomAzkar() {
    try {
      const result = await chrome.storage.local.get(STORAGE_KEYS.CUSTOM_AZKAR);
      return result[STORAGE_KEYS.CUSTOM_AZKAR] || [];
    } catch (e) {
      // Fallback for non-extension context
      try {
        const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_AZKAR);
        return data ? JSON.parse(data) : [];
      } catch {
        return [];
      }
    }
  }

  /**
   * Add a custom zikr
   * @param {string} text - The zikr text
   * @param {number} count - Repetition count
   * @returns {Promise<Object>} The created zikr
   */
  async function addCustomZikr(text, count = 1) {
    const customAzkar = await getCustomAzkar();
    const newZikr = {
      id: Date.now(),
      text: text.trim(),
      translation: "",
      reference: "ذكر مخصص",
      count: Math.max(1, parseInt(count) || 1),
      category: "custom"
    };
    customAzkar.push(newZikr);

    try {
      await chrome.storage.local.set({ [STORAGE_KEYS.CUSTOM_AZKAR]: customAzkar });
    } catch (e) {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_AZKAR, JSON.stringify(customAzkar));
    }

    return newZikr;
  }

  /**
   * Remove a custom zikr by ID
   * @param {number} id - The zikr ID to remove
   * @returns {Promise<boolean>} Whether removal was successful
   */
  async function removeCustomZikr(id) {
    const customAzkar = await getCustomAzkar();
    const filtered = customAzkar.filter(z => z.id !== id);

    if (filtered.length === customAzkar.length) return false;

    try {
      await chrome.storage.local.set({ [STORAGE_KEYS.CUSTOM_AZKAR]: filtered });
    } catch (e) {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_AZKAR, JSON.stringify(filtered));
    }

    return true;
  }

  /**
   * Get today's azkar progress
   * @returns {Promise<Object>} Progress map { zikrId: completedCount }
   */
  async function getAzkarProgress() {
    try {
      const result = await chrome.storage.local.get([STORAGE_KEYS.AZKAR_PROGRESS, STORAGE_KEYS.PROGRESS_DATE]);
      const savedDate = result[STORAGE_KEYS.PROGRESS_DATE];
      const today = getTodayKey();

      // Reset if it's a new day
      if (savedDate !== today) {
        await resetAzkarProgress();
        return {};
      }

      return result[STORAGE_KEYS.AZKAR_PROGRESS] || {};
    } catch (e) {
      try {
        const savedDate = localStorage.getItem(STORAGE_KEYS.PROGRESS_DATE);
        const today = getTodayKey();

        if (savedDate !== today) {
          await resetAzkarProgress();
          return {};
        }

        const data = localStorage.getItem(STORAGE_KEYS.AZKAR_PROGRESS);
        return data ? JSON.parse(data) : {};
      } catch {
        return {};
      }
    }
  }

  /**
   * Mark a zikr as completed (increment counter)
   * @param {number} id - The zikr ID
   * @returns {Promise<number>} The new completed count
   */
  let zikrQueue = Promise.resolve();
  function markZikrComplete(id) {
    // serialize read-modify-write so rapid taps never lose increments
    const run = zikrQueue.then(() => markZikrCompleteImpl(id));
    zikrQueue = run.catch(() => {});
    return run;
  }
  async function markZikrCompleteImpl(id) {
    const progress = await getAzkarProgress();
    const currentCount = progress[id] || 0;
    progress[id] = currentCount + 1;
    const today = getTodayKey();

    try {
      await chrome.storage.local.set({
        [STORAGE_KEYS.AZKAR_PROGRESS]: progress,
        [STORAGE_KEYS.PROGRESS_DATE]: today
      });
    } catch (e) {
      localStorage.setItem(STORAGE_KEYS.AZKAR_PROGRESS, JSON.stringify(progress));
      localStorage.setItem(STORAGE_KEYS.PROGRESS_DATE, today);
    }

    return progress[id];
  }

  /**
   * Reset daily azkar progress
   * @returns {Promise<void>}
   */
  async function resetAzkarProgress() {
    const today = getTodayKey();

    try {
      await chrome.storage.local.set({
        [STORAGE_KEYS.AZKAR_PROGRESS]: {},
        [STORAGE_KEYS.PROGRESS_DATE]: today
      });
    } catch (e) {
      localStorage.setItem(STORAGE_KEYS.AZKAR_PROGRESS, JSON.stringify({}));
      localStorage.setItem(STORAGE_KEYS.PROGRESS_DATE, today);
    }
  }

  /**
   * Get all azkar combined (for search, etc.)
   * @returns {Array} All built-in azkar
   */
  function getAllBuiltInAzkar() {
    return [...morningAzkar, ...eveningAzkar, ...quranicDuas];
  }

  /**
   * Determine if current time is morning or evening
   * Morning: Fajr to Asr (roughly 4 AM - 3 PM)
   * Evening: Asr to Fajr (roughly 3 PM - 4 AM)
   * @returns {string} "morning" or "evening"
   */
  function getCurrentPeriod() {
    const hour = new Date().getHours();
    return (hour >= 4 && hour < 15) ? "morning" : "evening";
  }

  /**
   * Get the appropriate azkar for the current time of day
   * @returns {Array} Morning or evening azkar based on time
   */
  function getCurrentAzkar() {
    return getCurrentPeriod() === "morning" ? getMorningAzkar() : getEveningAzkar();
  }

  /**
   * Calculate total and completed counts for progress display
   * @param {Array} azkarList - The list of azkar to check
   * @param {Object} progress - The progress map
   * @returns {Object} { total, completed, percentage }
   */
  function calculateProgress(azkarList, progress) {
    let total = 0;
    let completed = 0;

    azkarList.forEach(zikr => {
      total += zikr.count;
      const done = Math.min(progress[zikr.id] || 0, zikr.count);
      completed += done;
    });

    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, percentage };
  }

  // ============================================================
  // Module Public Interface
  // ============================================================
  return {
    getMorningAzkar,
    getEveningAzkar,
    getQuranicDuas,
    getCustomAzkar,
    addCustomZikr,
    removeCustomZikr,
    markZikrComplete,
    resetAzkarProgress,
    getAzkarProgress,
    getAllBuiltInAzkar,
    getCurrentPeriod,
    getCurrentAzkar,
    calculateProgress
  };
})();

if (typeof window !== 'undefined') {
  window.AzkarModule = AzkarModule;
}

export default AzkarModule;
export { AzkarModule };
