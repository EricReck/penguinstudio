/* Penguin Studio · nieve, cabecera y menú (compartido por las dos webs) */
(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Nieve que cae despacio ---------- */
    const canvas = document.getElementById('snow');
    if (canvas && !reduceMotion) {
        const ctx = canvas.getContext('2d');
        let flakes = [];
        let width = 0;
        let height = 0;
        let lastScroll = window.scrollY;
        let scrollDelta = 0;
        window.addEventListener('scroll', () => {
            scrollDelta += window.scrollY - lastScroll;
            lastScroll = window.scrollY;
        }, { passive: true });

        const makeFlake = (anywhere = false) => {
            const depth = Math.random();
            return {
                x: Math.random() * width,
                y: anywhere ? Math.random() * height : -6,
                r: 0.8 + depth * 1.8,
                speed: 0.2 + depth * 0.7,
                sway: Math.random() * Math.PI * 2,
                swaySpeed: 0.003 + Math.random() * 0.008,
                alpha: 0.2 + depth * 0.5,
                depth,
            };
        };

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const count = Math.round(Math.min(140, (width * height) / 12000));
            flakes = Array.from({ length: count }, () => makeFlake(true));
        };

        let running = !document.hidden;
        const tick = () => {
            if (!running) return;
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = '#eef4fa';
            const shift = Math.max(-40, Math.min(40, scrollDelta));
            scrollDelta = 0;
            for (const flake of flakes) {
                flake.sway += flake.swaySpeed;
                flake.y += flake.speed - shift * flake.depth * 0.6;
                if (flake.y < -8) flake.y = height + 6;
                flake.x += Math.sin(flake.sway) * 0.3 + 0.08;
                if (flake.y > height + 6) Object.assign(flake, makeFlake());
                if (flake.x > width + 6) flake.x = -6;
                ctx.globalAlpha = flake.alpha;
                ctx.beginPath();
                ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
                ctx.fill();
            }
            requestAnimationFrame(tick);
        };
        document.addEventListener('visibilitychange', () => {
            running = !document.hidden;
            if (running) requestAnimationFrame(tick);
        });
        window.addEventListener('resize', resize);
        resize();
        requestAnimationFrame(tick);
    }

    /* ---------- Cabecera ---------- */
    const header = document.querySelector('.site-header');
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Menú en pantallas pequeñas ---------- */
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.getElementById('site-nav');
    if (toggle && nav) {
        const setOpen = open => {
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
            nav.classList.toggle('is-open', open);
        };
        toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
        nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
        document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
    }

    /* ---------- Parallax: capas de la escena, texto de portada y ratón ---------- */
    const layers = [...document.querySelectorAll('[data-depth]')];
    const fading = document.querySelector('[data-fade]');
    if (!reduceMotion && (layers.length || fading)) {
        let pointerX = 0;
        let pointerTarget = 0;
        let ticking = false;
        const render = () => {
            ticking = false;
            const y = window.scrollY;
            pointerX += (pointerTarget - pointerX) * 0.08;
            if (y < window.innerHeight * 1.5) {
                for (const layer of layers) {
                    const depth = Number(layer.dataset.depth) || 0;
                    const shift = Number(layer.dataset.shift) || 0;
                    layer.style.transform = `translate(${(pointerX * shift).toFixed(2)}px, ${(y * depth).toFixed(2)}px)`;
                }
                if (fading) {
                    fading.style.transform = `translateY(${(y * 0.32).toFixed(2)}px)`;
                    fading.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.7)));
                }
            }
            if (Math.abs(pointerTarget - pointerX) > 0.001) request();
        };
        const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
        window.addEventListener('scroll', request, { passive: true });
        if (window.matchMedia('(pointer: fine)').matches) {
            window.addEventListener('pointermove', event => {
                pointerTarget = (event.clientX / window.innerWidth - 0.5) * -2;
                request();
            }, { passive: true });
        }
        render();
    }

    /* ---------- Aparición al hacer scroll ---------- */
    const revealables = [...document.querySelectorAll('[data-reveal]')];
    if (!reduceMotion && 'IntersectionObserver' in window && revealables.length) {
        document.documentElement.classList.add('reveal-ready');
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                // escalonado entre hermanos que entran a la vez
                const siblings = [...entry.target.parentElement.children].filter(child => child.hasAttribute('data-reveal'));
                entry.target.style.setProperty('--d', `${Math.min(siblings.indexOf(entry.target), 6) * 70}ms`);
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
                entry.target.querySelectorAll('[data-count]').forEach(countUp);
            }
        }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
        revealables.forEach(element => observer.observe(element));
    }

    /* ---------- Números que cuentan hasta su valor ---------- */
    function countUp(element) {
        const target = Number(element.dataset.count);
        if (!Number.isFinite(target) || reduceMotion) return;
        const start = performance.now();
        const step = now => {
            const progress = Math.min(1, (now - start) / 1100);
            element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 4))));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    /* ---------- Ventana del launcher que se inclina hacia el ratón ---------- */
    if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('[data-tilt]').forEach(card => {
            card.addEventListener('pointermove', event => {
                const rect = card.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `perspective(1200px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
            });
            card.addEventListener('pointerleave', () => { card.style.transform = ''; });
        });
    }

    document.querySelectorAll('[data-year]').forEach(element => { element.textContent = new Date().getFullYear(); });
})();
