window.WG = window.WG || {};

WG.REMOVED_GRAMMAR_WORDS = [];

WG.isRemovedWord = function (w) {
    const t = String(w.target || '').trim();
    return WG.REMOVED_GRAMMAR_WORDS.includes(t);
};

/* Strip ALL diacritics & normalize so بچے/بچّے, اُس/اس, کی/کِی match as the same word */
WG.normalizeTargetKey = function (t) {
    return String(t || '')
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // remove all tashkeel
        .replace(/[إأآا]/g, 'ا')
        .replace(/[يى]/g, 'ی')
        .replace(/[ک]/g, 'ک')
        .replace(/[ہۃ]/g, 'ہ')
        .replace(/[ےۓ]/g, 'ے')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
};

WG.buildCleanWordList = function (customWords) {
    const seen = new Set();
    const out = [];

    // 1. Authoritative curriculum first, deduped by normalized target
    WG.INITIAL_URDU_CURRICULUM.forEach(w => {
        if (WG.isRemovedWord(w)) return;
        const key = WG.normalizeTargetKey(w.target);
        if (!key || seen.has(key)) return;
        seen.add(key);
        out.push({ ...w });
    });

    // 2. Append custom words that don't collide
    (customWords || []).forEach(w => {
        if (WG.isRemovedWord(w)) return;
        const key = WG.normalizeTargetKey(w.target);
        if (!key || seen.has(key)) return;
        seen.add(key);
        out.push({ ...w });
    });

    return out;
};

WG.sanitizeProfile = function (prof) {
    if (!prof) return;

    const customWords = Array.isArray(prof.words)
        ? prof.words.filter(w =>
            String(w.lessonId) === '5' ||
            String(w.id || '').startsWith('custom-') ||
            String(w.id || '').startsWith('sheet-')
        )
        : [];

    const cleanList = WG.buildCleanWordList(customWords);

    // Preserve progress by normalized target
    const progressMap = new Map();
    (prof.words || []).forEach(w => {
        const key = WG.normalizeTargetKey(w.target);
        if (!key) return;
        if (!progressMap.has(key)) {
            progressMap.set(key, {
                stage: w.stage || 0,
                streak: w.streak || 0,
                nextReview: w.nextReview || Date.now(),
                missedCount: w.missedCount || 0,
                difficult: w.difficult || false,
                wrongHistory: w.wrongHistory || []
            });
        }
    });

    prof.words = cleanList.map(w => {
        const key = WG.normalizeTargetKey(w.target);
        const saved = progressMap.get(key);
        return {
            ...w,
            stage: saved ? saved.stage : 0,
            streak: saved ? saved.streak : 0,
            nextReview: saved ? saved.nextReview : Date.now(),
            missedCount: saved ? saved.missedCount : 0,
            difficult: saved ? saved.difficult : false,
            wrongHistory: saved ? saved.wrongHistory : []
        };
    });

    if (!prof.chapterReadings) prof.chapterReadings = WG.cloneDefaultReadings();
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'].forEach(chId => {
        if (!Array.isArray(prof.chapterReadings[chId]) || prof.chapterReadings[chId].length === 0) {
            prof.chapterReadings[chId] = (WG.DEFAULT_CHAPTER_READINGS[chId] || []).map(v => ({ ...v }));
        }
    });

    const ch4 = prof.chapterReadings['4'];
    if (Array.isArray(ch4) && ch4.length <= 1 && String(ch4[0] && ch4[0].urdu || '').includes('یہاں اپنے نئے اسباق')) {
        prof.chapterReadings['4'] = (WG.DEFAULT_CHAPTER_READINGS['4'] || []).map(v => ({ ...v }));
    }

    if (!prof.readingChapterId || !['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'].includes(String(prof.readingChapterId))) {
        prof.readingChapterId = '1';
    }
};

WG.getDefaultState = function () {
    const baseWords = WG.buildCleanWordList([]);
    const baseReadings = WG.cloneDefaultReadings();

    const buildProfile = (name, emoji) => ({
        name, emoji,
        words: baseWords.map(w => ({ ...w })),
        chapterReadings: JSON.parse(JSON.stringify(baseReadings)),
        readingChapterId: '1',
        showPoemTranslit: true,
        showPoemMeaning: true,
        points: 0, streak: 0,
        selectedLesson: 'all',
        freqMin2Only: true
    });

    return {
        activeProfile: 'son',
        profiles: {
            son: buildProfile('Son', '👦🏽'),
            parent: buildProfile('Parent Test', '🧪')
        },
        driveCsvUrl: '',
        muted: false
    };
};

