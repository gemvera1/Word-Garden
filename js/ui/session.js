window.WG = window.WG || {};
WG.session = null;

function buildQueue(mode) {
    const words = WG.getFilteredWords();
    let pool = [];
    if (mode === 'plant') {
        pool = words.filter(w => (w.stage || 0) === 0);
        if (pool.length === 0) pool = words.slice(0, 6);
    } else if (mode === 'water') {
        pool = words.filter(w => WG.isDue(w));
        if (pool.length === 0) pool = words.filter(w => (w.stage || 0) > 0);
        if (pool.length === 0) pool = words.slice(0, 6);
    } else {
        const fresh = words.filter(w => (w.stage || 0) === 0).slice(0, 3);
        const review = words.filter(w => (w.stage || 0) > 0)
            .sort((a, b) => (a.nextReview || 0) - (b.nextReview || 0)).slice(0, 3);
        pool = [...fresh, ...review];
        if (pool.length === 0) pool = words.slice(0, 6);
    }
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.map(w => ({ word: w, type: 'choice' }));
}

window.startSession = function (mode) {
    const queue = buildQueue(mode);
    if (!queue.length) {
        WG.showToast('No words available to practice yet — add some first!', 'warn');
        return;
    }
    WG.session = {
        mode, queue, index: 0, correct: 0,
        total: queue.length, pointsEarned: 0,
        answered: false, startedAt: Date.now()
    };
    window.switchTab('learn');
    document.getElementById('session-lobby').classList.add('hidden');
    document.getElementById('session-complete').classList.add('hidden');
    document.getElementById('session-arena').classList.remove('hidden');
    renderCurrentQuestion();
};

window.startDifficultSession = function () {
    const prof = WG.getActiveProfile();
    const difficult = (prof.words || []).filter(w => (w.missedCount || 0) >= 2 || w.difficult === true);
    if (!difficult.length) {
        WG.showToast('No difficult words yet — great job!', 'info');
        return;
    }
    WG.session = {
        mode: 'difficult',
        queue: difficult.map(w => ({ word: w, type: 'choice' })),
        index: 0, correct: 0, total: difficult.length,
        pointsEarned: 0, answered: false, startedAt: Date.now()
    };
    window.switchTab('learn');
    document.getElementById('session-lobby').classList.add('hidden');
    document.getElementById('session-complete').classList.add('hidden');
    document.getElementById('session-arena').classList.remove('hidden');
    renderCurrentQuestion();
};

window.exitSession = function () {
    WG.stopPlayback();
    WG.session = null;
    document.getElementById('session-arena').classList.add('hidden');
    document.getElementById('session-complete').classList.add('hidden');
    document.getElementById('session-lobby').classList.remove('hidden');
};

