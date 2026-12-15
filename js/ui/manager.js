window.WG = window.WG || {};

/* -------------------- Save / Edit / Delete -------------------- */
window.handleSaveWord = function (event) {
    event.preventDefault();
    const prof = WG.getActiveProfile();
    const editId = document.getElementById('edit-word-id').value || '';
    const lessonId = document.getElementById('input-lesson').value || '4';
    const target = (document.getElementById('input-target').value || '').trim();
    const pic = (document.getElementById('input-pic').value || '📖').trim();
    const translit = (document.getElementById('input-translit').value || '').trim();
    const freq = parseInt(document.getElementById('input-freq').value || '2', 10);
    const meaning = (document.getElementById('input-meaning').value || '').trim();
    const mem = (document.getElementById('input-mem').value || '').trim();

    if (!target || !meaning) {
        WG.showToast('Please fill in the Urdu word and its meaning', 'warn');
        return;
    }

    if (editId) {
        const existing = prof.words.find(w => w.id === editId);
        if (existing) {
            Object.assign(existing, { lessonId, target, pic, translit, freq, meaning, mem });
            WG.showToast('Word updated ✏️', 'success');
        }
    } else {
        prof.words.push({
            id: `custom-${Date.now()}`, lessonId,
            target, pic, translit, freq, meaning, mem,
            lang: 'ur-PK', stage: 0, streak: 0,
            nextReview: Date.now(), createdAt: Date.now(),
            missedCount: 0, wrongHistory: []
        });
        WG.showToast('New seed planted in your garden 🌱', 'success');
    }

    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.resetWordForm();
    window.renderWordLibrary();
    WG.renderLessonPills();
    WG.refreshCurrentView();
};

window.resetWordForm = function () {
    document.getElementById('word-form').reset();
    document.getElementById('edit-word-id').value = '';
    document.getElementById('form-title').innerHTML = '<span>🌱</span> Add New Urdu Word';
    document.getElementById('save-word-btn').innerHTML = '<span>➕</span> Add Seed to Garden';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
};

window.editWord = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    document.getElementById('edit-word-id').value = w.id;
    document.getElementById('input-lesson').value = w.lessonId || '4';
    document.getElementById('input-target').value = w.target;
    document.getElementById('input-pic').value = w.pic || '📖';
    document.getElementById('input-translit').value = w.translit || '';
    document.getElementById('input-freq').value = w.freq || 2;
    document.getElementById('input-meaning').value = w.meaning;
    document.getElementById('input-mem').value = w.mem || '';
    document.getElementById('form-title').innerHTML = '<span>✏️</span> Edit Urdu Word';
    document.getElementById('save-word-btn').innerHTML = '<span>💾</span> Save Changes';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteWord = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    if (!confirm(`Delete "${w.target}" (${w.meaning})?`)) return;
    prof.words = prof.words.filter(x => x.id !== id);
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.refreshCurrentView();
    WG.showToast('Word removed 🗑', 'info');
};

/* Quick picture change without opening full edit form */
window.quickChangePic = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    const newPic = prompt(`Change picture emoji for "${w.target}"?`, w.pic || '📖');
    if (newPic === null) return;
    const trimmed = newPic.trim();
    if (!trimmed) return;
    w.pic = trimmed;
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.refreshCurrentView();
    WG.showToast('Picture updated 🖼️', 'success');
};

/* Clear difficult flag for a word */
window.clearDifficultWord = function (id) {
    const prof = WG.getActiveProfile();
    const w = prof.words.find(x => x.id === id);
    if (!w) return;
    w.missedCount = 0;
    w.difficult = false;
    w.wrongHistory = [];
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.refreshCurrentView();
    WG.showToast('Removed from Difficult list ✅', 'info');
};

