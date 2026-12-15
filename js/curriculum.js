window.WG = window.WG || {};

function makeSeed(lessonId, idx, target, translit, meaning, freq, pic = '📖', mem = '') {
    return {
        id: `l${lessonId}-w${idx}`, lessonId: String(lessonId),
        target, translit, meaning, freq, pic, mem,
        lang: 'ur-PK', stage: 0, streak: 0,
        nextReview: Date.now(), createdAt: Date.now() - (500 - idx) * 1000
    };
}

WG.INITIAL_URDU_CURRICULUM = [
    // ============================================================
    // LESSON 1: چڑیا گھر کی سیر (Zoo Trip) — nouns, verbs, useful words
    // ============================================================
    makeSeed('1', 1, 'اور', 'aur', 'and', 12, '➕', 'Joins two words or things together.'),
    makeSeed('1', 2, 'سے', 'se', 'from', 12, '➡️', 'Shows starting point, e.g., "گھر سے" (from home).'),
    makeSeed('1', 3, 'ہم', 'hum', 'we', 11, '👨‍👩‍👧‍👦', 'Talking about ourselves together.'),
    makeSeed('1', 4, 'میں', 'mein', 'in', 10, '📦', 'Inside something, e.g., "پنجرے میں".'),
    makeSeed('1', 5, 'کو', 'ko', 'to', 8, '🎯', 'Points to someone or something: "شیر کو دیکھا".'),
    makeSeed('1', 6, 'چڑیا گھر', 'chiriya ghar', 'zoo', 7, '🦁', 'Bird house (چڑیا + گھر) = Zoo!'),
    makeSeed('1', 7, 'بہت', 'bohat', 'very', 6, '🌟', 'Means very / lots: "بہت بڑا" or "بہت مزا".'),
    makeSeed('1', 8, 'گھر', 'ghar', 'home', 6, '🏠', 'Where family lives.'),
    makeSeed('1', 9, 'سب', 'sab', 'everyone / all', 5, '🌍', 'Everyone or everything: "سب بچے".'),
    makeSeed('1', 10, 'بھی', 'bhi', 'also', 4, '✌️', 'Means also / too: "ہاتھی بھی دیکھا".'),
    makeSeed('1', 11, 'شیر', 'sher', 'lion', 4, '🦁', 'King of the jungle with a loud roar!'),
    makeSeed('1', 12, 'اپنے', 'apne', 'own', 4, '🫶', 'One’s own: "اپنے گھر".'),
    makeSeed('1', 13, 'ابو', 'abbu', 'father', 3, '👨', 'Loving Urdu word for Dad.'),
    makeSeed('1', 14, 'تینوں', 'teenon', 'all three', 3, '3️⃣', 'All three together.'),
    makeSeed('1', 15, 'کشتی', 'kashti', 'boat', 3, '🚣', 'Floats on water for a ride.'),
    makeSeed('1', 16, 'لیے', 'liye', 'for', 3, '🎁', 'Means "for", like "اِس لیے".'),
    makeSeed('1', 17, 'مچھلی', 'machli', 'fish', 3, '🐟', 'Swims in water!'),
    makeSeed('1', 18, 'گھر والے', 'ghar wale', 'family', 3, '👨‍👩‍👧‍👦', 'People of the house = family.'),
    makeSeed('1', 19, 'آئے', 'aaye', 'came', 3, '🚶', 'Past form of آنا (to come).'),
    makeSeed('1', 20, 'بچے', 'bache', 'children', 3, '🧒', 'Kids / children.'),
    makeSeed('1', 21, 'چل', 'chal', 'go / walk', 3, '👣', 'From چلنا (to walk / move).'),
    makeSeed('1', 22, 'دیکھنا', 'dekhna', 'to see', 3, '👀', 'From دیکھنا (to look / see).'),
    makeSeed('1', 23, 'اندر', 'andar', 'inside', 2, '📥', 'Inside, opposite of باہر.'),
    makeSeed('1', 24, 'بھائی', 'bhai', 'brother', 2, '👦', 'Brother in Urdu.'),
    makeSeed('1', 25, 'پہلے', 'pehle', 'first', 2, '1️⃣', 'First in order or time.'),
    makeSeed('1', 26, 'پنجرے', 'pinjre', 'cages', 2, '🦓', 'Animal enclosures at the zoo.'),
    makeSeed('1', 27, 'ٹکٹ', 'ticket', 'ticket', 2, '🎟️', 'Entry ticket at the zoo gate.'),
    makeSeed('1', 28, 'چند', 'chand', 'few', 2, '🤏', 'A small number, like "چند منٹ".'),
    makeSeed('1', 29, 'دھاڑ', 'dhaar', 'roar', 2, '🗣️', 'Loud sound a lion makes.'),
    makeSeed('1', 30, 'دیر', 'der', 'delay / while', 2, '⏳', 'A little while: "تھوڑی دیر".'),
    makeSeed('1', 31, 'سیر', 'sair', 'trip / outing', 2, '🏞️', 'Fun outing: "چڑیا گھر کی سیر".'),
    makeSeed('1', 32, 'سواری', 'sawari', 'ride', 2, '🎠', 'Riding a boat or swing.'),
    makeSeed('1', 33, 'غصے', 'ghusse', 'anger', 2, '😠', 'Feeling angry: "غصے سے".'),
    makeSeed('1', 34, 'کچھ', 'kuch', 'some', 2, '🧺', 'Some or a little.'),
    makeSeed('1', 35, 'کھانے', 'khaane', 'food', 2, '🍱', 'Food / eating.'),
    makeSeed('1', 36, 'گئے', 'gaye', 'went', 2, '🏃', 'Past plural of جانا (to go).'),
    makeSeed('1', 37, 'مجھے', 'mujhe', 'to me', 2, '🙋', 'To me: "مجھے پسند آیا".'),
    makeSeed('1', 38, 'نظر', 'nazar', 'sight', 2, '👁️', 'Seen in sight: "نظر آیا".'),
    makeSeed('1', 39, 'ہمارے', 'hamare', 'our', 2, '🤝', 'Belonging to us: "ہمارے ابو".'),
    makeSeed('1', 40, 'ہمیں', 'hamein', 'to us', 2, '👥', 'To us: "ہمیں بہت مزا آیا".'),
    makeSeed('1', 41, 'ہاتھی', 'haathi', 'elephant', 2, '🐘', 'Big animal with a long trunk!'),
    makeSeed('1', 42, 'درختوں', 'darakhton', 'trees', 2, '🌳', 'Plural of درخت (tree).'),

    // ============================================================
    // LESSON 2: بچوں سے پیار (Kindness to Children)
    // ============================================================
    makeSeed('2', 1, 'سے', 'se', 'from', 12, '➡️', 'Connects words: "بچوں سے پیار".'),
    makeSeed('2', 2, 'آپ', 'aap', 'you (respectful)', 6, '🙏', 'Respectful pronoun in Urdu.'),
    makeSeed('2', 3, 'اور', 'aur', 'and', 5, '➕', 'Joins words together.'),
    makeSeed('2', 4, 'بچوں', 'bachon', 'children (plural)', 5, '🧒', 'Plural form of بچے.'),
    makeSeed('2', 5, 'پیار', 'pyaar', 'love', 4, '❤️', 'Kindness and love.'),
    makeSeed('2', 6, 'محبت', 'mohabbat', 'affection', 3, '💖', 'Warm love and care.'),
    makeSeed('2', 7, 'جب', 'jab', 'when', 2, '⏰', 'Means when: "جب بھی ملتے".'),
    makeSeed('2', 8, 'بھی', 'bhi', 'also', 2, '✌️', 'Means also / too.'),
    makeSeed('2', 9, 'ملتے', 'milte', 'met', 2, '👋', 'From ملنا (to meet).'),
    makeSeed('2', 10, 'انہیں', 'unhein', 'to them', 2, '👥', 'Refers to them.'),
    makeSeed('2', 11, 'ایک', 'aik', 'one', 2, '1️⃣', 'Number one (1).'),
    makeSeed('2', 12, 'حضرت', 'Hazrat', 'respected title', 2, '🌿', 'Title of respect.'),
    makeSeed('2', 13, 'وقت', 'waqt', 'time (moment)', 2, '⌚', 'Time or moment.'),
    makeSeed('2', 14, 'بار', 'baar', 'times (once)', 2, '🔁', 'As in "ایک بار" (once).'),
    makeSeed('2', 15, 'رسول', 'Rasool', 'messenger', 2, '📜', 'Messenger.'),
    makeSeed('2', 16, 'نواسوں', 'nawason', 'grandsons', 2, '👦👦', 'Grandsons.'),
    makeSeed('2', 17, 'فرمایا', 'farmaya', 'said (respectful)', 2, '💬', 'Respectful word for said.'),

    // ============================================================
    // LESSON 3: میرا خُدا (My Creator / Hamd)
    // ============================================================
    makeSeed('3', 1, 'کو', 'ko', 'to', 4, '🎯', 'Points to receiver: "مجھ کو زندگی دی".'),
    makeSeed('3', 2, 'دی', 'di', 'gave', 4, '🎁', 'Past form of دینا (to give).'),
    makeSeed('3', 3, 'ہاں', 'haan', 'yes', 3, '✅', 'Yes! "ہاں وہ میرا خُدا ہے".'),
    makeSeed('3', 4, 'وہ', 'woh', 'He (that One)', 3, '☝️', 'Refers to Allah: "ہاں وہ میرا خُدا ہے".'),
    makeSeed('3', 5, 'میرا', 'mera', 'my', 3, '💛', 'My: "میرا خُدا".'),
    makeSeed('3', 6, 'خُدا', 'Khuda', 'God', 3, '🌌', 'Allah, our Creator.'),
    makeSeed('3', 7, 'ہے', 'hai', 'is', 3, '✨', 'Present helping verb: "میرا خُدا ہے".'),
    makeSeed('3', 8, 'جس', 'jis', 'who / which', 2, '🌟', 'Who: "جس نے بنائی دُنیا".'),
    makeSeed('3', 9, 'دُنیا', 'duniya', 'world', 2, '🌍', 'The whole world.'),
    makeSeed('3', 10, 'بھی', 'bhi', 'also', 2, '✌️', 'Also / too: "مجھ کو بھی".'),
    makeSeed('3', 11, 'زندگی', 'zindagi', 'life', 2, '🌱', 'Gift of life.'),
    makeSeed('3', 12, 'بنائی', 'banai', 'created (fem.)', 1, '🛠️', 'Created: "جس نے بنائی دُنیا".'),
    makeSeed('3', 13, 'بسائی', 'basai', 'populated', 1, '🏘️', 'Populated / settled: "جس نے بسائی دُنیا".'),
    makeSeed('3', 14, 'مجھ', 'mujh', 'me', 1, '🙋', 'Me: "مجھ کو بھی".'),
    makeSeed('3', 15, 'تُجھ', 'tujh', 'you', 1, '👉', 'You: "تُجھ کو بھی".'),
    makeSeed('3', 16, 'اُس', 'us', 'that One', 1, '☝️', 'He: "اُس نے بنائے".'),
    makeSeed('3', 17, 'بنائے', 'banaye', 'made (plural)', 1, '✨', 'Created: "اُس نے بنائے سارے".'),
    makeSeed('3', 18, 'سارے', 'saare', 'all (plural)', 1, '🌐', 'All of them.'),
    makeSeed('3', 19, 'یہ', 'yeh', 'this / these', 1, '👇', 'This / these.'),
    makeSeed('3', 20, 'چاند', 'chaand', 'moon', 1, '🌙', 'The bright moon at night.'),
    makeSeed('3', 21, 'اور', 'aur', 'and', 1, '➕', 'And: "چاند اور تارے".'),
    makeSeed('3', 22, 'تارے', 'taare', 'stars', 1, '⭐', 'Twinkling stars in the sky.'),
    makeSeed('3', 23, 'سورج', 'sooraj', 'sun', 1, '☀️', 'The warm shining sun.'),
    makeSeed('3', 24, 'روشنی', 'roshni', 'light', 1, '💡', 'Brightness and light.'),
    makeSeed('3', 25, 'پھولوں', 'phoolon', 'flowers', 1, '🌸', 'Colorful flowers.'),
    makeSeed('3', 26, 'تازگی', 'taazgi', 'freshness', 1, '🌿', 'Fresh fragrance and life.')
];