function renderCurrentQuestion() {
    const s = WG.session;
    if (!s) return;
    const item = s.queue[s.index];
    const word = item.word;
    const card = document.getElementById('practice-card');
    if (!card) return;

    const pct = Math.round((s.index / s.total) * 100);
    const bar = document.getElementById('session-progress-bar');
    if (bar) bar.style.width = Math.max(10, pct) + '%';
    const counter = document.getElementById('session-counter');
    if (counter) counter.textContent = `${s.index + 1} / ${s.total}`;

    s.answered = false;
    s.meaningRevealed = false;

    const correctMeaning = String(word.meaning || '').trim().toLowerCase();
    const prof = WG.getActiveProfile();
    const allWords = Array.isArray(prof.words) && prof.words.length ? prof.words : WG.INITIAL_URDU_CURRICULUM;

    const pool = allWords.filter(w =>
        w.id !== word.id &&
        String(w.meaning || '').trim().toLowerCase() !== correctMeaning
    );

    const seen = new Set([correctMeaning]);
    const distractors = [];
    for (const w of shuffle(pool)) {
        const m = String(w.meaning || '').trim();
        const k = m.toLowerCase();
        if (!k || seen.has(k)) continue;
        if (/^was\b|^were\b|^did\b|^doing\b/i.test(m) && /^was\b|^were\b|^did\b|^doing\b/i.test(correctMeaning)) continue;
        seen.add(k);
        distractors.push(m);
        if (distractors.length === 3) break;
    }
    const choices = shuffle([word.meaning, ...distractors]);

    const missedBadge = (word.missedCount || 0) >= 2
        ? `<span class="inline-block mb-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[11px] font-extrabold">💫 Difficult · missed ${word.missedCount}x</span>`
        : '';

    card.innerHTML = `
        <div class="space-y-5">
            <div class="text-center space-y-3">
                ${missedBadge}
                <div class="text-6xl">${word.pic || '📖'}</div>
                <div class="urdu-text text-4xl sm:text-5xl text-slate-800 leading-loose cursor-pointer hover:text-garden-700"
                     onclick="hearPracticeWord()"
                     title="Click to hear the word">${word.target}</div>
                <div class="text-xs font-semibold text-slate-400">👆 Click the word to hear how it sounds</div>
                <div class="flex flex-wrap justify-center gap-2">
                    <button onclick="hearPracticeWord()"
                            class="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-slate-700 font-display font-bold text-sm">
                        🔊 Hear the word
                    </button>
                    <button onclick="revealPracticeMeaning()"
                            class="px-4 py-2 rounded-xl bg-sunny-100 hover:bg-sunny-200 text-amber-900 font-display font-bold text-sm border border-sunny-400">
                        💡 Show meaning
                    </button>
                </div>
                <div id="practice-meaning-reveal" class="hidden rounded-xl bg-garden-50 border-2 border-garden-200 px-4 py-2 text-sm font-display font-bold text-garden-700">
                    ${word.meaning}
                </div>
            </div>
            <div class="text-center font-display font-bold text-sm text-slate-500">What does this word mean?</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5" id="choice-grid">
                ${choices.map(choice => `
                    <button data-choice="${escapeForAttr(choice)}"
                            class="choice-btn btn-3d px-4 py-3.5 rounded-2xl border-2 border-cream-200 bg-white hover:bg-cream-50 text-left font-display font-bold text-slate-700 text-sm transition-all">
                        ${choice}
                    </button>
                `).join('')}
            </div>
            <div id="feedback-area" class="hidden"></div>
        </div>
    `;

    card.querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', () => handleChoice(btn.dataset.choice));
    });

    setTimeout(() => {
        if (WG.session && WG.session.index === s.index && !s.answered) {
            hearPracticeWord();
        }
    }, 350);
}

function fireConfetti() {
    if (!window.confetti) return;
    try {
        window.confetti({
            particleCount: 35,
            spread: 55,
            startVelocity: 25,
            gravity: 1.1,
            ticks: 80,
            origin: { y: 0.6 },
            disableForReducedMotion: true
        });
    } catch (e) {}
}

window.hearPracticeWord = function () {
    const s = WG.session;
    if (!s) return;
    const word = s.queue[s.index].word;
    if (!word) return;
    if (!('speechSynthesis' in window)) return;
    if (WG.appState.muted) {
        WG.showToast('🔇 Sound is muted', 'warn');
        return;
    }
    try {
        window.speechSynthesis.cancel();
        WG.playback = null;
        const override = WG.PRONUNCIATION_OVERRIDES && WG.PRONUNCIATION_OVERRIDES[String(word.target || '').trim()];
        const strategy = WG.selectSpeechStrategy(word.target, override || word.translit);
        const utter = new SpeechSynthesisUtterance(strategy.text);
        if (strategy.lang) utter.lang = strategy.lang;
        if (strategy.voice) utter.voice = strategy.voice;
        utter.rate = strategy.rate;
        utter.pitch = strategy.pitch;
        window.speechSynthesis.speak(utter);
    } catch (e) {}
};

window.revealPracticeMeaning = function () {
    const s = WG.session;
    if (!s) return;
    if (s.meaningRevealed) return;
    s.meaningRevealed = true;
    const el = document.getElementById('practice-meaning-reveal');
    if (el) el.classList.remove('hidden');
    const word = s.queue[s.index].word;
    if (word && word.mem) {
        el.innerHTML = `${word.meaning}<div class="text-[11px] font-normal text-slate-500 mt-1">💡 ${word.mem}</div>`;
    }
};

function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
}