WG.syncCurriculumAcrossProfiles = function (sourceProfileKey) {
    const appState = WG.appState;
    if (!appState || !appState.profiles) return;
    const srcKey = sourceProfileKey || appState.activeProfile || 'son';
    const dstKey = srcKey === 'parent' ? 'son' : 'parent';
    const src = appState.profiles[srcKey];
    const dst = appState.profiles[dstKey];
    if (!src || !dst) return;
    if (src.chapterReadings) dst.chapterReadings = JSON.parse(JSON.stringify(src.chapterReadings));
    if (Array.isArray(src.words)) {
        const dstProgressMap = new Map(
            (dst.words || []).map(w => [WG.normalizeTargetKey(w.target), {
                stage: w.stage || 0, streak: w.streak || 0, nextReview: w.nextReview || Date.now(),
                missedCount: w.missedCount || 0, difficult: w.difficult || false, wrongHistory: w.wrongHistory || []
            }])
        );
        dst.words = src.words.map(w => {
            const saved = dstProgressMap.get(WG.normalizeTargetKey(w.target));
            return {
                ...w,
                stage: saved ? saved.stage : 0,
                streak: saved ? saved.streak : 0,
                nextReview: saved ? saved.nextReview : Date.now(),
                missedCount: saved ? saved.missedCount : 0,
                difficult: saved ? saved.difficult : false,
                wrongHistory: saved ? saved.wrongHistory : []
            };
        });
    }
};

WG.getActiveProfile = function () {
    if (!WG.appState.profiles) WG.appState = WG.getDefaultState();
    const key = WG.appState.activeProfile === 'parent' ? 'parent' : 'son';
    if (!WG.appState.profiles[key]) WG.appState.profiles[key] = WG.getDefaultState().profiles[key];
    return WG.appState.profiles[key];
};

WG.upgradeStoredReadings = function (prof) {
    if (!prof) return;
    if (!prof.chapterReadings) prof.chapterReadings = WG.cloneDefaultReadings();
    WG.migrateLegacyReadings(prof);
    WG.sanitizeProfile(prof);
};

WG.loadState = function () {
    const fallback = WG.getDefaultState();
    try {
        const raw = window.localStorage ? window.localStorage.getItem(WG.STORAGE_KEY) : null;
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.profiles && (parsed.profiles.son || parsed.profiles.parent)) {
                WG.appState = {
                    ...fallback,
                    ...parsed,
                    driveCsvUrl: parsed.driveCsvUrl || window.__BAKED_DRIVE_URL__ || '',
                    profiles: {
                        son: {
                            ...fallback.profiles.son,
                            ...(parsed.profiles.son || {}),
                            chapterReadings: { ...WG.cloneDefaultReadings(), ...((parsed.profiles.son && parsed.profiles.son.chapterReadings) || {}) },
                            words: Array.isArray(parsed.profiles.son && parsed.profiles.son.words)
                                ? parsed.profiles.son.words : []
                        },
                        parent: {
                            ...fallback.profiles.parent,
                            ...(parsed.profiles.parent || {}),
                            chapterReadings: { ...WG.cloneDefaultReadings(), ...((parsed.profiles.parent && parsed.profiles.parent.chapterReadings) || {}) },
                            words: Array.isArray(parsed.profiles.parent && parsed.profiles.parent.words)
                                ? parsed.profiles.parent.words : []
                        }
                    }
                };
                WG.upgradeStoredReadings(WG.appState.profiles.son);
                WG.upgradeStoredReadings(WG.appState.profiles.parent);
                WG.syncCurriculumAcrossProfiles(WG.appState.activeProfile || 'son');
                return;
            }
        }
    } catch (e) {}
    WG.appState = fallback;
};

WG.saveState = function () {
    try {
        if (window.localStorage) {
            window.localStorage.setItem(WG.STORAGE_KEY, JSON.stringify(WG.appState));
        }
    } catch (e) {}
};

WG.appState = WG.getDefaultState();
WG.currentTab = 'garden';
WG.session = null;
WG.parentModeUnlocked = false;
WG.poemAutosaveTimer = null;