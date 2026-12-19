/* Penguin Studio · instancias públicas del launcher (página de eventos) */
(() => {
    const REPO = 'EricReck/penguinstudio';
    const BRANCH = 'main';
    const INSTANCES = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/instancias/`;

    /* Los 12 bloques de hielo del evento destacado */
    document.querySelectorAll('[data-ice-grid]').forEach(grid => {
        for (let number = 1; number <= 12; number += 1) {
            const block = Object.assign(document.createElement('span'), { className: 'ice-block', textContent: String(number) });
            block.style.setProperty('--n', String(number - 1));
            grid.append(block);
        }
    });

    const live = document.getElementById('live-instances');
    if (!live) return;

    const bust = url => `${url}?t=${Date.now().toString(36)}`;
    const assetUrl = (id, value) => {
        if (typeof value !== 'string' || !value.trim() || /^[a-z]+:|^\/\//i.test(value) || value.includes('..')) return '';
        return `${INSTANCES}${encodeURIComponent(id)}/${value.split('/').map(encodeURIComponent).join('/')}`;
    };
    const fallbackLogo = live.dataset.fallbackLogo || 'assets/penguin-logo-white.png';

    const card = instance => {
        const article = Object.assign(document.createElement('article'), { className: 'live-card' });
        const art = Object.assign(document.createElement('div'), { className: 'live-card-art' });
        const banner = assetUrl(instance.id, instance.banner);
        if (banner) {
            const image = Object.assign(document.createElement('img'), { className: 'banner', alt: '', loading: 'lazy', src: banner });
            image.onerror = () => image.remove();
            art.append(image);
        }
        const logo = Object.assign(document.createElement('img'), { className: 'logo', alt: '', loading: 'lazy', src: assetUrl(instance.id, instance.logo) || fallbackLogo });
        logo.onerror = () => { logo.src = fallbackLogo; };
        art.append(logo);

        const body = Object.assign(document.createElement('div'), { className: 'live-card-body' });
        const meta = Object.assign(document.createElement('div'), { className: 'live-card-meta' });
        for (const text of [instance.minecraft && `Minecraft ${instance.minecraft}`, instance.loader, instance.version && `Versión ${instance.version}`].filter(Boolean)) {
            meta.append(Object.assign(document.createElement('span'), { textContent: text }));
        }
        body.append(
            Object.assign(document.createElement('h3'), { textContent: instance.name || instance.id }),
            Object.assign(document.createElement('p'), { textContent: instance.description || 'Disponible en Penguin Launcher.' }),
            meta,
        );
        article.append(art, body);
        return article;
    };
    const empty = text => Object.assign(document.createElement('p'), { className: 'live-empty', textContent: text });

    (async () => {
        try {
            const response = await fetch(bust(`${INSTANCES}index.json`));
            if (!response.ok) throw new Error(String(response.status));
            const index = await response.json();
            const ids = (Array.isArray(index) ? index : index.instances || []).map(entry => typeof entry === 'string' ? entry : entry?.id).filter(Boolean);
            const configs = (await Promise.all(ids.map(async id => {
                try {
                    const res = await fetch(bust(`${INSTANCES}${encodeURIComponent(id)}/config.json`));
                    return res.ok ? { ...(await res.json()), id } : null;
                } catch { return null; }
            }))).filter(config => config && config.visibility !== 'private');
            live.replaceChildren(...(configs.length ? configs.map(card) : [empty('Ahora mismo no hay eventos públicos. Los nuevos aparecerán aquí y en la pestaña Descubrir del launcher.')]));
            document.dispatchEvent(new CustomEvent('instances-loaded', { detail: configs }));
        } catch {
            live.replaceChildren(empty('No se pudieron cargar los eventos. Los encontrarás en la pestaña Descubrir de Penguin Launcher.'));
        }
    })();
})();
