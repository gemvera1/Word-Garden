window.WG = window.WG || {};

WG.getFilteredWords = function () {
    const prof = WG.getActiveProfile();
    const list = Array.isArray(prof.words) && prof.words.length > 0
        ? prof.words : WG.INITIAL_URDU_CURRICULUM;
    return list.filter(w => {
        const lessonMatch = prof.selectedLesson === 'all' || String(w.lessonId) === String(prof.selectedLesson);
        const freqMatch = !prof.freqMin2Only || Number(w.freq || 2) >= 2;
        return lessonMatch && freqMatch;
    }).sort((a, b) => (b.freq || 0) - (a.freq || 0));
};

WG.getActiveLessonObj = function () {
    const prof = WG.getActiveProfile();
    return WG.LESSONS.find(l => l.id === prof.selectedLesson) || WG.LESSONS[0];
};

WG.isDue = function (word) {
    return word.stage > 0 && Date.now() >= (word.nextReview || 0);
};

WG.formatNextReview = function (word) {
    if (word.stage === 0) return 'Ready to plant';
    const diff = (word.nextReview || 0) - Date.now();
    if (diff <= 0) return 'Thirsty now! 💧';
    const mins = Math.ceil(diff / 60000);
    if (mins < 60) return `Water in ${mins}m`;
    const hrs = Math.ceil(mins / 60);
    return `Water in ${hrs}h`;
};

WG.showToast = function (msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const colors = {
        info: 'bg-slate-800 text-white',
        success: 'bg-garden-600 text-white',
        warn: 'bg-amber-600 text-white'
    };
    toast.className = `${colors[type] || colors.info} px-4 py-2.5 rounded-2xl shadow-lg font-display font-bold text-sm animate-pop`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 260);
    }, 2400);
};

WG.playTone = function (kind) {
    if (WG.appState.muted) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        if (kind === 'good') {
            osc.frequency.setValueAtTime(523.25, ctx.currentTime);
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.09);
        } else {
            osc.frequency.setValueAtTime(240, ctx.currentTime);
            osc.frequency.setValueAtTime(190, ctx.currentTime + 0.12);
        }
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
};