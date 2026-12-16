window.WG = window.WG || {};

WG.STORAGE_KEY = 'wordgarden_urdu_v11';

WG.LESSONS = [
    { id: 'all', shortTitle: 'All Lessons', urduTitle: 'تمام اسباق', englishTitle: 'All Lessons', icon: '🏡' },
    { id: '1', shortTitle: '1. میرا خُدا', urduTitle: 'میرا خُدا', englishTitle: 'My Creator (Hamd)', icon: '🌙' },
    { id: '2', shortTitle: '2. بچوں سے پیار', urduTitle: 'بچوں سے پیار', englishTitle: 'Kindness to Children', icon: '💚' },
    { id: '3', shortTitle: '3. چڑیا گھر کی سیر', urduTitle: 'چڑیا گھر کی سیر', englishTitle: 'Zoo Trip', icon: '🦁' },
    { id: '4', shortTitle: '4. اپنی حفاظت', urduTitle: 'اپنی حفاظت', englishTitle: 'Keeping Safe', icon: '🛡️' },
    { id: '5', shortTitle: '5. وَقْت کی پابندی', urduTitle: 'وَقْت کی پابندی', englishTitle: 'Punctuality', icon: '⏰' },
    { id: '6', shortTitle: '6. سبزی والا', urduTitle: 'سبزی والا', englishTitle: 'The Vegetable Seller', icon: '🥬' },
    { id: '7', shortTitle: '7. برسات', urduTitle: 'برسات', englishTitle: 'Rainy Season', icon: '🌧️' },
    { id: '8', shortTitle: '8. دوسروں کی مدد', urduTitle: 'دوسروں کی مدد کرنا', englishTitle: 'Helping Others', icon: '🤝' },
    { id: '9', shortTitle: '9. ایک تھی چڑیا', urduTitle: 'ایک تھی چڑیا', englishTitle: 'Once There Was a Sparrow', icon: '🐦' },
    { id: '10', shortTitle: '10. سچ کہو', urduTitle: 'سچ کہو', englishTitle: 'Speak the Truth', icon: '✅' },
    { id: '11', shortTitle: '11. کھانے کے آداب', urduTitle: 'کھانے پینے کے آداب', englishTitle: 'Table Manners', icon: '🍽️' },
    { id: '12', shortTitle: '12. پرکھ پارہ (دوم)', urduTitle: 'پرکھ پارہ (دوم)', englishTitle: 'Reading Part 2 — Skin Care', icon: '🩺' },
    { id: '13', shortTitle: '13. فائر بریگیڈ', urduTitle: 'فائر بریگیڈ', englishTitle: 'Fire Brigade', icon: '🚒' },
    { id: '14', shortTitle: '14. پانی بچاؤ', urduTitle: 'پانی بچاؤ', englishTitle: 'Save Water', icon: '💧' },
    { id: '15', shortTitle: '15. نئے الفاظ', urduTitle: 'نئے الفاظ', englishTitle: 'Custom Words', icon: '✨' }
];

WG.STAGE_META = [
    { name: 'Seed', emoji: '🌰', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200', intervalMs: 0 },
    { name: 'Sprout', emoji: '🌱', badgeClass: 'bg-garden-50 text-garden-700 border-garden-200', intervalMs: 4 * 3600 * 1000 },
    { name: 'Growing Bud', emoji: '🌷', badgeClass: 'bg-pink-50 text-pink-700 border-pink-200', intervalMs: 24 * 3600 * 1000 },
    { name: 'Full Bloom', emoji: '🌻', badgeClass: 'bg-sunny-100 text-amber-900 border-sunny-400', intervalMs: 72 * 3600 * 1000 }
];

WG.LEGACY_CHAPTER2_URDU = [];
WG.LEGACY_CHAPTER1_URDU = [];