document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('portfolio-grid');
    const inProject = location.pathname.includes('/projects_html/');
    const pageBase = inProject ? '' : 'projects_html/';
    const imageBase = inProject ? '../image/thumbnail/' : 'image/thumbnail/';

    portfolioData.forEach(item => {
        const link = document.createElement('a');
        link.className = 'portfolio-item';
        link.href = pageBase + item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.html';
        if (item.shift) link.style.transform = `translateX(${item.shift})`;

        const image = document.createElement('div');
        image.className = 'image-block';
        image.style.backgroundImage = `url('${imageBase}${item.image}')`;
        image.style.backgroundSize = item.size || `${Math.min(100, Math.sqrt(0.56 * item.ratio) * 100)}% auto`;
        if (item.scale) image.style.transform = `scale(${item.scale})`;

        const title = document.createElement('p');
        title.className = 'item-title';
        title.innerHTML = `<span class="item-name">${item.title}</span><span class="item-type">${item.type}</span>`;

        link.append(image, title);
        grid.append(link);
    });

    document.querySelectorAll('.section-description, .cg-row li, .section-subtitle').forEach(block => {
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
        const glue = new Set();
        const keep = new Set();
        ends.forEach(end => {
            let spaces = 0;
            let i = end;
            for (; i >= 0 && spaces < 2; i--) {
                if (i < end && /[.?!:]/.test(text[i]) && /\s/.test(text[i + 1] || '')) break;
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

    document.querySelectorAll('.audio-player').forEach(box => {
        const audio = new Audio(box.dataset.src);
        const button = document.createElement('button');
        button.setAttribute('aria-label', 'Play');
        const bar = document.createElement('input');
        bar.type = 'range';
        bar.min = 0;
        bar.max = 1000;
        bar.value = 0;
        bar.setAttribute('aria-label', 'Seek');
        const time = document.createElement('span');
        time.className = 'audio-time';
        box.append(button, bar, time);

        const format = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

        const sync = () => {
            const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
            bar.value = ratio * 1000;
            bar.style.setProperty('--progress', `${ratio * 100}%`);
            time.textContent = `${format(audio.currentTime)} / ${format(audio.duration || 0)}`;
        };
        const setPlaying = playing => {
            box.classList.toggle('playing', playing);
            button.setAttribute('aria-label', playing ? 'Pause' : 'Play');
        };

        button.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
        bar.addEventListener('input', () => {
            if (audio.duration) audio.currentTime = (bar.value / 1000) * audio.duration;
            sync();
        });
        audio.addEventListener('timeupdate', sync);
        audio.addEventListener('loadedmetadata', sync);
        audio.addEventListener('play', () => setPlaying(true));
        audio.addEventListener('pause', () => setPlaying(false));
        audio.addEventListener('ended', () => {
            audio.currentTime = 0;
            sync();
        });
        sync();
    });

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
