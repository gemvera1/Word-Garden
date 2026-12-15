(function () {
    WG.loadState();

    // Ensure reading chapter is valid (fixes stuck-on-chapter-1 bug from old localStorage)
    ['son', 'parent'].forEach(k => {
        const p = WG.appState.profiles[k];
        if (!p) return;
        if (!p.readingChapterId || !['1', '2', '3', '4'].includes(String(p.readingChapterId))) {
            p.readingChapterId = '1';
        }
    });
    WG.saveState();

    const icon = document.getElementById('mute-icon');
    if (icon) icon.textContent = WG.appState.muted ? '🔇' : '🔊';

    WG.renderProfileSwitcherUI();
    WG.renderFreqToggleUI();
    WG.renderLessonPills();
    WG.updateLessonContextLabels();
    WG.updateHeaderStats();

    window.switchTab('garden');
    WG.renderPoemView();
    window.renderWordLibrary();

    if (!('speechSynthesis' in window)) {
        console.warn('WordGarden: speechSynthesis not available — pronunciation will be silent.');
    }
})();