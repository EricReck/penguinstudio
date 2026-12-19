/* Penguin Launcher · web de descarga: enlace a la última release y vista previa del launcher */
(() => {
    const REPO = 'EricReck/penguinstudio';
    const RELEASES = `https://github.com/${REPO}/releases/latest`;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Enlace de descarga al instalador de la última release ---------- */
    (async () => {
        try {
            const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
            if (!response.ok) throw new Error(String(response.status));
            const release = await response.json();
            const installer = (release.assets || []).find(asset => /\.exe$/i.test(asset.name));
            if (!installer) throw new Error('sin instalador');
            const version = String(release.tag_name || '').replace(/^v/i, '');
            document.querySelectorAll('[data-download]').forEach(link => { link.href = installer.browser_download_url; });
            document.querySelectorAll('[data-version-label]').forEach(label => { label.textContent = `Versión ${version}`; });
            const size = `${Math.round(installer.size / 1024 / 1024)} MB`;
            const published = release.published_at
                ? new Date(release.published_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
                : '';
            document.querySelectorAll('[data-download-meta]').forEach(meta => {
                meta.textContent = `Windows 10 y 11 de 64 bits, ${size}${published ? `, publicada el ${published}` : ''}`;
            });
        } catch {
            // Sin API (límite de peticiones o todavía sin releases): se enlaza a la página de releases.
            document.querySelectorAll('[data-download]').forEach(link => { link.href = RELEASES; });
        }
    })();

    /* ---------- Vista previa: lo que pasa al pulsar Jugar (una sola vez) ---------- */
    const fill = document.querySelector('[data-mock-fill]');
    const title = document.querySelector('[data-mock-title]');
    const step = document.querySelector('[data-mock-step]');
    if (!fill || !title || !step) return;
    const phases = [
        [0.08, 'Preparando Navidad', 'Descargando modpack'],
        [0.34, 'Preparando Navidad', 'Descargando mods, 12 de 18'],
        [0.62, 'Preparando Minecraft', 'Instalando Fabric'],
        [0.88, 'Preparando Minecraft', 'Descargando recursos'],
        [1, 'Minecraft iniciado', 'Que empiece el evento'],
    ];
    const show = ([progress, heading, text]) => {
        fill.style.setProperty('--progress', String(progress));
        title.textContent = heading;
        step.textContent = text;
    };
    if (reduceMotion) { show(phases[phases.length - 1]); return; }
    phases.forEach((phase, index) => setTimeout(() => show(phase), 700 + index * 1500));
})();
