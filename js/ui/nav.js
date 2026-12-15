window.WG = window.WG || {};

window.toggleParentMode = function () {
    if (!WG.parentModeUnlocked) {
        WG.parentModeUnlocked = true;
        WG.renderProfileSwitcherUI();
        WG.renderPoemView();
        WG.showToast('Parent Mode ON', 'info');
    } else {
        WG.flushPoemDraft();
        WG.parentModeUnlocked = false;
        if (WG.appState.activeProfile === 'parent') {
            WG.appState.activeProfile = 'son';
            WG.saveState();
        }
        if (WG.currentTab === 'parent') window.switchTab('garden');
        WG.renderProfileSwitcherUI();
        WG.renderPoemView();
        WG.updateHeaderStats();
        WG.renderLessonPills();
        WG.updateLessonContextLabels();
        WG.refreshCurrentView();
        WG.showToast('Kid View ON', 'info');
    }
};

window.switchProfile = function (profileKey) {
    const targetKey = profileKey === 'parent' ? 'parent' : 'son';
    if (WG.appState.activeProfile === targetKey) return;
    WG.flushPoemDraft();
    if (WG.session) window.exitSession();
    WG.appState.activeProfile = targetKey;
    WG.saveState();
    WG.renderProfileSwitcherUI();
    WG.updateHeaderStats();
    WG.renderFreqToggleUI();
    WG.renderLessonPills();
    WG.updateLessonContextLabels();
    WG.refreshCurrentView();
    const prof = WG.getActiveProfile();
    WG.showToast(`Switched to ${prof.emoji} ${prof.name}`, 'info');
};

WG.renderProfileSwitcherUI = function () {
    const unlocked = WG.parentModeUnlocked;
    const toggle = (id, show, flex) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.toggle('hidden', !show);
        if (flex) el.classList.toggle('flex', show);
    };
    toggle('profile-switcher-box', unlocked, true);
    toggle('freq-filter-box', unlocked, true);
    toggle('parent-mode-banner', unlocked, false);
    toggle('parent-poem-editor-box', unlocked, false);
    toggle('toggle-poem-translit', unlocked, false);
    const parentNavBtn = document.getElementById('nav-parent');
    if (parentNavBtn) {
        parentNavBtn.classList.toggle('hidden', !unlocked);
        parentNavBtn.classList.toggle('sm:flex', unlocked);
    }
    const modeBtn = document.getElementById('parent-mode-toggle-btn');
    if (modeBtn) {
        modeBtn.textContent = unlocked ? '🔓 Exit Parent Tools' : '🔒 Parent Tools';
        modeBtn.className = unlocked
            ? 'px-3 py-1 rounded-xl bg-skybrand-100 hover:bg-skybrand-200 text-skybrand-600 font-display font-bold border border-skybrand-500/40 transition-colors'
            : 'px-3 py-1 rounded-xl bg-cream-100 hover:bg-cream-200 text-slate-600 font-display font-bold border border-cream-200 transition-colors';
    }
    const sonBtn = document.getElementById('profile-btn-son');
    const parentBtn = document.getElementById('profile-btn-parent');
    const isParent = WG.appState.activeProfile === 'parent';
    if (sonBtn) sonBtn.className = !isParent
        ? 'px-2.5 py-1 rounded-lg text-xs font-display font-extrabold transition-all bg-garden-600 text-white shadow-sm'
        : 'px-2.5 py-1 rounded-lg text-xs font-display font-extrabold transition-all text-slate-600 hover:text-slate-800';
    if (parentBtn) parentBtn.className = isParent
        ? 'px-2.5 py-1 rounded-lg text-xs font-display font-extrabold transition-all bg-skybrand-600 text-white shadow-sm'
        : 'px-2.5 py-1 rounded-lg text-xs font-display font-extrabold transition-all text-slate-600 hover:text-slate-800';
};

WG.updateHeaderStats = function () {
    const prof = WG.getActiveProfile();
    const pointsEl = document.getElementById('header-points');
    const streakEl = document.getElementById('header-streak');
    const diffCountEl = document.getElementById('nav-difficult-count');
    if (pointsEl) pointsEl.textContent = prof.points || 0;
    if (streakEl) streakEl.textContent = prof.streak || 0;
    if (diffCountEl) {
        const difficult = (prof.words || []).filter(w => (w.missedCount || 0) >= 2 || w.difficult === true);
        diffCountEl.textContent = difficult.length;
    }
};

window.toggleMute = function () {
    WG.appState.muted = !WG.appState.muted;
    WG.saveState();
    const icon = document.getElementById('mute-icon');
    if (icon) icon.textContent = WG.appState.muted ? '🔇' : '🔊';
};

