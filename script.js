document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('portfolio-grid');
    const inProject = location.pathname.includes('/projects_html/');
    const pageBase = inProject ? '' : 'projects_html/';
    const imageBase = inProject ? '../image/thumbnail/' : 'image/thumbnail/';

    const slug = item => item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    const addCard = item => {
        const link = document.createElement('a');
        link.className = 'portfolio-item';
        link.href = pageBase + slug(item) + '.html';
        if (item.shift) link.style.transform = `translateX(${item.shift})`;

        const thumb = document.createElement(item.video ? 'video' : 'img');
        thumb.className = 'thumb';
        [thumb.width, thumb.height] = item.size;
        thumb.style.width = `${item.width}%`;
        // thumbnails sit on the row's bottom line. White rows under the art hang below it, so the art itself lines up
        // (a margin in % is a share of the card's width, so this scales with the image)
        const [above = 0, below = 0] = item.white || [];
        if (below) thumb.style.marginBottom = `${-item.width * below / item.size[0]}%`;
        // the share of the image that is white above the art, so the row spacing below measures to the art
        if (above) thumb.dataset.above = above / item.size[1];
        if (item.video) {
            Object.assign(thumb, { poster: imageBase + item.poster, autoplay: true, muted: true, loop: true, playsInline: true });
            thumb.dataset.src = imageBase + item.video;
            thumb.setAttribute('aria-hidden', 'true');
        } else {
            Object.assign(thumb, { src: imageBase + item.image, alt: '', loading: 'lazy' });
        }

        const title = document.createElement('p');
        title.className = 'item-title';
        const name = document.createElement('span');
        name.className = 'item-name';
        name.textContent = item.title;
        const type = document.createElement('span');
        type.className = 'item-type';
        type.textContent = item.type;
        title.append(name, type);

        link.append(thumb, title);
        grid.append(link);
    };

    if (grid) {
        // a project page lists every other project, not the one being read
        const current = inProject ? location.pathname.split('/').pop().replace('.html', '') : '';
        portfolioData.filter(item => slug(item) !== current).forEach(addCard);

        // the row gap is measured to the tallest thumbnail, so shorter art sits further down. Each row moves up by the
        // average of that extra space, so the gap above a row's art is the row gap on average
        const evenRows = () => {
            const thumbs = [...grid.querySelectorAll('.thumb')];
            // reset, then read every position before writing any, so the browser lays out the grid once
            thumbs.forEach(thumb => { thumb.style.marginTop = ''; });
            const rows = new Map();
            thumbs.forEach(thumb => {
                const key = Math.round(thumb.nextElementSibling.getBoundingClientRect().top);
                if (!rows.has(key)) rows.set(key, []);
                const box = thumb.getBoundingClientRect();
                rows.get(key).push({ thumb, box: box.top, art: box.top + box.height * (Number(thumb.dataset.above) || 0) });
            });
            rows.forEach(row => {
                // the row gap ends at the top of the highest image
                const rowTop = Math.min(...row.map(cell => cell.box));
                const lift = row.reduce((sum, cell) => sum + cell.art - rowTop, 0) / row.length;
                row.forEach(cell => { cell.thumb.style.marginTop = `${-lift}px`; });
            });
        };
        let frame;
        evenRows();
        window.addEventListener('resize', () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(evenRows);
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
        toast.innerHTML = '<b>Email copied</b>';
        document.body.append(toast);
        let hide;
        mail.addEventListener('click', event => {
            event.preventDefault();
            navigator.clipboard.writeText(address).then(() => {
                toast.classList.remove('show');
                // reading the width forces a layout, so the animation starts again on a second click
                void toast.offsetWidth;
                toast.classList.add('show');
                clearTimeout(hide);
                hide = setTimeout(() => toast.classList.remove('show'), 1500);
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

    // each block's original content, so the joins can be redone from scratch for a new column width
    const originals = new Map();
    const measure = document.createElement('canvas').getContext('2d');
    const unglue = () => {
        originals.forEach((kids, block) => {
            if (block.isConnected) block.replaceChildren(...kids.map(kid => kid.cloneNode(true)));
        });
        originals.clear();
    };
    const glueAll = () => document.querySelectorAll('.intro-text, .how-might-we-text, .section-description, .cg-row li, .section-subtitle, .cg-caption, .video-caption, .image-caption, .doc-link, .project-facts dd, .pc p, .pc figcaption').forEach(block => {
        if (block.closest('.pc-screens, .pc-pair') && block.getBoundingClientRect().width < 200) return; // captions under small phones are too narrow for the line-break rule
        if (!originals.has(block)) originals.set(block, [...block.childNodes].map(kid => kid.cloneNode(true)));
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
        // a joined phrase stays under 26 characters and narrower than this block, so it never runs past a narrow column
        const longest = 26;
        const width = block.getBoundingClientRect().width;
        const style = getComputedStyle(block);
        const spacing = parseFloat(style.letterSpacing) || 0;
        measure.font = style.font || `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const upper = style.textTransform === 'uppercase';
        const fits = phrase => measure.measureText(upper ? phrase.toUpperCase() : phrase).width + spacing * phrase.length <= width - 2;
        const wordStart = space => {
            let j = space - 1;
            while (j >= 0 && !/\s/.test(text[j])) j--;
            return j + 1;
        };
        ends.forEach(end => {
            const spaces = [];
            const hyphens = [];
            let i = end;
            for (; i >= 0 && spaces.length < 2; i--) {
                if (i < end && /[.?!:]/.test(text[i]) && /\s/.test(text[i + 1] || '')) break;
                if (blank[map[i][0]]) break;
                if (text[i] === ' ' && /[.?!:]["')\]]*$/.test(text.slice(Math.max(0, i - 3), i))) break;
                if (text[i] === ' ') spaces.push(i);
                if (text[i] === '-') hyphens.push(i);
            }
            while (spaces.length && (end - wordStart(spaces[spaces.length - 1]) + 1 > longest || !fits(text.slice(wordStart(spaces[spaces.length - 1]), end + 1)))) spaces.pop();
            spaces.forEach(space => glue.add(space));
            const from = wordStart(spaces.length ? spaces[spaces.length - 1] : end + 1);
            hyphens.filter(h => h >= from).forEach(h => keep.add(h));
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
    glueAll();
    let glueWidth = window.innerWidth;
    let glueTimer;
    window.addEventListener('resize', () => {
        clearTimeout(glueTimer);
        glueTimer = setTimeout(() => {
            if (window.innerWidth === glueWidth) return;
            glueWidth = window.innerWidth;
            unglue();
            glueAll();
            window.dispatchEvent(new Event('reglue'));
        }, 150);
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
        fitIntro();
        document.fonts?.ready.then(fitIntro);
        // a new width redoes the joins, which move the line breaks, so the intro is fitted once after that
        window.addEventListener('reglue', fitIntro);
    }

    // YouTube videos return to their cover image when they end, instead of showing suggested videos
    const rewindVideos = document.querySelectorAll('.yt-rewind');
    if (rewindVideos.length) {
        // each embed loads from youtube-nocookie first. The API only connects once the frame has loaded,
        // so it never sends a message to a frame that is still blank
        const frames = [...rewindVideos].map(box => {
            const videoId = box.dataset.video;
            const frame = document.createElement('iframe');
            frame.className = 'video-iframe cg-embed';
            frame.src = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
            frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share';
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            frame.title = 'YouTube video';
            const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }));
            box.replaceWith(frame);
            return { frame, videoId, loaded };
        });
        window.onYouTubeIframeAPIReady = () => frames.forEach(({ frame, videoId, loaded }) => loaded.then(() => {
            const player = new YT.Player(frame, {
                events: {
                    onReady: () => { frame.title = player.getVideoData().title || frame.title; },
                    onStateChange: event => {
                        if (event.data === YT.PlayerState.ENDED) player.cueVideoById(videoId);
                    }
                }
            });
        }));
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

    // charts and tables open at the full width of the screen when clicked
    document.querySelectorAll('figure.pc').forEach(chart => {
        const label = chart.getAttribute('aria-label') || 'Chart';
        chart.tabIndex = 0;
        chart.setAttribute('role', 'button');
        chart.setAttribute('aria-label', `Open chart full screen: ${label}`);
        const open = () => {
            const width = chart.offsetWidth;
            const height = chart.offsetHeight;
            const room = window.innerWidth < 600 ? 24 : 48;
            const scale = Math.max(1, (document.documentElement.clientWidth - room) / width);
            const layer = document.createElement('div');
            layer.className = 'pc-zoom';
            layer.setAttribute('role', 'dialog');
            layer.setAttribute('aria-modal', 'true');
            layer.setAttribute('aria-label', label);
            const stage = document.createElement('div');
            stage.className = 'pc-zoom-stage';
            stage.style.width = `${width * scale}px`;
            stage.style.height = `${height * scale}px`;
            const copy = chart.cloneNode(true);
            copy.removeAttribute('tabindex');
            copy.setAttribute('role', 'group');
            copy.setAttribute('aria-label', label);
            copy.style.width = `${width}px`;
            copy.style.transform = `scale(${scale})`;
            stage.append(copy);
            const close = document.createElement('button');
            close.className = 'pc-zoom-close';
            close.setAttribute('aria-label', 'Close');
            close.textContent = '×';
            layer.append(close, stage);
            document.body.append(layer);
            document.documentElement.style.overflow = 'hidden';
            const shut = () => {
                layer.remove();
                document.documentElement.style.overflow = '';
                document.removeEventListener('keydown', onKey);
                chart.focus();
            };
            // the close button is the only control in the dialog, so Tab stays on it
            const onKey = event => {
                if (event.key === 'Escape') shut();
                if (event.key === 'Tab') {
                    event.preventDefault();
                    close.focus();
                }
            };
            layer.addEventListener('click', shut);
            document.addEventListener('keydown', onKey);
            close.focus();
        };
        chart.addEventListener('click', open);
        chart.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open();
            }
        });
    });
});
