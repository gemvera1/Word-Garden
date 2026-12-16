window.WG = window.WG || {};

WG.cachedVoices = [];

WG.refreshVoices = function () {
    if (!('speechSynthesis' in window)) return [];
    try {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length) WG.cachedVoices = v;
    } catch (e) {}
    return WG.cachedVoices;
};

if ('speechSynthesis' in window) {
    WG.refreshVoices();
    window.speechSynthesis.onvoiceschanged = WG.refreshVoices;
}

/* ==========================================================
   URDU SCRIPT CLEANING (used with real Urdu voices)
   ========================================================== */
WG.cleanUrduForSpeech = function (text) {
    let s = String(text || '');
    s = s.replace(/ﷺ/g, ' صلی اللہ علیہ وسلم ');
    s = s.replace(/ؓ/g, ' رضی اللہ عنہ ');
    s = s.replace(/ؑ/g, ' علیہ السلام ');
    s = s.replace(/ﷲ/g, ' اللہ ');
    s = s.replace(/خَاتَمُ\s*النَّبِیّٖن|خاتم\s*النبیین/g, 'خاتم النبیین');
    s = s.replace(/رَسُولُ\s*اللہِ|رسول\s*اللہ/g, 'رسول اللہ');
    s = s.replace(/صَلَّی\s*اللہُ\s*عَلَیْہِ\s*وَعَلٰی\s*اٰلِہٖ\s*وَاَصْحَابِہٖ\s*وَسَلَّمَ/g, 'صلی اللہ علیہ وسلم');
    s = s.replace(/صلی\s*اللہ\s*علیہ\s*و\s*علی\s*آلہ\s*واصحابہ\s*وسلم/g, 'صلی اللہ علیہ وسلم');
    s = s.replace(/رضی\s*اللہ\s*تعالیٰ\s*عنہ|رَضِیَ\s*اللہُ\s*تَعَالٰی\s*عَنْہُ/g, 'رضی اللہ تعالی عنہ');
    s = s.replace(/عَلَیْہِ\s*السَّلَام|علیہ\s*السلام/g, 'علیہ السلام');
    s = s.replace(/\([^)]*\)/g, ' ');
    if (s.includes('/')) {
        const parts = s.split('/').map(p => p.trim()).filter(Boolean);
        if (parts.length > 1 && parts.every(p => p.length <= 15)) s = parts[0];
        else s = parts.join(' ، ');
    }
    s = s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
    s = s.replace(/[“”"'’‘]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
};

/* ==========================================================
   ROMAN CLEANING — English voice reads this naturally
   Includes the -ay → -aye fix
   ========================================================== */
WG.cleanRomanForSpeech = function (text) {
    let s = String(text || '');
    s = s.replace(/\b\(SAW\)\b|\bSAW\b/g, ' sallallahu alaihi wasallam ');
    s = s.replace(/\b\(RA\)\b|\bRA\b/g, ' raziallahu anhu ');
    s = s.replace(/\b\(AS\)\b|\bAS\b/g, ' alaihis salam ');
    s = s.replace(/Khatam-un-Nabiyyeen|Khatam-un-Nabiyyin/gi, 'Khatam un Nabiyyeen');
    s = s.replace(/Rasool\s+Ullah/gi, 'Rasoolullah');
    s = s.replace(/\bmizaj\b/gi, 'mizaaj');
    s = s.replace(/\bmaza\b/gi, 'mazaa');
    s = s.replace(/\bthe\b/gi, 'thay');
    s = s.replace(/\bke\b/gi, 'kay');
    s = s.replace(/\bse\b/gi, 'say');
    s = s.replace(/\bne\b/gi, 'nay');
    s = s.replace(/\bwoh\b/gi, 'wo');
    s = s.replace(/\bbohat\b/gi, 'bohot');
    s = s.replace(/\bchiriya\s+ghar\b/gi, 'chidiya ghar');
    s = s.replace(/\bchiriya-ghar\b/gi, 'chidiya ghar');
    s = s.replace(/\bmachhliyan\b/gi, 'machliyan');
    s = s.replace(/\bmachhli\b/gi, 'machli');
    s = s.replace(/\bhuye\b/gi, 'huay');
    s = s.replace(/\bsaare\b/gi, 'saaray');
    s = s.replace(/\btaare\b/gi, 'taaray');
    s = s.replace(/\bchaand\b/gi, 'chand');
    s = s.replace(/\bsajde\b/gi, 'sajday');
    s = s.replace(/\bnawase\b/gi, 'nawasay');
    s = s.replace(/\bliye\b/gi, 'liyay');
    s = s.replace(/\bdiye\b/gi, 'diyay');
    s = s.replace(/\bkiye\b/gi, 'kiyay');
    s = s.replace(/\bkarte\b/gi, 'kartay');
    s = s.replace(/\bmilte\b/gi, 'miltay');
    s = s.replace(/\brahe\b/gi, 'rahay');
    s = s.replace(/\bfarmate\b/gi, 'farmatay');
    s = s.replace(/\bdete\b/gi, 'detay');
    s = s.replace(/\bdekhte\b/gi, 'dekhtay');
    s = s.replace(/\bbanaye\b/gi, 'banaaye');
    s = s.replace(/\bbasai\b/gi, 'basaai');
    s = s.replace(/\bbanai\b/gi, 'banaai');
    s = s.replace(/\buse\b/gi, 'usay');
    s = s.replace(/\bbache\b/gi, 'bachay');
    s = s.replace(/\bapne\b/gi, 'apnay');

    // ⭐ Fix trailing "-ay" so English voice reads "aye" (rhymes with "day")
    s = s.replace(/\b([A-Za-z]+)ay\b/gi, '$1aye');

    if (s.includes('/')) {
        const parts = s.split('/').map(p => p.trim()).filter(Boolean);
        if (parts.length > 1 && parts.every(p => p.length <= 15)) s = parts[0];
        else s = parts.join(', ');
    }
    s = s.replace(/\(([^)]*)\)/g, ', $1,');
    s = s.replace(/["“”'’‘]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
};

/* ==========================================================
   SPEECH STRATEGY
   Urdu/Hindi voice → Urdu script. English voice → Roman.
   ========================================================== */
WG.selectSpeechStrategy = function (urduText, romanText) {
    const voices = WG.refreshVoices();
    const urduVoice = voices.find(v => /^ur([-_]|$)/i.test(v.lang)) || voices.find(v => /urdu/i.test(v.name));
    const hindiVoice = voices.find(v => /^hi([-_]|$)/i.test(v.lang)) || voices.find(v => /hindi/i.test(v.name));
    const enInVoice = voices.find(v => /^en-IN/i.test(v.lang));
    const enVoice = voices.find(v => /^en/i.test(v.lang));

    const hasRoman = Boolean(romanText && String(romanText).trim());
    const autoRoman = hasRoman ? String(romanText).trim() : WG.autoTransliterateUrdu(urduText);

    if (urduVoice) {
        return { text: WG.cleanUrduForSpeech(urduText), lang: urduVoice.lang || 'ur-PK', voice: urduVoice, rate: 0.82, pitch: 1.0 };
    }
    if (hindiVoice) {
        return { text: WG.cleanRomanForSpeech(autoRoman), lang: hindiVoice.lang || 'hi-IN', voice: hindiVoice, rate: 0.84, pitch: 1.0 };
    }
    return {
        text: WG.cleanRomanForSpeech(autoRoman),
        lang: enInVoice ? 'en-IN' : (enVoice ? enVoice.lang : 'en-US'),
        voice: enInVoice || enVoice || null,
        rate: 0.84, pitch: 1.0
    };
};

/* ==========================================================
   SPEAK — single word
   ========================================================== */
WG.speakUrdu = function (urduText, romanText) {
    if (WG.appState.muted || !('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        WG.playback = null;
        const strategy = WG.selectSpeechStrategy(urduText, romanText);
        const utter = new SpeechSynthesisUtterance(strategy.text);
        if (strategy.lang) utter.lang = strategy.lang;
        if (strategy.voice) utter.voice = strategy.voice;
        utter.rate = strategy.rate;
        utter.pitch = strategy.pitch;
        window.speechSynthesis.speak(utter);
    } catch (e) {}
};

/* ==========================================================
   SPEAK WORD + MEANING
   ========================================================== */
WG.speakWordWithMeaning = function (urduText, romanText, meaning) {
    if (WG.appState.muted || !('speechSynthesis' in window)) return;
    try {
        window.speechSynthesis.cancel();
        WG.playback = null;
        const strategy = WG.selectSpeechStrategy(urduText, romanText);
        const utter1 = new SpeechSynthesisUtterance(strategy.text);
        if (strategy.lang) utter1.lang = strategy.lang;
        if (strategy.voice) utter1.voice = strategy.voice;
        utter1.rate = strategy.rate;
        utter1.pitch = strategy.pitch;

        const utter2 = new SpeechSynthesisUtterance(' means ' + meaning);
        utter2.lang = 'en-US';
        utter2.rate = 0.95;

        window.speechSynthesis.speak(utter1);
        window.speechSynthesis.speak(utter2);
    } catch (e) {}
};

/* ==========================================================
   QUEUED PLAYBACK — Read Aloud with pause / stop
   ========================================================== */
WG.playback = null;

WG.startQueuedPlayback = function (lines, options) {
    if (!('speechSynthesis' in window)) {
        WG.showToast('Speech not supported in this browser', 'warn');
        return;
    }
    if (WG.appState.muted) {
        WG.showToast('Sound is muted — unmute to hear reading', 'warn');
        return;
    }
    if (!lines || !lines.length) return;

    window.speechSynthesis.cancel();

    const opts = options || {};
    WG.playback = {
        lines: lines,
        index: 0,
        paused: false,
        onLine: opts.onLine || null,
        onEnd: opts.onEnd || null
    };

    const speakNext = () => {
        const pb = WG.playback;
        if (!pb) return;
        if (pb.paused) return;
        if (pb.index >= pb.lines.length) {
            const cb = pb.onEnd;
            WG.playback = null;
            if (cb) cb();
            return;
        }
        const line = pb.lines[pb.index];
        if (pb.onLine) pb.onLine(pb.index, line);

        const strategy = WG.selectSpeechStrategy(line.urdu, line.translit);
        const utter = new SpeechSynthesisUtterance(strategy.text);
        if (strategy.lang) utter.lang = strategy.lang;
        if (strategy.voice) utter.voice = strategy.voice;
        utter.rate = strategy.rate;
        utter.pitch = strategy.pitch;

        utter.onend = () => {
            if (!WG.playback) return;
            if (WG.playback.paused) return;
            WG.playback.index++;
            speakNext();
        };
        utter.onerror = () => {
            if (!WG.playback) return;
            WG.playback.index++;
            speakNext();
        };

        setTimeout(() => {
            if (!WG.playback || WG.playback.paused) return;
            window.speechSynthesis.speak(utter);
        }, 220);
    };

    speakNext();
};

WG.pausePlayback = function () {
    if (!WG.playback) return;
    WG.playback.paused = true;
    if (!window.speechSynthesis.paused) window.speechSynthesis.pause();
};

WG.resumePlayback = function () {
    if (!WG.playback) return;
    WG.playback.paused = false;
    if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
    } else {
        const lines = WG.playback.lines;
        const index = WG.playback.index;
        WG.startQueuedPlayback(lines.slice(index), {
            onLine: (i, l) => {
                if (WG.playback && WG.playback.onLine) WG.playback.onLine(index + i, l);
            },
            onEnd: () => {
                if (WG.playback && WG.playback.onEnd) WG.playback.onEnd();
                WG.playback = null;
            }
        });
    }
};

WG.stopPlayback = function () {
    WG.playback = null;
    try { window.speechSynthesis.cancel(); } catch (e) {}
};

WG.isPlaybackActive = function () {
    return Boolean(WG.playback && !WG.playback.paused);
};

/* ==========================================================
   DIAGNOSTIC
   ========================================================== */
WG.listVoices = function () {
    const v = WG.refreshVoices();
    console.table(v.map(x => ({ name: x.name, lang: x.lang, local: x.localService })));
    return v;
};