window.switchTab = function (tab) {
    WG.currentTab = tab;
    ['garden', 'difficult', 'learn', 'parent', 'poem'].forEach(t => {
        const el = document.getElementById('view-' + t);
        if (el) el.classList.toggle('hidden', t !== tab);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('bg-white', 'text-garden-700', 'shadow-sm');
        btn.classList.add('text-slate-600');
    });
    const active = document.getElementById('nav-' + tab);
    if (active) {
        active.classList.remove('text-slate-600');
        active.classList.add('bg-white', 'text-garden-700', 'shadow-sm');
    }
    if (tab === 'learn' && !WG.session) {
        const lobby = document.getElementById('session-lobby');
        const arena = document.getElementById('session-arena');
        const complete = document.getElementById('session-complete');
        if (lobby) lobby.classList.remove('hidden');
        if (arena) arena.classList.add('hidden');
        if (complete) complete.classList.add('hidden');
    }
    WG.refreshCurrentView();
};

/* Top lesson pills: when clicked, also switch the poem chapter if on Reading tab */
WG.renderLessonPills = function () {
    const bar = document.getElementById('lesson-pills-bar');
    if (!bar) return;
    const prof = WG.getActiveProfile();
    bar.innerHTML = '';
    WG.LESSONS.forEach(lesson => {
        const btn = document.createElement('button');
        const active = prof.selectedLesson === lesson.id || (WG.currentTab === 'poem' && String(prof.readingChapterId) === String(lesson.id));
        btn.className = active
            ? 'px-3 py-1.5 rounded-xl text-xs font-display font-extrabold whitespace-nowrap bg-garden-600 text-white shadow-sm transition-all'
            : 'px-3 py-1.5 rounded-xl text-xs font-display font-extrabold whitespace-nowrap bg-white text-slate-600 border border-cream-200 hover:bg-cream-100 transition-all';
        btn.innerHTML = `<span class="mr-1">${lesson.icon}</span><span class="urdu-text">${lesson.urduTitle}</span>`;
        btn.onclick = () => {
            prof.selectedLesson = lesson.id;
            // Sync to reading chapter if on Reading/Poem tab
            if (WG.currentTab === 'poem' && lesson.id !== 'all') {
                prof.readingChapterId = String(lesson.id);
                const fallback = (WG.DEFAULT_CHAPTER_READINGS && WG.DEFAULT_CHAPTER_READINGS[String(lesson.id)]) || [];
                if (!prof.chapterReadings) prof.chapterReadings = {};
                if (fallback.length > 0) prof.chapterReadings[String(lesson.id)] = fallback.map(v => ({ ...v }));
            }
            WG.saveState();
            WG.renderLessonPills();
            WG.updateLessonContextLabels();
            WG.refreshCurrentView();
        };
        bar.appendChild(btn);
    });
};

WG.updateLessonContextLabels = function () {
    const lesson = WG.getActiveLessonObj();
    const badge = document.getElementById('garden-lesson-badge');
    if (badge) badge.innerHTML = `<span>${lesson.icon}</span> <span class="urdu-text">${lesson.urduTitle}</span>`;
    const subtitle = document.getElementById('garden-subtitle');
    if (subtitle) subtitle.textContent = lesson.id === 'all'
        ? 'Plant new high-frequency seeds and water thirsty sprouts so they grow into blooming flowers.'
        : `Practicing ${lesson.urduTitle}. Plant new seeds or water thirsty sprouts!`;
    const lobbyDesc = document.getElementById('lobby-lesson-desc');
    if (lobbyDesc) lobbyDesc.textContent = lesson.id === 'all'
        ? 'Pick how you want to practice your Urdu words today.'
        : `Practicing ${lesson.urduTitle}. Pick a session type below.`;
};

WG.renderFreqToggleUI = function () {
    const prof = WG.getActiveProfile();
    const dot = document.getElementById('freq-toggle-dot');
    const label = document.getElementById('freq-toggle-label');
    const btn = document.getElementById('freq-toggle-btn');
    if (!btn) return;
    if (prof.freqMin2Only) {
        btn.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-display font-extrabold border transition-all bg-garden-50 text-garden-700 border-garden-300 hover:bg-garden-100';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-garden-500';
        if (label) label.textContent = 'Freq ≥ 2 Only';
    } else {
        btn.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-display font-extrabold border transition-all bg-cream-100 text-slate-600 border-cream-200 hover:bg-cream-200';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-slate-400';
        if (label) label.textContent = 'All Words';
    }
};

window.toggleFreqFilter = function () {
    const prof = WG.getActiveProfile();
    prof.freqMin2Only = !prof.freqMin2Only;
    WG.saveState();
    WG.renderFreqToggleUI();
    WG.refreshCurrentView();
};

WG.refreshCurrentView = function () {
    WG.updateHeaderStats();
    switch (WG.currentTab) {
        case 'garden': WG.renderGardenView(); break;
        case 'difficult': WG.renderDifficultView(); break;
        case 'learn': break;
        case 'parent': window.renderWordLibrary(); break;
        case 'poem': WG.renderPoemView(); break;
    }
};