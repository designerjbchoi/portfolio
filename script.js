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
        // thumbnails sit on the row's bottom line. White rows under the art hang below it, so the art itself lines up.
        // A margin in % is a share of the card's width, so this scales with the image
        const [above = 0, below = 0] = item.white || [];
        if (below) thumb.style.marginBottom = `${-item.width * below / item.size[0]}%`;
        // the share of the image that is white above the art, so the row spacing below is measured to the art
        if (above) thumb.dataset.above = above / item.size[1];
        if (item.air) thumb.dataset.air = item.air;
        if (item.video) {
            Object.assign(thumb, { poster: imageBase + item.poster, autoplay: true, muted: true, loop: true, playsInline: true });
            thumb.dataset.src = imageBase + item.video;
            thumb.setAttribute('aria-hidden', 'true');
            if (item.start) thumb.addEventListener('loadedmetadata', () => { thumb.currentTime = item.start; }, { once: true });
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
        // average of that extra space, so on average the gap above a row's art is the row gap. A row of several cards
        // then moves down by the average of their air (data.js)
        const evenRows = () => {
            const thumbs = [...grid.querySelectorAll('.thumb')];
            // reset, then read every position before writing any, so the browser lays out the grid only once
            thumbs.forEach(thumb => { thumb.style.marginTop = ''; });
            const rows = new Map();
            thumbs.forEach(thumb => {
                const key = Math.round(thumb.nextElementSibling.getBoundingClientRect().top);
                if (!rows.has(key)) rows.set(key, []);
                const box = thumb.getBoundingClientRect();
                rows.get(key).push({ thumb, box: box.top, art: box.top + box.height * (Number(thumb.dataset.above) || 0), air: Number(thumb.dataset.air) || 0 });
            });
            rows.forEach(row => {
                // the row gap ends at the top of the highest image
                const rowTop = Math.min(...row.map(cell => cell.box));
                const lift = row.reduce((sum, cell) => sum + cell.art - (row.length > 1 ? cell.air : 0) - rowTop, 0) / row.length;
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
        // reads any CSS color (rgb, color(srgb ...), oklch ...) back as 0-255 RGB by painting one pixel. A color-mix
        // background comes back as color(srgb 0-1 ...), which a plain number match would misread as dark
        const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const dark = color => {
            swatch.clearRect(0, 0, 1, 1);
            swatch.fillStyle = '#0000'; // a color the canvas cannot read then stays clear, not the last color painted
            swatch.fillStyle = color;
            swatch.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = swatch.getImageData(0, 0, 1, 1).data;
            return a > 127 && 0.2126 * r + 0.7152 * g + 0.0722 * b < 180;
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

    // the step-by-step phone clips play while at least SHOWN of the phone is on screen, and pause once less is. They
    // start again from the beginning after leaving the screen. A phone taller than the window counts as shown once it
    // fills the window. A clip that shows a whole task has its own controls instead and plays only when asked
    const SHOWN = 0.7;
    const phoneClips = reduceMotion ? [] : document.querySelectorAll('.phone-grid video:not([controls])');
    if ('IntersectionObserver' in window) {
        const steps = Array.from({ length: 101 }, (_, i) => i / 100);
        const watcher = new IntersectionObserver(entries => entries.forEach(({ target: clip, intersectionRatio, boundingClientRect, rootBounds }) => {
            const shown = intersectionRatio >= Math.min(SHOWN, rootBounds.height / boundingClientRect.height) - 0.01;
            if (shown) {
                if (clip.dataset.src) loadVideo(clip);   // reached the clip before the lazy loader did
                if (!clip.controls) clip.play().catch(() => {});   // a clip the reader stopped stays stopped
            } else {
                clip.pause();
                if (!intersectionRatio) {
                    clip.currentTime = 0;
                    clip.controls = false;   // after it has left the screen, it starts fresh like the others
                }
            }
        }), { threshold: steps });
        phoneClips.forEach(clip => watcher.observe(clip));
    } else {
        phoneClips.forEach(clip => clip.play().catch(() => {}));
    }

    // a clip that loops on its own stops on a click (or Enter or Space) and plays again on the next one. While it is
    // stopped, the browser's own controls show, so it reads as paused and its play button starts it again. With reduced
    // motion, clips never start on their own. They show those controls from the start and load only when played. The home
    // thumbnails are links, so a click there opens the project instead
    document.querySelectorAll('main video[loop]:not(.thumb)').forEach(clip => {
        if (reduceMotion) {
            clip.removeAttribute('autoplay');
            clip.preload = 'none';
            clip.controls = true;
            if (clip.dataset.src) loadVideo(clip);
            return;
        }
        clip.tabIndex = 0;
        const stop = () => {
            clip.pause();
            clip.controls = true;
        };
        // once stopped, a click lands on the browser's controls, which play the clip. Then the controls go away again
        clip.addEventListener('play', () => { clip.controls = false; });
        clip.addEventListener('click', event => {
            if (clip.controls) return;
            event.preventDefault();
            stop();
        });
        clip.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            if (clip.paused) clip.play().catch(() => {});
            else stop();
        });
    });

    // line breaks. Each block's original content is kept, so the breaks can be worked out again for a new column width
    const originals = new Map();
    const measure = document.createElement('canvas').getContext('2d');
    const textBlocks = '.intro-text, .section-description, .cg-row li, .section-subtitle, .cg-caption, .video-caption, .image-caption, .doc-link, .project-facts dd, .pc p, .pc figcaption, .pc td';
    // the home intro is fitted to its own lines later, so it keeps the simple joins instead of chosen line breaks.
    // A table cell whose column moves after its breaks are written fails the check in glueAll and gets the simple joins
    // too. So does a cell of quoted app lines (.pc-balance), which the browser splits into even lines instead
    const joinsOnly = '.intro-text, .pc-balance td';
    // sub-heads, chart titles and labels, the research question and the big statements are short, so even lines read
    // best. "Evidence from more / than one source" beats one word alone (style.css balances them)
    const titles = '.desc-title, .pc-title, .pc-label, .ia-name, .pc-question, .how-might-we-text';
    // every line is filled first: a word that fits stays on its line. A sentence rule may move a word down only when the
    // line it leaves still reads as full. Its empty end must stay within DROP of the line. If keeping the rule would
    // leave a bigger gap, the line stays full and the rule gives way. A last line that comes out too short is fixed in
    // the text (add a needed detail, or reword), never with a gap above it. A last line aims for 35% of the width, and
    // 30% is still accepted. The code uses that share once: a single last word of at least 30% may stand alone
    const LAST_LINE = { fill: 0.30 };
    const DROP = 0.08;
    const isSpace = char => /[ \t\n\r\f]/.test(char || '');
    const unglue = () => {
        originals.forEach((kids, block) => {
            if (!block.isConnected) return;
            block.replaceChildren(...kids.map(kid => kid.cloneNode(true)));
            block.classList.remove('composed');
        });
        originals.clear();
    };

    // a block's text as one string, with a map back to its text nodes. It also keeps the places where a <br> or a block
    // element starts a new line
    const readText = block => {
        const nodes = [];
        const map = [];
        const hard = new Set();
        let text = '';
        let box = null;
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.tagName === 'BR' && getComputedStyle(node).display !== 'none') hard.add(text.length);
                continue;
            }
            // a step number, in its ring or its own column, is not part of the sentence, so the space after it stays a
            // plain space. A sub-head is left to the browser, which splits it into even lines (text-wrap: balance)
            if (node.parentElement.closest('.pc-badge, .hang-n, ' + titles)) continue;
            let parent = node.parentElement;
            while (parent !== block && getComputedStyle(parent).display === 'inline') parent = parent.parentElement;
            if (box && parent !== box) hard.add(text.length);
            box = parent;
            for (let i = 0; i < node.data.length; i++) map.push([nodes.length, i]);
            nodes.push(node);
            text += node.data;
        }
        return { nodes, map, hard, text };
    };

    // the sentence rules. The last three words of a sentence stay together, so the next sentence never follows one or two
    // leftover words. The block's final sentence has nothing after it, so its last two words are enough. A last word that
    // fills 30% of the line or more may stand alone, since a long word reads as a full line, not a stub. A new sentence
    // never leaves its first word alone at the end of a line. Returns the spaces that should not break, and the hyphens
    // inside the phrases they hold. With `simple`, these spaces become hard joins, so each phrase is kept short (see
    // fits)
    const sentenceJoins = (block, { nodes, map, text }, simple) => {
        const ends = [...text.matchAll(/[.?!:]["')\]]*(?=\s|$)/g)].map(m => m.index);
        const last = text.search(/\S\s*$/);
        if (last >= 0 && !ends.includes(last)) ends.push(last);
        const blank = nodes.map(node => !/\S/.test(node.data));
        const glue = new Set();
        const keep = new Set();
        // a joined phrase stays under 34 characters. In the simple joins, the words it would carry down to the next line
        // (all but its last word) also fit within DROP of the line. So a hard join never leaves a big gap either
        const longest = 34;
        const width = block.getBoundingClientRect().width;
        const style = getComputedStyle(block);
        const spacing = parseFloat(style.letterSpacing) || 0;
        measure.font = style.font || `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const upper = style.textTransform === 'uppercase';
        const phraseWidth = phrase => measure.measureText(upper ? phrase.toUpperCase() : phrase).width + spacing * phrase.length;
        const fits = phrase => !simple || phraseWidth(phrase.replace(/\s*\S+\s*$/, '')) <= DROP * width;
        const wordStart = space => {
            let j = space - 1;
            while (j >= 0 && !/\s/.test(text[j])) j--;
            return j + 1;
        };
        ends.forEach(end => {
            const spaces = [];
            const hyphens = [];
            const alone = end === last && phraseWidth(text.slice(wordStart(end + 1), end + 1)) >= LAST_LINE.fill * width;
            const joins = end === last ? (alone ? 0 : 1) : 2;
            if (alone) for (let h = wordStart(end + 1); h < end; h++) if (text[h] === '-') hyphens.push(h);
            const enough = () => spaces.length >= joins;
            let i = end;
            for (; i >= 0 && !enough(); i--) {
                if (i < end && /[.?!:]/.test(text[i]) && /\s/.test(text[i + 1] || '')) break;
                if (blank[map[i][0]]) break;
                if (isSpace(text[i]) && !/\S/.test(text.slice(0, i))) break; // a space with no word before it joins nothing
                if (isSpace(text[i]) && /[.?!:]["')\]]*$/.test(text.slice(Math.max(0, i - 3), i))) break;
                if (isSpace(text[i])) spaces.push(i);
                if (text[i] === '-') hyphens.push(i);
            }
            while (simple && spaces.length && (end - wordStart(spaces[spaces.length - 1]) + 1 > longest || !fits(text.slice(wordStart(spaces[spaces.length - 1]), end + 1)))) spaces.pop();
            spaces.forEach(space => glue.add(space));
            const from = wordStart(spaces.length ? spaces[spaces.length - 1] : end + 1);
            hyphens.filter(h => h >= from).forEach(h => keep.add(h));
        });
        ends.forEach(end => {
            let start = end + 1;
            while (start < text.length && /["')\]]/.test(text[start])) start++;
            if (!isSpace(text[start])) return;
            while (start < text.length && /\s/.test(text[start])) start++;
            let space = start;
            while (space < text.length && !isSpace(text[space])) space++;
            if (start >= text.length || space >= text.length || blank[map[space][0]]) return;
            if (/[.?!:]["')\]]*$/.test(text.slice(start, space))) return; // a one-word sentence has nothing to join
            const next = text.slice(space + 1).search(/\s|$/);
            const phrase = text.slice(start, space + 1 + next);
            if (!/\s/.test(text[space + 1]) && (!simple || (phrase.length <= longest && fits(phrase)))) glue.add(space);
        });
        // a citation such as (Thomas, Binder and Matthes, 2026) also stays on one line, when moving it down leaves only a
        // small gap
        for (const m of text.matchAll(/\([^()]*\d{4}[a-z]?\)/g)) {
            if (simple && !fits(m[0])) continue;
            for (let i = m.index; i < m.index + m[0].length; i++) if (isSpace(text[i])) glue.add(i);
        }
        // a number and its unit (16 px, 5 s, 3 min, 10 words) read as one value. So does a range (1 to 5, 1.07 to 1.19).
        // Neither splits across lines
        for (const m of text.matchAll(/\d(\s)(?:px|pt|ms|s|min|h|fps|MB|KB|GB|seconds?|minutes?|words?|personas?|people|tries)\b/g)) glue.add(m.index + 1);
        for (const m of text.matchAll(/\d(\s)to(\s)\d/g)) glue.add(m.index + 1).add(m.index + 4);
        return { glue, keep };
    };

    // the simple joins: the rule spaces become no-break spaces, and hyphenated words inside a joined phrase never split
    const writeJoins = ({ nodes, map }, { glue, keep }) => {
        const chars = nodes.map(node => node.data.split(''));
        glue.forEach(i => {
            const [n, k] = map[i];
            chars[n][k] = '\u00a0';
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
    };

    // the rendered boxes of a run of text, read one text node at a time so an element's own box is never counted
    const rangeRects = ({ nodes, map }, start, end) => {
        const range = document.createRange();
        const rects = [];
        for (let i = start; i < end;) {
            const [n, k] = map[i];
            const stop = Math.min(end, i + nodes[n].data.length - k);
            range.setStart(nodes[n], k);
            range.setEnd(nodes[n], k + stop - i);
            rects.push(...range.getClientRects());
            i = stop;
        }
        return rects;
    };

    // chosen line breaks. Each line is filled as far as it goes. It ends early only where a break would split a sentence
    // rule (see sentenceJoins). The line must also still read as full without the words that move down (DROP). Then it
    // breaks at the last free space on that line. Otherwise the line keeps the fullest break
    // a short description of two sentences (a chart's subtitle, a caption) that does not fit on one line starts its second
    // sentence on a new line, when each sentence fits on a line of its own. Each line is then one whole thought. Returns
    // where the second sentence starts, or -1
    const twoSentences = '.pc-sub, .image-caption, .pc figcaption .pc-note';
    const secondSentence = (block, { text }) => {
        if (!block.matches(twoSentences)) return -1;
        const starts = [...text.matchAll(/[.?!]["')\]]*\s+(?=["'(]?[A-Z0-9])/g)].map(m => m.index + m[0].length);
        const words = text.trim();
        return starts.length === 1 && /[.?!]["')\]]*\s*$/.test(words) ? starts[0] : -1;
    };
    const composeLines = (block, info, avoid) => {
        const { nodes, map, hard, text } = info;
        const style = getComputedStyle(block);
        const box = block.getBoundingClientRect();
        let width = box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
        if (width <= 0) return null;
        const together = nodes.map(node => /^(nowrap|pre)$/.test(getComputedStyle(node.parentElement).whiteSpace));
        const breakable = i => isSpace(text[i]) && !together[map[i][0]];
        const tokens = [];
        let start = -1;
        for (let i = 0; i <= text.length; i++) {
            if (start >= 0 && (i === text.length || hard.has(i) || breakable(i))) {
                tokens.push({ start, end: i });
                start = -1;
            }
            if (i < text.length && start < 0 && !breakable(i)) start = i;
        }
        if (tokens.length < 2) return null;
        measure.font = style.font || `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const space = measure.measureText(' ').width + (parseFloat(style.letterSpacing) || 0) + (parseFloat(style.wordSpacing) || 0);
        let previous = null;
        for (const [k, token] of tokens.entries()) {
            const rects = rangeRects(info, token.start, token.end);
            if (!rects.length) return null;
            token.width = rects.reduce((sum, rect) => sum + rect.width, 0);
            token.newLine = k > 0 && [...hard].some(h => h >= tokens[k - 1].end && h <= token.start);
            // the space before a word, read from the page where both words share a line
            token.gap = previous && Math.abs(rects[0].top - previous.top) < 2 ? rects[0].left - previous.right : space;
            // a break before this word would split a sentence rule
            token.held = false;
            for (let i = k ? tokens[k - 1].end : 0; i < token.start; i++) if (avoid.has(i)) token.held = true;
            previous = rects[rects.length - 1];
        }
        // where the words start. Beside a step number (a ring in a flex row, or a hanging indent's number column), every
        // line gets only the room right of it. After a label drawn before the text (a stacked table cell's "What
        // I saw:"), only the first line does
        const indent = rangeRects(info, tokens[0].start, tokens[0].end)[0].left - box.left - parseFloat(style.paddingLeft) - parseFloat(style.borderLeftWidth);
        const hangs = /flex|grid/.test(style.display) || block.querySelector('.hang');
        if (hangs) width -= indent;
        const firstRoom = hangs || style.textAlign === 'center' ? width : width - indent;
        if (width <= 0 || firstRoom <= 0) return null;
        // where each word would sit if the block were one long line, so a line's width is a simple subtraction
        const x = [0];
        tokens.forEach((token, k) => { if (k) x[k] = x[k - 1] + tokens[k - 1].width + token.gap; });
        const lineWidth = (a, b) => x[b - 1] + tokens[b - 1].width - x[a];
        const split = secondSentence(block, info);
        const second = split < 0 ? -1 : tokens.findIndex(token => token.start >= split);
        const splits = second > 0 && !tokens[second].newLine && lineWidth(0, tokens.length) > firstRoom + 0.01
            && lineWidth(0, second) <= firstRoom + 0.01 && lineWidth(second, tokens.length) <= width + 0.01;
        if (splits) tokens[second].newLine = true;
        const breaks = new Set();
        const segments = [];
        tokens.forEach((token, k) => { if (!k || token.newLine) segments.push(k); });
        segments.forEach((a, s) => {
            const b = segments[s + 1] ?? tokens.length;
            for (let i = a; i < b;) {
                const room = i === 0 ? firstRoom : width;
                let j = i + 1; // the first word that no longer fits on the line that starts at word i
                while (j < b && x[j] + tokens[j].width - x[i] <= room + 0.01) j++;
                if (j === b) break;
                // the latest free break that leaves no more than DROP of the line empty, or else the full line
                let k = j;
                while (k > i + 1 && tokens[k].held) k--;
                if (tokens[k].held || room - (x[k - 1] + tokens[k - 1].width - x[i]) > DROP * room) k = j;
                breaks.add(k);
                i = k;
            }
        });
        if (splits) breaks.add(second);
        return { tokens, breaks, breakable, width: box.width };
    };

    // writes the chosen breaks as line feeds, which the block keeps (white-space: pre-line). Every other space stays a
    // normal space. If a line ever comes out wider than planned, the browser still wraps it instead of letting it run out
    // of the column
    const writeLines = ({ nodes, map, text }, { tokens, breaks, breakable }, block) => {
        const chars = nodes.map(node => node.data.split(''));
        for (let i = 0; i < text.length; i++) {
            if (!breakable(i)) continue;
            const [n, k] = map[i];
            chars[n][k] = ' ';
        }
        breaks.forEach(k => {
            const [n, i] = map[tokens[k - 1].end];
            chars[n][i] = '\n';
        });
        nodes.forEach((node, n) => {
            const data = chars[n].join('');
            if (data !== node.data) node.data = data;
        });
        block.classList.add('composed');
    };

    // the page laid the block out as planned: the same width, and each word starts a new line exactly where a break was
    // chosen
    const followsPlan = (info, { tokens, breaks, width }, block) => {
        if (Math.abs(block.getBoundingClientRect().width - width) > 0.5) return false;
        let previous = null;
        return tokens.every((token, k) => {
            const rects = rangeRects(info, token.start, token.end);
            if (!rects.length) return false;
            const newLine = previous && rects[0].top >= previous.bottom - 1;
            previous = rects[rects.length - 1];
            return !k || newLine === (breaks.has(k) || token.newLine);
        });
    };

    // all blocks are read first and written after, so the page is laid out once, not once per block
    const glueAll = () => {
        const jobs = [...document.querySelectorAll(textBlocks)].flatMap(block => {
            if (block.closest('.pc-screens, .pc-pair') && block.getBoundingClientRect().width < 200) return []; // captions under small phones are too narrow for the line-break rules
            // a cell or list that holds its own text blocks (a label and a note in a table cell) leaves the breaks to
            // them. Two jobs never rewrite the same words
            if (block.querySelector(textBlocks) || block.matches(titles)) return [];
            if (!originals.has(block)) originals.set(block, [...block.childNodes].map(kid => kid.cloneNode(true)));
            const info = readText(block);
            const plan = !block.matches(joinsOnly) && composeLines(block, info, sentenceJoins(block, info, false).glue);
            return [{ block, info, plan, joins: plan ? null : sentenceJoins(block, info, true) }];
        });
        jobs.forEach(({ block, info, plan, joins }) => plan ? writeLines(info, plan, block) : writeJoins(info, joins));
        // a block that came out differently (an inline image, a font that loaded late) goes back to the simple joins
        jobs.filter(({ block, info, plan }) => plan && !followsPlan(info, plan, block)).forEach(({ block }) => {
            block.replaceChildren(...originals.get(block).map(kid => kid.cloneNode(true)));
            block.classList.remove('composed');
            const info = readText(block);
            writeJoins(info, sentenceJoins(block, info, true));
        });
    };
    // the written line breaks are for the screen only, so text copied from inside one block gets its spaces back
    document.addEventListener('copy', event => {
        const selection = document.getSelection();
        if (!selection.rangeCount || selection.isCollapsed) return;
        const shared = selection.getRangeAt(0).commonAncestorContainer;
        const block = (shared.nodeType === Node.ELEMENT_NODE ? shared : shared.parentElement).closest('.composed, .intro-text');
        if (!block) return;
        event.clipboardData.setData('text/plain', selection.toString().replace(/\s*\n\s*/g, ' '));
        event.preventDefault();
    });
    // the space between table columns grows with the length of their lines: 32px up to about 400px of text, then 4px a
    // step (max 40). It is read from the text columns only, since a number column or a short .fit column hugs its item.
    // A table with data-gap keeps at least that space, for columns of short items that read better further apart.
    // Set before the line breaks are chosen
    const spaceColumns = () => document.querySelectorAll('.pc-table').forEach(table => {
        table.style.removeProperty('--cell-gap');
        if (table.matches('.is-even, .is-fit')) {
            table.classList.remove('is-even', 'is-fit');
            [...table.tHead.rows[0].cells].forEach(th => th.style.removeProperty('width'));
        }
        table.querySelectorAll('.one-line').forEach(cell => cell.classList.remove('one-line'));
        const head = table.querySelector('thead tr');
        if (head && getComputedStyle(table.tHead).display === 'none') return;
        // a heading or a row's name of four words or fewer is a key the eye scans down, so it stays on one line. Its
        // column takes the room it needs from the text columns (fitColumns, or the browser's own layout without a head).
        // A table marked data-keys="one-line" keeps every row's name on one line whatever its length, so its keys match
        [...table.rows].forEach(row => [...row.cells].forEach((cell, i) => {
            if ((cell.tagName === 'TH' || i === 0) && (table.dataset.keys === 'one-line' || cell.textContent.trim().split(/\s+/).length <= 4)) cell.classList.add('one-line');
        }));
        if (!head) return;
        const gap = parseFloat(getComputedStyle(table).getPropertyValue('--cell-gap'));
        const text = [...head.children].filter(th => !th.matches('.num, .fit')).map(th => th.getBoundingClientRect().width - gap);
        if (!text.length) return;
        const line = text.reduce((sum, w) => sum + w, 0) / text.length;
        table.style.setProperty('--cell-gap', `${Math.max(+table.dataset.gap || 0, Math.min(40, Math.max(32, Math.round((16 + line / 25) / 4) * 4)))}px`);
        if (table.matches('.pc-even')) evenColumns(table);
        else if (!table.matches('.pc-compare')) fitColumns(table);
    });
    // a table of short items (.pc-even) keeps every item on one line, with the same space after each column's widest
    // item. Each column is its widest item plus an equal share of what is left. If the items do not fit with at least
    // 32px between them, the table keeps the usual layout
    const evenColumns = table => {
        const heads = [...table.tHead.rows[0].cells];
        const widest = heads.map(() => 0);
        const probe = document.createElement('span');
        probe.style.cssText = 'display:inline-block;white-space:nowrap';
        [...table.rows].filter(row => row.cells.length === heads.length).forEach(row => [...row.cells].forEach((cell, i) => {
            probe.replaceChildren(...[...cell.childNodes].map(kid => kid.cloneNode(true)));
            cell.append(probe);
            widest[i] = Math.max(widest[i], probe.getBoundingClientRect().width);
            probe.remove();
        }));
        const edges = 24; // 12px at each outer edge
        const gap = (table.getBoundingClientRect().width - edges - widest.reduce((sum, w) => sum + w, 0)) / (heads.length - 1);
        if (gap < 32) return;
        table.style.setProperty('--cell-gap', `${gap}px`);
        table.classList.add('is-even');
        heads.forEach((th, i) => { th.style.width = `${widest[i] + (i === 0 || i === heads.length - 1 ? 12 + gap / 2 : gap)}px`; });
    };
    // a table of wrapping text sets its column widths by measure, not by the stylesheet's percentages (those stay as the
    // layout without script). Starting from them, 8px at a time moves from one text column to another, then 4px, while
    // that makes the table shorter. No column then holds lines another could take, and the rows come out as even as the
    // text allows. A move that would push a word past its cell is not taken. A compare table keeps its two versions at
    // equal widths. A table with data-share (one number per text column) splits its text width by those shares instead,
    // for rows whose lines read better balanced than shortest
    const fitColumns = table => {
        const heads = [...table.tHead.rows[0].cells];
        const text = heads.map((th, i) => (th.matches('.num, .fit') ? -1 : i)).filter(i => i >= 0);
        if (text.length < 2) return;
        const widths = heads.map(th => th.getBoundingClientRect().width);
        const cells = [...table.rows].filter(row => row.cells.length === heads.length);
        const apply = () => heads.forEach((th, i) => { th.style.width = `${widths[i]}px`; });
        // how far a cell's text runs past its content box. A one-line key can spill into the cell's side padding, which
        // scrollWidth does not count, and that would eat the space between two columns
        const over = cell => {
            const style = getComputedStyle(cell);
            const room = cell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const range = document.createRange();
            range.selectNodeContents(cell);
            return Math.max(cell.scrollWidth - cell.clientWidth, range.getBoundingClientRect().width - room);
        };
        const fits = i => cells.every(row => over(row.cells[i]) <= 0.5);
        table.classList.add('is-fit');
        apply();
        // a column whose one-line keys run past it first widens by what they need, in 4px steps. The room comes from the
        // widest text column, a step at a time
        const short = heads.map((th, i) => Math.max(0, ...[...table.rows].map(row => row.cells.length === heads.length ? over(row.cells[i]) : 0))).map(need => (need > 0.5 ? need : 0));
        short.forEach((need, i) => {
            for (let left = Math.ceil(need / 4) * 4; left > 0; left -= 4) {
                const from = text.filter(j => j !== i && !short[j]).sort((a, b) => widths[b] - widths[a])[0];
                if (from === undefined) break;
                widths[from] -= 4;
                widths[i] += 4;
            }
        });
        apply();
        const share = table.dataset.share?.split(/\s+/).map(Number);
        if (share?.length === text.length) {
            const room = text.reduce((sum, i) => sum + widths[i], 0);
            const parts = share.reduce((sum, n) => sum + n, 0);
            text.forEach((i, k) => { widths[i] = room * share[k] / parts; });
            apply();
            return;
        }
        let height = table.getBoundingClientRect().height;
        for (const step of [8, 4]) {
            for (let moved = true, tries = 0; moved && tries < 40; tries++) {
                moved = false;
                for (const from of text) for (const to of text) {
                    if (from === to) continue;
                    widths[from] -= step;
                    widths[to] += step;
                    apply();
                    const next = table.getBoundingClientRect().height;
                    if (next < height - 0.5 && fits(from)) {
                        height = next;
                        moved = true;
                    } else {
                        widths[from] += step;
                        widths[to] -= step;
                        apply();
                    }
                }
            }
        }
    };
    // a big number or word is one value, so it never wraps. When one in a row of tiles is wider than its tile, the whole
    // row steps down to the smaller big size together, so the row stays even
    const fitBig = () => {
        const rows = new Set([...document.querySelectorAll('.pc-big')].map(big => big.parentElement.parentElement));
        rows.forEach(row => row.classList.remove('big-tight'));
        rows.forEach(row => {
            if ([...row.querySelectorAll(':scope > * > .pc-big')].some(big => big.scrollWidth > big.clientWidth + 0.5)) row.classList.add('big-tight');
        });
    };
    // centered captions read well only while each is one line. Once any caption in the group wraps at this width, the
    // whole group goes back to left aligned, so its lines start at one edge
    const fitCaps = () => document.querySelectorAll('.pc-caps-center').forEach(group => {
        const lines = [...group.querySelectorAll(':is(.pc-figs, .pc-screens, .pc-map) figcaption :is(p, span:only-child), :is(.pc-figs, .pc-screens, .pc-map) figcaption:not(:has(p))')];
        group.classList.toggle('caps-wrap', lines.some(el => el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).lineHeight) * 1.5));
    });
    const reglue = () => {
        unglue();
        fitBig();
        spaceColumns();
        glueAll();
        fitCaps();
        window.dispatchEvent(new Event('reglue'));
    };
    fitBig();
    spaceColumns();
    glueAll();
    fitCaps();
    // web fonts change word widths, so the breaks are worked out again once they have loaded
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(reglue);
    let glueWidth = window.innerWidth;
    let glueTimer;
    window.addEventListener('resize', () => {
        clearTimeout(glueTimer);
        glueTimer = setTimeout(() => {
            if (window.innerWidth === glueWidth) return;
            glueWidth = window.innerWidth;
            reglue();
        }, 150);
    });

    // each line of a code card becomes its own block, with its leading spaces turned into --indent. A line that wraps on
    // a phone goes on four characters further in, as in a code editor, never back at the left edge
    document.querySelectorAll('.pc-code code').forEach(code => {
        const lines = [[]];
        for (const node of [...code.childNodes]) {
            if (node.nodeType !== Node.TEXT_NODE) { lines.at(-1).push(node); continue; }
            node.textContent.split('\n').forEach((part, i) => {
                if (i) lines.push([]);
                if (part) lines.at(-1).push(document.createTextNode(part));
            });
        }
        code.replaceChildren(...lines.map(nodes => {
            const line = document.createElement('span');
            line.className = 'code-line';
            line.append(...nodes);
            const first = line.firstChild;
            const spaces = first?.nodeType === Node.TEXT_NODE ? first.textContent.match(/^ */)[0].length : 0;
            if (spaces) first.textContent = first.textContent.slice(spaces);
            line.style.setProperty('--indent', spaces);
            return line;
        }));
    });

    const intro = document.querySelector('.intro-text');
    if (intro) {
        // on the home page the intro is one fixed block: 63.3 characters a line at its 13px size. That sets it in six
        // full lines, as wide as the Healthfirst thumbnail on a 1725px laptop. Where the page gives it less room, as on a
        // phone, the font size scales down with the room. The block keeps the same lines and the same shape
        const INTRO_CHARS = 63.3;
        let introText = '';
        const fillIntro = () => {
            intro.style.fontSize = '';
            const style = getComputedStyle(intro);
            measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const full = INTRO_CHARS * measure.measureText('0').width;
            // the block's max-width decides the room it gets
            intro.style.width = `${full}px`;
            // a box within half a pixel of the full measure counts as full, so a rounded width never shrinks the font
            const room = intro.getBoundingClientRect().width;
            const scale = room > full - 0.5 ? 1 : room / full;
            if (scale < 1) {
                intro.style.fontSize = `${parseFloat(style.fontSize) * scale}px`;
                measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            }
            // half a pixel to spare, so a line never wraps on rounding
            const width = full * scale - 0.5;
            // the words, and for each space between two words, whether the sentence rules joined it with a no-break
            // space. The text is read only after the joins are redone, because the lines written below have no spaces
            // between them
            if (!intro.querySelector('.intro-line')) introText = intro.textContent.trim();
            const parts = introText.split(/([ \u00a0]+)/);
            const words = parts.filter((_, i) => i % 2 === 0);
            const joined = parts.filter((_, i) => i % 2 === 1).map(space => space.includes('\u00a0'));
            const textWidth = text => measure.measureText(text).width;
            // the breaks that leave the least empty room, worked out from the end. Room is squared, so one loose line
            // costs more than two slightly loose ones. Breaking a sentence join costs as much as a line 14% short, so it
            // only happens when it evens out the lines a lot. A join after a sentence's first word never breaks, so no
            // sentence starts with one word at a line end. The last line keeps at least 35% of the width, the share every
            // other text block aims for
            const JOIN_COST = 0.02;
            const opensSentence = i => i === 0 || /[.?!:]["')\]]*$/.test(words[i - 1]);
            const best = [];
            best[words.length] = { cost: 0 };
            for (let from = words.length - 1; from >= 0; from--) {
                for (let to = from + 1; to <= words.length; to++) {
                    const natural = textWidth(words.slice(from, to).join(' '));
                    if (natural > width) break;
                    const last = to === words.length;
                    if (!best[to] || (last && natural < width * 0.35) || (!last && joined[to - 1] && opensSentence(to - 1))) continue;
                    const room = last ? 0 : (width - natural) / width;
                    const cost = room * room + (!last && joined[to - 1] ? JOIN_COST : 0) + best[to].cost;
                    if (!best[from] || cost < best[from].cost) best[from] = { cost, next: to };
                }
            }
            if (!best[0]) return;
            const lines = [];
            for (let from = 0; from < words.length; from = best[from].next) lines.push(words.slice(from, best[from].next).join(' '));
            intro.style.width = `${width + 0.5}px`;
            intro.replaceChildren(...lines.map((text, i) => {
                const line = document.createElement('span');
                line.className = 'intro-line';
                line.textContent = text;
                // every line but the last is full, and so is a last line within 5% of the width. Half a full line's spare
                // room goes between its letters, at most 0.5px each, and justify spreads the rest over its spaces
                const room = width - textWidth(text);
                if (i < lines.length - 1 || room < width * 0.05) {
                    line.classList.add('is-full');
                    line.style.letterSpacing = `${Math.min(room / 2 / text.length, 0.5)}px`;
                }
                return line;
            }));
        };
        fillIntro();
        document.fonts?.ready.then(fillIntro);
        // a new width redoes the joins, which moves the line breaks, so the intro is fitted once after that
        window.addEventListener('reglue', fillIntro);
    }

    // YouTube videos return to their cover image when they end, instead of showing suggested videos
    const rewindVideos = document.querySelectorAll('.yt-rewind');
    if (rewindVideos.length) {
        // each embed loads from youtube-nocookie first. The API only connects once the frame has loaded, so it never
        // sends a message to a frame that is still blank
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

    // charts, tables and images open full screen on a click, and close with a click, the button or Escape. A click that
    // ends a text selection does neither, so text can still be copied
    const selectingIn = el => {
        const selection = window.getSelection();
        return !selection.isCollapsed && el.contains(selection.anchorNode);
    };

    const openZoom = (label, content, back) => {
        window.getSelection().removeAllRanges();
        const layer = document.createElement('div');
        layer.className = 'pc-zoom';
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-modal', 'true');
        layer.setAttribute('aria-label', label);
        const close = document.createElement('button');
        close.className = 'pc-zoom-close';
        close.setAttribute('aria-label', 'Close');
        close.textContent = '×';
        layer.append(close, content);
        document.body.append(layer);
        document.documentElement.style.overflow = 'hidden';
        // focus goes back to what opened the view, for the keyboard. After a mouse close it shows no ring until focus
        // moves on. That uses the focusVisible option where the browser has it, and data-quiet for the CSS everywhere
        // else
        const shut = byKey => {
            layer.remove();
            document.documentElement.style.overflow = '';
            document.removeEventListener('keydown', onKey);
            back.focus({ focusVisible: byKey });
            if (byKey) return;
            back.dataset.quiet = '';
            back.addEventListener('blur', () => delete back.dataset.quiet, { once: true });
        };
        // the close button is the only control in the dialog, so Tab stays on it
        const onKey = event => {
            if (event.key === 'Escape') shut(true);
            if (event.key === 'Tab') {
                event.preventDefault();
                close.focus();
            }
        };
        // a click anywhere closes the view, a chart included. Copying stays easy: a drag that selects text, a click that
        // ends a selection and a link do not close it. A click on a chart waits a moment, so a double or triple click can
        // still select a word or a line
        let start = null;
        let wait = 0;
        layer.addEventListener('pointerdown', event => {
            start = [event.clientX, event.clientY];
        });
        layer.addEventListener('click', event => {
            clearTimeout(wait);
            const moved = start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 4;
            if (moved || selectingIn(layer) || event.target.closest('a')) return;
            if (event.target.closest('.pc')) {
                if (event.detail === 1) wait = setTimeout(() => { if (!selectingIn(layer)) shut(false); }, 300);
                return;
            }
            // a click from Enter or Space on the close button has no click count
            shut(event.detail === 0);
        });
        document.addEventListener('keydown', onKey);
        close.focus();
        return layer;
    };

    // a chart or image opens 30% larger in area than on the page (1.14 times as wide). It stops at 1200px wide and never
    // passes the window less its side space. One already shown wider than 1100px opens across the whole window
    const ZOOM_GROW = Math.sqrt(1.3);
    const ZOOM_MAX = 1200;
    const ZOOM_FULL_FROM = 1100;
    // in that view, a picture whose file is at least 1.3 times as wide as shown can grow once more. A click shows it
    // twice as wide, or at the file's own width if that is smaller, and a second click brings it back
    const GROW_FROM = 1.3;
    const GROW_STEP = 2;
    const growsFrom = (picture, shown) => picture.naturalWidth >= shown * GROW_FROM;
    // after a view grows, the point that was clicked stays under the pointer
    const keepPoint = (layer, box, event) => {
        const across = (event.clientX - box.left) / box.width;
        const down = (event.clientY - box.top) / box.height;
        return grown => {
            layer.scrollLeft += grown.left + across * grown.width - event.clientX;
            layer.scrollTop += grown.top + down * grown.height - event.clientY;
        };
    };
    const zoomWidth = el => {
        const room = window.innerWidth < 600 ? 24 : 48;
        const screen = document.documentElement.clientWidth - room;
        const shown = el.getBoundingClientRect().width;
        return shown > ZOOM_FULL_FROM ? screen : Math.min(shown * ZOOM_GROW, ZOOM_MAX, screen);
    };

    const zoomable = (el, label, open) => {
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', label);
        el.addEventListener('click', open);
        el.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open();
            }
        });
    };

    // a chart is copied and scaled up to the zoom width. A click anywhere on the chart opens it, unless the pointer moved
    // (a drag to select text) or the click lands on a link. The chart itself stays a figure, so its tables read as
    // tables. A button in the corner opens it for the keyboard and screen readers. A chart with long screens that open in
    // place (.pc-tall) does not zoom, so a click there means only one thing
    const EXPAND_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.5h3.5V6M13.5 2.5 9 7M6 13.5H2.5V10M2.5 13.5 7 9"/></svg>';
    document.querySelectorAll('figure.pc:not(:has(.pc-tall))').forEach(chart => {
        const label = chart.getAttribute('aria-label') || 'Chart';
        const expand = document.createElement('button');
        expand.type = 'button';
        expand.className = 'pc-expand';
        expand.setAttribute('aria-label', `Open chart full screen: ${label}`);
        expand.innerHTML = EXPAND_ICON;
        chart.append(expand);

        const open = () => {
            const width = chart.offsetWidth;
            const height = chart.offsetHeight;
            const scale = Math.max(1, zoomWidth(chart) / width);
            const stage = document.createElement('div');
            stage.className = 'pc-zoom-stage';
            stage.style.width = `${width * scale}px`;
            stage.style.height = `${height * scale}px`;
            const copy = chart.cloneNode(true);
            copy.querySelector('.pc-expand').remove();
            copy.style.width = `${width}px`;
            copy.style.transform = `scale(${scale})`;
            stage.append(copy);
            const layer = openZoom(label, stage, expand);
            // a big picture inside the chart (a board, a wall of art) grows the whole chart, so its words grow with it
            copy.querySelectorAll('img').forEach(picture => {
                const ready = () => {
                    if (!growsFrom(picture, picture.getBoundingClientRect().width)) return;
                    picture.classList.add('can-grow');
                    picture.addEventListener('click', event => {
                        event.stopPropagation();
                        const box = stage.getBoundingClientRect();
                        const grown = stage.classList.toggle('is-grown');
                        const step = grown ? Math.min(GROW_STEP, picture.naturalWidth / picture.getBoundingClientRect().width) : 1;
                        const now = scale * step;
                        stage.style.width = `${width * now}px`;
                        stage.style.height = `${height * now}px`;
                        copy.style.transform = `scale(${now})`;
                        keepPoint(layer, box, event)(stage.getBoundingClientRect());
                    });
                };
                if (picture.complete) ready();
                else picture.addEventListener('load', ready, { once: true });
            });
        };

        expand.addEventListener('click', event => {
            event.stopPropagation();
            open();
        });

        let start = null;
        chart.addEventListener('pointerdown', event => {
            start = [event.clientX, event.clientY];
        });
        chart.addEventListener('click', event => {
            const moved = start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 4;
            if (moved || selectingIn(chart) || event.target.closest('a, button')) return;
            open();
        });
    });

    // a long app screen opens to its full length and closes again. When it closes after reading far down, the page goes
    // back to the top of that screen, so the reader is not left below it
    document.querySelectorAll('.pc-tall').forEach(tall => {
        const name = tall.getAttribute('aria-label').replace(/^Show the full screen: /, '');
        const hint = tall.querySelector('.pc-tall-hint');
        tall.addEventListener('click', () => {
            const open = tall.getAttribute('aria-expanded') !== 'true';
            tall.setAttribute('aria-expanded', String(open));
            tall.setAttribute('aria-label', `${open ? 'Show less of the screen' : 'Show the full screen'}: ${name}`);
            hint.textContent = open ? 'Show less' : 'Show the whole screen';
            if (!open && tall.getBoundingClientRect().top < 0) tall.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // an image opens at the zoom width, or at its own width if that is smaller, and a tall one scrolls. If the file is
    // much bigger (a poster, a long email), a click grows it once more (GROW_STEP) to scroll around
    document.querySelectorAll('main img:not(figure.pc img, a img)').forEach(img => {
        const label = img.alt || 'Image';
        img.classList.add('zoomable');
        zoomable(img, `Open image full screen: ${label}`, () => {
            const big = new Image();
            big.className = 'pc-zoom-img';
            big.src = img.currentSrc || img.src;
            big.alt = img.alt;
            big.style.setProperty('--fit', `${zoomWidth(img)}px`);
            const layer = openZoom(label, big, img);
            big.addEventListener('click', event => {
                const fit = big.getBoundingClientRect();
                if (!big.classList.contains('is-full') && !growsFrom(big, fit.width)) return;
                event.stopPropagation();
                if (big.classList.toggle('is-full')) big.style.setProperty('--grow', `${Math.min(GROW_STEP * fit.width, big.naturalWidth)}px`);
                keepPoint(layer, fit, event)(big.getBoundingClientRect());
            });
            big.addEventListener('load', () => {
                big.classList.toggle('can-grow', growsFrom(big, big.getBoundingClientRect().width));
            });
        });
    });
});