function handleChoice(choiceText) {
    const s = WG.session;
    if (!s || s.answered) return;
    s.answered = true;

    const item = s.queue[s.index];
    const word = item.word;
    const isCorrect = choiceText === word.meaning;
    const prof = WG.getActiveProfile();

    const card = document.getElementById('practice-card');
    const feedback = document.getElementById('feedback-area');

    card.querySelectorAll('.choice-btn').forEach(btn => {
        btn.disabled = true;
        const val = btn.dataset.choice;
        if (val === word.meaning) {
            btn.className = 'choice-btn px-4 py-3.5 rounded-2xl border-2 border-garden-500 bg-garden-100 text-left font-display font-extrabold text-garden-700 text-sm';
        } else if (val === choiceText && !isCorrect) {
            btn.className = 'choice-btn px-4 py-3.5 rounded-2xl border-2 border-rose-400 bg-rose-50 text-left font-display font-extrabold text-rose-600 text-sm animate-shake';
        } else {
            btn.className = 'choice-btn px-4 py-3.5 rounded-2xl border-2 border-cream-200 bg-white text-left font-display font-bold text-slate-400 text-sm opacity-60';
        }
    });

    if (isCorrect) {
        s.correct++;
        const gain = Math.max(5, Math.round(10 + (word.freq || 1)));
        s.pointsEarned += gain;
        prof.points = (prof.points || 0) + gain;
        prof.streak = (prof.streak || 0) + 1;

        const newStage = Math.min(3, (word.stage || 0) + 1);
        word.stage = newStage;
        word.streak = (word.streak || 0) + 1;
        word.nextReview = Date.now() + (WG.STAGE_META[newStage].intervalMs || 0);
        word.missedCount = 0; // mastered again — remove from Difficult
        word.difficult = false;

        WG.playTone('good');
        fireConfetti();
        feedback.className = 'rounded-2xl p-4 bg-garden-50 border-2 border-garden-300 text-center animate-pop';
        feedback.innerHTML = `
            <div class="text-3xl mb-1">🎉</div>
            <div class="font-display font-extrabold text-garden-700">Shabash! Correct!</div>
            <div class="text-xs text-slate-600 mt-1">${word.target} = ${word.meaning}${word.mem ? ' • ' + word.mem : ''}</div>
            <button onclick="nextQuestion()" class="btn-3d mt-3 bg-garden-500 hover:bg-garden-600 text-white font-display font-extrabold px-5 py-2.5 rounded-2xl shadow-3d-green text-sm">Continue →</button>
        `;
    } else {
        prof.streak = 0;
        word.missedCount = (word.missedCount || 0) + 1;
        word.wrongHistory = Array.isArray(word.wrongHistory) ? word.wrongHistory : [];
        word.wrongHistory.push({ at: Date.now(), chose: choiceText, correct: word.meaning });
        word.streak = 0;
        if ((word.stage || 0) > 0) word.stage = Math.max(0, word.stage - 1);
        word.nextReview = Date.now() + 10 * 60 * 1000;
        if (word.missedCount >= 2) word.difficult = true;

        // Re-queue this word at the end of the current session if not already queued
        const alreadyQueued = s.queue.slice(s.index + 1).some(q => q.word.id === word.id);
        if (!alreadyQueued && s.mode !== 'difficult') {
            s.queue.push({ word, type: 'choice' });
            s.total = s.queue.length;
        }

        WG.playTone('bad');
        const difficultNote = word.missedCount >= 2
            ? `<div class="text-[11px] font-bold text-rose-500 mt-1">Added to 💫 Difficult Words (missed ${word.missedCount} times)</div>`
            : '';
        feedback.className = 'rounded-2xl p-4 bg-rose-50 border-2 border-rose-300 text-center animate-pop';
        feedback.innerHTML = `
            <div class="text-3xl mb-1">💪</div>
            <div class="font-display font-extrabold text-rose-600">Not quite — keep trying!</div>
            <div class="text-xs text-slate-600 mt-1">The correct meaning is <strong>${word.meaning}</strong></div>
            ${difficultNote}
            <button onclick="nextQuestion()" class="btn-3d mt-3 bg-rose-500 hover:bg-rose-600 text-white font-display font-extrabold px-5 py-2.5 rounded-2xl shadow-sm text-sm">Got it →</button>
        `;
    }
    feedback.classList.remove('hidden');
    WG.saveState();
    WG.updateHeaderStats();
}

window.nextQuestion = function () {
    const s = WG.session;
    if (!s) return;
    s.index++;
    if (s.index >= s.total) finishSession();
    else renderCurrentQuestion();
};

function finishSession() {
    const s = WG.session;
    const prof = WG.getActiveProfile();
    const accuracy = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;

    document.getElementById('session-arena').classList.add('hidden');
    document.getElementById('session-complete').classList.remove('hidden');

    const ptsEl = document.getElementById('complete-points');
    const accEl = document.getElementById('complete-accuracy');
    if (ptsEl) ptsEl.textContent = '+' + s.pointsEarned;
    if (accEl) accEl.textContent = accuracy + '%';

    WG.saveState();
    WG.updateHeaderStats();

    if (accuracy >= 80) fireConfetti();
    WG.session = null;
}

function escapeForAttr(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}