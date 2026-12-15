window.WG = window.WG || {};

WG.STORAGE_KEY = 'wordgarden_urdu_v5'; // bumped version => fresh state

WG.LESSONS = [
    { id: 'all', shortTitle: 'All Lessons', urduTitle: 'تمام اسباق', englishTitle: 'All Lessons', icon: '🏡' },
    { id: '1', shortTitle: '1. میرا خُدا', urduTitle: 'میرا خُدا', englishTitle: 'My Creator (Hamd)', icon: '🌙' },
    { id: '2', shortTitle: '2. بچوں سے پیار', urduTitle: 'بچوں سے پیار', englishTitle: 'Kindness to Children', icon: '💚' },
    { id: '3', shortTitle: '3. چڑیا گھر کی سیر', urduTitle: 'چڑیا گھر کی سیر', englishTitle: 'Zoo Trip', icon: '🦁' },
    { id: '4', shortTitle: '4. نئے الفاظ', urduTitle: 'نئے الفاظ', englishTitle: 'Custom Words', icon: '✨' }
];

WG.STAGE_META = [
    { name: 'Seed', emoji: '🌰', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200', intervalMs: 0 },
    { name: 'Sprout', emoji: '🌱', badgeClass: 'bg-garden-50 text-garden-700 border-garden-200', intervalMs: 4 * 3600 * 1000 },
    { name: 'Growing Bud', emoji: '🌷', badgeClass: 'bg-pink-50 text-pink-700 border-pink-200', intervalMs: 24 * 3600 * 1000 },
    { name: 'Full Bloom', emoji: '🌻', badgeClass: 'bg-sunny-100 text-amber-900 border-sunny-400', intervalMs: 72 * 3600 * 1000 }
];

WG.LEGACY_CHAPTER2_URDU = [
    'ہمارے پیارے نبی خاتم النبیین صلی اللہ علیہ و علی آلہ واصحابہ وسلم بچوں سے بہت پیار کرتے تھے۔',
    'آپ ﷺ جب بھی بچوں سے ملتے تو انہیں سلام کرتے اور شفقت فرماتے۔'
];

WG.LEGACY_CHAPTER1_URDU = [
    'جمعہ کے دن ہم سب گھر والے چڑیا گھر کی سیر کو گئے۔',
    'ابو نے ٹکٹ لیے اور ہم اندر چلے گئے۔',
    'وہاں ہم نے شیر، ہاتھی اور رنگ برنگی مچھلیاں دیکھیں۔'
];