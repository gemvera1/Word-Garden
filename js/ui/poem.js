window.WG = window.WG || {};

WG.renderPoemView = function () {
    const prof = WG.getActiveProfile();
    const chId = String(prof.readingChapterId || '1');
    const lesson = (WG.LESSONS || []).find(l => String(l.id) === chId) || WG.LESSONS[1];

    // Always use FRESH defaults if the saved chapter is empty
    let readings = (prof.chapterReadings && prof.chapterReadings[chId]) || [];
    const fallback = (WG.DEFAULT_CHAPTER_READINGS && WG.DEFAULT_CHAPTER_READINGS[chId]) || [];
    if (!Array.isArray(readings) || readings.length === 0) {
        readings = fallback.map(v => ({ ...v }));
        if (prof.chapterReadings) prof.chapterReadings[chId] = readings.map(v => ({ ...v }));
        WG.saveState();
    }

    const heading = document.getElementById('poem-chapter-heading');
    if (heading) {
        heading.innerHTML = `<span class="urdu-text text-3xl text-garden-700">${lesson.urduTitle}</span>`;
    }
    const badge = document.getElementById('poem-chapter-badge');
    if (badge) {
        badge.innerHTML = `<span>${lesson.icon}</span> <span class="urdu-text">${lesson.urduTitle}</span>`;
    }

    const container = document.getElementById('poem-verses-container');
    if (container) {
        if (!readings.length) {
            container.innerHTML = `<div class="p-8 rounded-2xl bg-cream-50 border-2 border-cream-200 text-center text-sm font-bold text-slate-500">📜 No lines for this chapter yet.</div>`;
        } else {
            container.innerHTML = readings.map((line, i) => buildVerseHtml(line, i, prof)).join('');
        }
    }

    const translitBtn = document.getElementById('toggle-poem-translit');
    if (translitBtn) translitBtn.textContent = 'Roman: ' + (prof.showPoemTranslit ? 'ON' : 'OFF');
    const meaningBtn = document.getElementById('toggle-poem-meaning');
    if (meaningBtn) meaningBtn.textContent = 'Meaning: ' + (prof.showPoemMeaning ? 'ON' : 'OFF');

    const textarea = document.getElementById('custom-poem-input');
    if (textarea && WG.parentModeUnlocked) {
        textarea.value = readings.map(l => l.urdu || '').join('\n');
    }
    const editorBox = document.getElementById('parent-poem-editor-box');
    if (editorBox) editorBox.classList.toggle('hidden', !WG.parentModeUnlocked);

    const label = document.getElementById('custom-poem-label');
    if (label) label.textContent = `Paste or Edit Lines for "${lesson.urduTitle}" (one line per verse)`;

    WG.updatePlaybackStatus('Ready');
};

function buildVerseHtml(line, i, prof) {
    const translitBlock = prof.showPoemTranslit && line.translit
        ? `<div class="text-xs italic text-slate-500 mt-1">${line.translit}</div>` : '';
    const meaningBlock = prof.showPoemMeaning && line.meaning
        ? `<div class="text-xs font-semibold text-garden-700 mt-1.5 bg-garden-50 border border-garden-200 rounded-lg px-2.5 py-1.5 inline-block">📘 ${line.meaning}</div>` : '';

    const wordsHtml = String(line.urdu || '').split(/\s+/).filter(Boolean).map(w => {
        const esc = escapeForPoemAttr(w);
        return `<span class="urdu-word hover:bg-garden-100 hover:text-garden-700 cursor-pointer px-1 rounded transition-colors"
                     onclick="event.stopPropagation(); WG.speakPoemWord('${esc}')"
                     title="Click to hear this word">${w}</span>`;
    }).join(' ');

    return `
    <div data-verse-index="${i}" class="poem-verse rounded-2xl p-4 bg-cream-50/60 border-2 border-cream-200 transition-all">
        <div class="flex items-start gap-3">
            <span class="shrink-0 w-6 h-6 rounded-full bg-garden-100 text-garden-700 text-[11px] font-display font-extrabold flex items-center justify-center mt-1">${i + 1}</span>
            <div class="flex-1 min-w-0">
                <div class="urdu-text text-xl sm:text-2xl text-slate-800 leading-relaxed">${wordsHtml}</div>
                ${translitBlock}
                ${meaningBlock}
            </div>
            <div class="shrink-0 flex flex-col gap-1">
                <button type="button" onclick="event.stopPropagation(); window.speakPoemLine(${i})"
                        class="p-2 rounded-lg bg-white hover:bg-garden-50 border border-cream-200 text-slate-600 text-sm"
                        title="Play this line">▶</button>
                <button type="button" onclick="event.stopPropagation(); window.pausePoemReading()"
                        class="p-2 rounded-lg bg-white hover:bg-sunny-100 border border-cream-200 text-slate-600 text-sm"
                        title="Pause">⏸</button>
                <button type="button" onclick="event.stopPropagation(); window.stopPoemReading()"
                        class="p-2 rounded-lg bg-white hover:bg-rose-100 border border-cream-200 text-slate-600 text-sm"
                        title="Stop">⏹</button>
            </div>
        </div>
    </div>`;
}

