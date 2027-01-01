document.addEventListener('DOMContentLoaded', async () => {
    if (window.windowControls) {
        document.getElementById('win-ctrl-btn-close')?.addEventListener('click', () => window.windowControls.close());
    }
});