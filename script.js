document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('portfolio-grid');
    const inProject = location.pathname.includes('/projects_html/');
    const pageBase = inProject ? '' : 'projects_html/';
    const imageBase = inProject ? '../image/thumbnail/' : 'image/thumbnail/';

    const slug = item => item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    portfolioData.forEach(item => {
        const link = document.createElement('a');
        link.className = 'portfolio-item';
        link.href = pageBase + slug(item) + '.html';
        if (item.shift) link.style.transform = `translateX(${item.shift})`;

        const thumb = document.createElement(item.video ? 'video' : 'img');
        thumb.className = 'thumb';
        [thumb.width, thumb.height] = item.size;
        thumb.style.width = `${item.width}%`;
        if (item.video) {
            Object.assign(thumb, { poster: imageBase + item.poster, autoplay: true, muted: true, loop: true, playsInline: true });
            thumb.dataset.src = imageBase + item.video;
            thumb.setAttribute('aria-hidden', 'true');
        } else {
            Object.assign(thumb, { src: imageBase + item.image, alt: '', loading: 'lazy' });
        }

        const title = document.createElement('p');
        title.className = 'item-title';
        title.innerHTML = `<span class="item-name">${item.title}</span><span class="item-type">${item.type}</span>`;

        link.append(thumb, title);
        grid.append(link);
    });

    const alignTitles = () => {
        const rows = new Map();
        [...grid.children].forEach(item => {
            const thumb = item.querySelector('.thumb');
            thumb.style.marginBottom = '';
            const key = Math.round(item.querySelector('.item-title').getBoundingClientRect().top);
            if (!rows.has(key)) rows.set(key, []);
            rows.get(key).push({ thumb, bottom: thumb.getBoundingClientRect().bottom });
        });
        rows.forEach(row => {
            const lowest = Math.max(...row.map(cell => cell.bottom));
            const average = row.reduce((sum, cell) => sum + lowest - cell.bottom, 0) / row.length;
            const lift = Math.min(average, parseFloat(getComputedStyle(row[0].thumb.parentElement).rowGap));
            row.forEach(cell => { cell.thumb.style.marginBottom = `${-lift}px`; });
        });
    };
    if (grid) {
        let frame;
        alignTitles();
        window.addEventListener('resize', () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(alignTitles);
        });
    }

    const nav = document.querySelector('.main-nav');
    if (nav) {
        const dark = color => {
            const [r, g, b, a = 1] = (color.match(/[\d.]+/g) || []).map(Number);
            return a > 0.5 && 0.2126 * r + 0.7152 * g + 0.0722 * b < 180;
        };
        const busy = () => {
            const box = nav.getBoundingClientRect();
            const y = box.top + box.height / 2;
            return [box.left + 2, box.left + box.width / 2, box.right - 2].some(x =>
                document.elementsFromPoint(x, y).some(el => !nav.contains(el) &&
                    (el.matches('img, video, iframe, canvas') || getComputedStyle(el).backgroundImage !== 'none' || dark(getComputedStyle(el).backgroundColor))));
        };
        let navFrame;
        const checkNav = () => nav.classList.toggle('on-busy', busy());
        const queueNav = () => {
            cancelAnimationFrame(navFrame);
            navFrame = requestAnimationFrame(checkNav);
        };
        checkNav();
        window.addEventListener('scroll', queueNav, { passive: true });
        window.addEventListener('resize', queueNav);
    }

    const mail = document.querySelector('.main-nav a[href^="mailto:"]');
    if (mail && navigator.clipboard) {
        const address = mail.getAttribute('href').slice(7);
        const toast = document.createElement('p');
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        const title = document.createElement('b');
        const text = document.createElement('span');
        toast.append(title, text);
        document.body.append(toast);
        let hide;
        mail.addEventListener('click', event => {
            event.preventDefault();
            navigator.clipboard.writeText(address).then(() => {
                title.textContent = 'Email copied';
                text.textContent = address;
                toast.classList.add('show');
                clearTimeout(hide);
                hide = setTimeout(() => toast.classList.remove('show'), 2400);
            }, () => { window.location.href = mail.href; });
        });
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lazyVideos = reduceMotion ? [] : document.querySelectorAll('video[data-src]');
    const loadVideo = video => {
        video.src = video.dataset.src;
        video.removeAttribute('data-src');
    };
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            loadVideo(entry.target);
            observer.unobserve(entry.target);
        }), { rootMargin: '600px 0px' });
        lazyVideos.forEach(video => observer.observe(video));
    } else {
        lazyVideos.forEach(loadVideo);
    }

    document.querySelectorAll('.intro-text, .how-might-we-text, .section-description, .cg-row li, .section-subtitle, .cg-caption, .video-caption, .image-caption').forEach(block => {
        const nodes = [];
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) nodes.push(walker.currentNode);
        const map = [];
        let text = '';
        nodes.forEach((node, n) => {
            for (let i = 0; i < node.data.length; i++) map.push([n, i]);
            text += node.data;
        });
        const ends = [...text.matchAll(/[.?!:]["')\]]*(?=\s|$)/g)].map(m => m.index);
        const last = text.search(/\S\s*$/);
        if (last >= 0 && !ends.includes(last)) ends.push(last);
        const blank = nodes.map(node => !/\S/.test(node.data));
        const glue = new Set();
        const keep = new Set();
        ends.forEach(end => {
            let spaces = 0;
            let i = end;
            for (; i >= 0 && spaces < 2; i--) {
                if (i < end && /[.?!:]/.test(text[i]) && /\s/.test(text[i + 1] || '')) break;
                if (blank[map[i][0]]) break;
                if (text[i] === ' ') {
                    glue.add(i);
                    spaces++;
                }
                if (text[i] === '-') keep.add(i);
            }
        });
        const chars = nodes.map(node => node.data.split(''));
        glue.forEach(i => {
            const [n, k] = map[i];
            chars[n][k] = ' ';
        });
        nodes.forEach((node, n) => {
            const data = chars[n].join('');
            if (data !== node.data) node.data = data;
        });
        [...keep].sort((x, y) => y - x).forEach(i => {
            const [n, k] = map[i];
            const node = nodes[n];
            if (node.data[k] !== '-' || node.parentElement.classList.contains('nowrap')) return;
            let start = k;
            let stop = k;
            while (start > 0 && !/\s/.test(node.data[start - 1])) start--;
            while (stop < node.data.length && !/\s/.test(node.data[stop])) stop++;
            const range = document.createRange();
            range.setStart(node, start);
            range.setEnd(node, stop);
            const span = document.createElement('span');
            span.className = 'nowrap';
            range.surroundContents(span);
        });
    });

    const intro = document.querySelector('.intro-text');
    if (intro) {
        const lineWidths = () => {
            const range = document.createRange();
            range.selectNodeContents(intro);
            const lines = new Map();
            [...range.getClientRects()].forEach(rect => {
                const key = Math.round(rect.top);
                const line = lines.get(key) || [Infinity, -Infinity];
                lines.set(key, [Math.min(line[0], rect.left), Math.max(line[1], rect.right)]);
            });
            return [...lines.values()].map(([left, right]) => right - left);
        };
        const fitIntro = () => {
            intro.style.width = '';
            const ch = parseFloat(getComputedStyle(intro).fontSize) * 0.6;
            const most = Math.floor(intro.getBoundingClientRect().width / ch);
            let best = { score: Infinity, size: most };
            for (let size = most; size >= Math.floor(most * 0.75); size--) {
                intro.style.width = `${size + 0.5}ch`;
                const widths = lineWidths();
                const widest = Math.max(...widths);
                const gaps = widths.slice(0, -1).map(w => (widest - w) / ch);
                const worst = Math.max(0, ...gaps);
                const average = gaps.reduce((sum, gap) => sum + gap, 0) / Math.max(gaps.length, 1);
                const tail = (widest - widths[widths.length - 1]) / ch;
                const score = worst + average + tail / 2 + (most - size) / 2;
                if (score < best.score) best = { score, size };
            }
            intro.style.width = `${best.size + 0.5}ch`;
        };
        let introFrame;
        fitIntro();
        document.fonts?.ready.then(fitIntro);
        window.addEventListener('resize', () => {
            cancelAnimationFrame(introFrame);
            introFrame = requestAnimationFrame(fitIntro);
        });
    }

    const rewindVideos = document.querySelectorAll('.yt-rewind');
    if (rewindVideos.length) {
        window.onYouTubeIframeAPIReady = () => rewindVideos.forEach(box => {
            const videoId = box.dataset.video;
            const player = new YT.Player(box, {
                host: 'https://www.youtube-nocookie.com',
                videoId,
                playerVars: { rel: 0, playsinline: 1 },
                events: {
                    onStateChange: event => {
                        if (event.data === YT.PlayerState.ENDED) player.cueVideoById(videoId);
                    }
                }
            });
            player.getIframe().className = 'video-iframe cg-embed';
        });
        const api = document.createElement('script');
        api.src = 'https://www.youtube.com/iframe_api';
        document.head.append(api);
    }

    const vimeoVideos = document.querySelectorAll('iframe.vimeo-rewind');
    if (vimeoVideos.length) {
        const api = document.createElement('script');
        api.src = 'https://player.vimeo.com/api/player.js';
        api.onload = () => vimeoVideos.forEach(frame => {
            const player = new Vimeo.Player(frame);
            player.on('ended', () => player.unload());
        });
        document.head.append(api);
    }
});