function escapeForPoemAttr(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

window.selectReadingChapter = function (chId) {
    WG.stopPoemReading();
    const prof = WG.getActiveProfile();
    const id = String(chId);
    prof.readingChapterId = id;

    const fallback = (WG.DEFAULT_CHAPTER_READINGS && WG.DEFAULT_CHAPTER_READINGS[id]) || [];
    if (!prof.chapterReadings) prof.chapterReadings = {};
    if (fallback.length > 0) {
        prof.chapterReadings[id] = fallback.map(v => ({ ...v }));
    }
    prof.selectedLesson = id;
    WG.saveState();
    WG.renderLessonPills();
    WG.renderPoemView();

    const container = document.getElementById('poem-verses-container');
    if (container && container.scrollIntoView) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

window.togglePoemTranslit = function () {
    const prof = WG.getActiveProfile();
    prof.showPoemTranslit = !prof.showPoemTranslit;
    WG.saveState();
    WG.renderPoemView();
};

window.togglePoemMeaning = function () {
    const prof = WG.getActiveProfile();
    prof.showPoemMeaning = !prof.showPoemMeaning;
    WG.saveState();
    WG.renderPoemView();
};

WG.speakPoemWord = function (word) {
    if (!('speechSynthesis' in window)) return;
    if (WG.appState.muted) {
        WG.showToast('🔇 Sound is muted — click speaker icon to unmute', 'warn');
        return;
    }
    try {
        window.speechSynthesis.cancel();
        WG.playback = null;
        const utter = new SpeechSynthesisUtterance(word);
        const voices = WG.refreshVoices();
        const urduVoice = voices.find(v => /^ur([-_]|$)/i.test(v.lang)) || voices.find(v => /urdu/i.test(v.name));
        const hindiVoice = voices.find(v => /^hi([-_]|$)/i.test(v.lang)) || voices.find(v => /hindi/i.test(v.name));
        if (urduVoice) { utter.lang = urduVoice.lang || 'ur-PK'; utter.voice = urduVoice; utter.rate = 0.72; }
        else if (hindiVoice) { utter.lang = hindiVoice.lang || 'hi-IN'; utter.voice = hindiVoice; utter.rate = 0.75; }
        else { utter.lang = 'en-US'; utter.rate = 0.82; }
        window.speechSynthesis.speak(utter);
        WG.updatePlaybackStatus(`Word: ${word}`);
        setTimeout(() => { if (!WG.playback) WG.updatePlaybackStatus('Ready'); }, 2500);
    } catch (e) {}
};

window.speakPoemLine = function (index) {
    const prof = WG.getActiveProfile();
    const chId = String(prof.readingChapterId || '1');
    const line = prof.chapterReadings && prof.chapterReadings[chId] && prof.chapterReadings[chId][index];
    if (!line) return;
    WG.stopPlayback();
    WG.highlightVerse(index);
    WG.updatePlaybackStatus(`Playing line ${index + 1}`);
    WG.speakWordWithMeaning(line.urdu, line.translit, line.meaning);
    clearTimeout(WG._verseHighlightTimer);
    WG._verseHighlightTimer = setTimeout(() => {
        WG.clearVerseHighlight();
        WG.updatePlaybackStatus('Ready');
    }, 8000);
};

window.speakFullPoem = function () {
    if (!('speechSynthesis' in window)) {
        WG.showToast('Speech not supported in this browser', 'warn');
        return;
    }
    if (WG.appState.muted) {
        WG.showToast('🔇 Sound is muted — click speaker icon to unmute', 'warn');
        return;
    }
    const prof = WG.getActiveProfile();
    const chId = String(prof.readingChapterId || '1');
    const lines = (prof.chapterReadings && prof.chapterReadings[chId]) || [];
    if (!lines.length) {
        WG.showToast('This chapter has no lines to read.', 'warn');
        return;
    }
    WG.highlightVerse(0);
    WG.updatePlaybackStatus('Reading aloud…');
    WG.startQueuedPlayback(lines, {
        onLine: (i) => {
            WG.highlightVerse(i);
            WG.updatePlaybackStatus(`Reading line ${i + 1} of ${lines.length}`);
        },
        onEnd: () => {
            WG.clearVerseHighlight();
            WG.updatePlaybackStatus('Finished ✅');
            setTimeout(() => { if (!WG.playback) WG.updatePlaybackStatus('Ready'); }, 1500);
        }
    });
};

window.pausePoemReading = function () {
    if (!WG.playback) { WG.updatePlaybackStatus('Nothing to pause'); return; }
    WG.pausePlayback();
    WG.updatePlaybackStatus('Paused ⏸');
};

window.resumePoemReading = function () {
    if (!WG.playback) return;
    WG.resumePlayback();
    WG.updatePlaybackStatus('Resumed ▶');
};

window.stopPoemReading = function () {
    WG.stopPlayback();
    WG.clearVerseHighlight();
    WG.updatePlaybackStatus('Stopped ⏹');
};

WG.updatePlaybackStatus = function (text) {
    const el = document.getElementById('poem-playback-status');
    if (el) el.textContent = text;
};

WG.highlightVerse = function (index) {
    document.querySelectorAll('.poem-verse').forEach(el => {
        const i = Number(el.dataset.verseIndex);
        if (i === index) el.classList.add('ring-4', 'ring-garden-400', 'bg-garden-50');
        else el.classList.remove('ring-4', 'ring-garden-400', 'bg-garden-50');
    });
    const active = document.querySelector(`.poem-verse[data-verse-index="${index}"]`);
    if (active && active.scrollIntoView) active.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

WG.clearVerseHighlight = function () {
    document.querySelectorAll('.poem-verse').forEach(el => {
        el.classList.remove('ring-4', 'ring-garden-400', 'bg-garden-50');
    });
};

window.handlePoemInput = function () {
    const statusEl = document.getElementById('poem-save-status');
    if (statusEl) statusEl.textContent = '⏳ Draft…';
    clearTimeout(WG.poemAutosaveTimer);
    WG.poemAutosaveTimer = setTimeout(() => WG.flushPoemDraft(), 900);
};

WG.flushPoemDraft = function () {
    clearTimeout(WG.poemAutosaveTimer);
    const textarea = document.getElementById('custom-poem-input');
    const statusEl = document.getElementById('poem-save-status');
    if (!textarea) return;
    const raw = textarea.value;
    const prof = WG.getActiveProfile();
    const chId = String(prof.readingChapterId || '1');
    const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) { if (statusEl) statusEl.textContent = ''; return; }
    prof.chapterReadings[chId] = lines.map(urdu => {
        const match = WG.findBankMatch(urdu);
        return {
            urdu,
            translit: (match && match.translit) || WG.autoTransliterateUrdu(urdu),
            meaning: (match && match.meaning) || ''
        };
    });
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    if (statusEl) statusEl.textContent = '💾 Auto-saved';
    WG.renderPoemView();
};

window.saveCustomPoemFromInput = function () {
    WG.flushPoemDraft();
    WG.showToast('Chapter reading saved 💾', 'success');
};

window.resetDefaultPoem = function () {
    const prof = WG.getActiveProfile();
    const chId = String(prof.readingChapterId || '1');
    const original = (WG.DEFAULT_CHAPTER_READINGS && WG.DEFAULT_CHAPTER_READINGS[chId]) || [];
    prof.chapterReadings[chId] = original.map(v => ({ ...v }));
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    WG.renderPoemView();
    WG.showToast('Default lines restored 🔄', 'info');
};