/* -------------------- Word Library List -------------------- */
window.renderWordLibrary = function () {
    const listEl = document.getElementById('word-library-list');
    const countEl = document.getElementById('library-count');
    if (!listEl) return;
    const prof = WG.getActiveProfile();
    const query = (document.getElementById('library-search').value || '').toLowerCase().trim();
    let words = (prof.words || []).slice().sort((a, b) => (b.freq || 0) - (a.freq || 0));
    if (query) {
        words = words.filter(w =>
            (w.target || '').toLowerCase().includes(query) ||
            (w.translit || '').toLowerCase().includes(query) ||
            (w.meaning || '').toLowerCase().includes(query)
        );
    }
    countEl.textContent = words.length;
    if (words.length === 0) {
        listEl.innerHTML = `<div class="p-6 rounded-2xl bg-cream-50 border border-cream-200 text-center text-sm font-bold text-slate-500">No words match your search.</div>`;
        return;
    }
    const lessonName = (id) => (WG.LESSONS.find(l => l.id === String(id)) || {}).englishTitle || 'Custom';
    listEl.innerHTML = words.map(w => {
        const stage = Math.min(3, w.stage || 0);
        const meta = WG.STAGE_META[stage];
        const missed = w.missedCount || 0;
        return `
        <div class="p-3 rounded-2xl border-2 ${missed >= 2 ? 'border-rose-300 bg-rose-50/40' : 'border-cream-200 bg-cream-50/60'} flex items-center gap-3">
            <button onclick="quickChangePic('${w.id}')" title="Click to change picture"
                    class="text-2xl shrink-0 p-1 rounded-lg hover:bg-cream-200">${w.pic || '📖'}</button>
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="urdu-text text-xl text-slate-800 leading-tight cursor-pointer hover:text-garden-700"
                          onclick="WG.speakWordWithMeaning('${escapeForAttr(w.target)}', '${escapeForAttr(w.translit || '')}', '${escapeForAttr(w.meaning)}')"
                          title="Click to hear word + meaning">${w.target}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full border font-display font-extrabold ${meta.badgeClass}">${meta.emoji} ${meta.name}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-cream-100 text-slate-500 font-bold">Freq ${w.freq || 1}</span>
                    ${missed >= 2 ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-bold">${missed}x missed</span>` : ''}
                </div>
                <div class="text-xs text-slate-600 mt-0.5"><span class="font-semibold">${w.meaning}</span>${w.translit ? ` • <span class="italic text-slate-400">${w.translit}</span>` : ''}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">${lessonName(w.lessonId)}</div>
            </div>
            <div class="flex flex-col gap-1 shrink-0">
                <button onclick="editWord('${w.id}')" class="px-2.5 py-1 rounded-lg bg-skybrand-100 hover:bg-skybrand-200 text-skybrand-600 text-[11px] font-extrabold">✏️ Edit</button>
                ${missed >= 2
                    ? `<button onclick="clearDifficultWord('${w.id}')" class="px-2.5 py-1 rounded-lg bg-garden-100 hover:bg-garden-200 text-garden-700 text-[11px] font-extrabold">✅ Clear</button>`
                    : `<button onclick="quickChangePic('${w.id}')" class="px-2.5 py-1 rounded-lg bg-sunny-100 hover:bg-sunny-200 text-amber-800 text-[11px] font-extrabold">🖼️ Pic</button>`}
                <button onclick="deleteWord('${w.id}')" class="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-600 text-[11px] font-extrabold">🗑 Delete</button>
            </div>
        </div>`;
    }).join('');
};

/* -------------------- Export / Import -------------------- */
window.exportWordsJSON = function () {
    const prof = WG.getActiveProfile();
    const data = { exportedAt: new Date().toISOString(), words: prof.words, chapterReadings: prof.chapterReadings };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `wordgarden-backup-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    WG.showToast('JSON backup downloaded ⬇️', 'success');
};

window.importWordsJSON = function (event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            const prof = WG.getActiveProfile();
            if (Array.isArray(parsed.words)) {
                prof.words = parsed.words.map(w => ({ ...w, nextReview: w.nextReview || Date.now() }));
            }
            if (parsed.chapterReadings) prof.chapterReadings = parsed.chapterReadings;
            WG.syncCurriculumAcrossProfiles();
            WG.saveState();
            window.renderWordLibrary();
            WG.renderPoemView();
            WG.refreshCurrentView();
            WG.showToast('Backup imported ✅', 'success');
        } catch (err) {
            WG.showToast('Could not read that JSON file', 'warn');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
};

window.downloadGoogleSheetCSV = function () {
    const prof = WG.getActiveProfile();
    const rows = [['id', 'lessonId', 'urdu', 'translit', 'meaning', 'freq', 'picture', 'memoryTip', 'stage', 'missedCount']];
    prof.words.forEach(w => rows.push([
        w.id, w.lessonId, w.target, w.translit || '', w.meaning,
        w.freq || 1, w.pic || '', w.mem || '', w.stage || 0, w.missedCount || 0
    ]));
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `wordgarden-words-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    WG.showToast('CSV exported for Google Drive 📊', 'success');
};

window.connectAndSyncGoogleSheet = async function () {
    const urlInput = document.getElementById('drive-csv-url');
    const statusEl = document.getElementById('drive-sync-status');
    const url = (urlInput.value || '').trim();
    if (!url) { WG.showToast('Paste your published Google Sheet CSV link first', 'warn'); return; }
    WG.appState.driveCsvUrl = url;
    WG.saveState();
    statusEl.textContent = 'Syncing…';
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Network error');
        const text = await res.text();
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) throw new Error('Empty sheet');
        const header = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim().toLowerCase());
        const prof = WG.getActiveProfile();
        let added = 0;
        lines.slice(1).forEach(line => {
            const cols = []; let cur = '', inQuote = false;
            for (let i = 0; i < line.length; i++) {
                const ch = line[i];
                if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
                else if (ch === '"') inQuote = !inQuote;
                else if (ch === ',' && !inQuote) { cols.push(cur.trim()); cur = ''; }
                else cur += ch;
            }
            cols.push(cur.trim());
            const row = {}; header.forEach((h, i) => row[h] = cols[i] || '');
            const urdu = row.urdu || row.target;
            const meaning = row.meaning || row.english;
            if (!urdu || !meaning) return;
            if (prof.words.some(w => w.target === urdu)) return;
            prof.words.push({
                id: row.id || `sheet-${Date.now()}-${added}`,
                lessonId: row.lessonid || row.lesson || '4',
                target: urdu, translit: row.translit || '',
                meaning, freq: parseInt(row.freq || '2', 10) || 2,
                pic: row.picture || row.pic || '📖',
                mem: row.memorytip || row.mem || '',
                lang: 'ur-PK', stage: 0, streak: 0,
                nextReview: Date.now(), createdAt: Date.now(),
                missedCount: 0, wrongHistory: []
            });
            added++;
        });
        WG.syncCurriculumAcrossProfiles();
        WG.saveState();
        window.renderWordLibrary();
        WG.refreshCurrentView();
        statusEl.textContent = `✅ Synced (${added} new words)`;
        WG.showToast(`Synced ${added} new words from Google Drive ☁️`, 'success');
    } catch (err) {
        statusEl.textContent = '❌ Sync failed';
        WG.showToast('Could not sync — check that the link is published to the web as CSV', 'warn');
    }
};

window.restoreDefaultLessons = function () {
    if (!confirm('Restore all 3 built-in lessons and chapter readings? Custom words will be kept.')) return;
    const prof = WG.getActiveProfile();
    const customWords = (prof.words || []).filter(w => String(w.lessonId) === '4' || String(w.id).startsWith('custom') || String(w.id).startsWith('sheet'));
    const defaultWords = WG.INITIAL_URDU_CURRICULUM
        .filter(w => !WG.isRemovedWord(w))
        .map(w => ({ ...w, stage: 0, streak: 0, nextReview: Date.now(), missedCount: 0, wrongHistory: [] }));
    prof.words = [...defaultWords, ...customWords];
    prof.chapterReadings = WG.cloneDefaultReadings();
    WG.syncCurriculumAcrossProfiles();
    WG.saveState();
    window.renderWordLibrary();
    WG.renderPoemView();
    WG.refreshCurrentView();
    WG.showToast('Default lessons restored 🔄', 'success');
};

window.copyBakedHtmlForGoogleSites = function () {
    const prof = WG.getActiveProfile();
    const payload = {
        words: prof.words.map(w => ({ ...w })),
        chapterReadings: prof.chapterReadings,
        driveUrl: WG.appState.driveCsvUrl || ''
    };
    const snippet = '<script>\nwindow.__BAKED_CURRICULUM__ = ' + JSON.stringify(payload, null, 2) + ';\nwindow.__BAKED_DRIVE_URL__ = ' + JSON.stringify(payload.driveUrl) + ';\n<\/script>';
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(snippet).then(() => {
            WG.showToast('Baked HTML copied — paste into Google Sites embed 📋', 'success');
        }).catch(() => {
            WG.showToast('Could not copy — check browser permissions', 'warn');
        });
    } else {
        const ta = document.createElement('textarea');
        ta.value = snippet; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
        WG.showToast('Baked HTML copied 📋', 'success');
    }
};

function escapeForAttr(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}
window.escapeForAttr = escapeForAttr;