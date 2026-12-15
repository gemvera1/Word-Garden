window.WG = window.WG || {};

// Words removed because they are misleading grammar forms, not standalone vocab
WG.REMOVED_GRAMMAR_WORDS = [
    'رہا', 'رہے', 'رہی', 'تھا', 'تھے', 'تھی / تھیں',
    'نے', 'کرتے', 'دیتے', 'فرماتے', 'ملتے', 'کہتے', 'جاتے'
];

WG.isRemovedWord = function (w) {
    const t = String(w.target || '').trim();
    return WG.REMOVED_GRAMMAR_WORDS.includes(t);
};

// Remove stale/removed words from profile and ensure every chapter exists
WG.sanitizeProfile = function (prof) {
    if (!prof) return;
    if (!Array.isArray(prof.words) || prof.words.length === 0) {
        prof.words = WG.INITIAL_URDU_CURRICULUM.map(w => ({ ...w }));
    } else {
        // 1. Remove misleading grammar words
        prof.words = prof.words.filter(w => !WG.isRemovedWord(w));

        // 2. Repair meanings / duplicate labels using latest curriculum where IDs match
        const latestById = new Map(WG.INITIAL_URDU_CURRICULUM.map(w => [w.id, w]));
        prof.words = prof.words.map(w => {
            const fresh = latestById.get(w.id);
            if (fresh) {
                // Keep the child's stage/streak, but refresh the text fields so meaning fixes take effect
                return {
                    ...w,
                    target: fresh.target,
                    translit: fresh.translit,
                    meaning: fresh.meaning,
                    pic: w.pic || fresh.pic,
                    mem: fresh.mem,
                    freq: fresh.freq,
                    lessonId: fresh.lessonId
                };
            }
            return w;
        });
    }

    // 3. Ensure chapterReadings exist for all chapters
    if (!prof.chapterReadings) prof.chapterReadings = WG.cloneDefaultReadings();
    ['1', '2', '3', '4'].forEach(chId => {
        if (!Array.isArray(prof.chapterReadings[chId]) || prof.chapterReadings[chId].length === 0) {
            prof.chapterReadings[chId] = (WG.DEFAULT_CHAPTER_READINGS[chId] || []).map(v => ({ ...v }));
        }
    });

    // 4. Ensure readingChapterId is valid
    if (!prof.readingChapterId || !['1', '2', '3', '4'].includes(String(prof.readingChapterId))) {
        prof.readingChapterId = '1';
    }
};

WG.getDefaultState = function () {
    const baked = window.__BAKED_CURRICULUM__;
    const baseWords = (baked && Array.isArray(baked.words) && baked.words.length > 0)
        ? baked.words.filter(w => !WG.isRemovedWord(w)).map(w => ({ ...w, stage: 0, streak: 0, nextReview: Date.now() }))
        : WG.INITIAL_URDU_CURRICULUM.filter(w => !WG.isRemovedWord(w)).map(w => ({ ...w }));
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
            (dst.words || []).map(w => [w.id, {
                stage: w.stage || 0,
                streak: w.streak || 0,
                nextReview: w.nextReview || Date.now(),
                missedCount: w.missedCount || 0,
                wrongHistory: w.wrongHistory || []
            }])
        );
        dst.words = src.words.map(w => {
            const saved = dstProgressMap.get(w.id);
            return {
                ...w,
                stage: saved ? saved.stage : 0,
                streak: saved ? saved.streak : 0,
                nextReview: saved ? saved.nextReview : Date.now(),
                missedCount: saved ? saved.missedCount : (w.missedCount || 0),
                wrongHistory: saved ? saved.wrongHistory : (w.wrongHistory || [])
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
                            words: Array.isArray(parsed.profiles.son && parsed.profiles.son.words) && parsed.profiles.son.words.length > 0
                                ? parsed.profiles.son.words
                                : fallback.profiles.son.words.map(w => ({ ...w }))
                        },
                        parent: {
                            ...fallback.profiles.parent,
                            ...(parsed.profiles.parent || {}),
                            chapterReadings: { ...WG.cloneDefaultReadings(), ...((parsed.profiles.parent && parsed.profiles.parent.chapterReadings) || {}) },
                            words: Array.isArray(parsed.profiles.parent && parsed.profiles.parent.words) && parsed.profiles.parent.words.length > 0
                                ? parsed.profiles.parent.words
                                : fallback.profiles.parent.words.map(w => ({ ...w }))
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