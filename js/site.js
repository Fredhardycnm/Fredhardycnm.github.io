/*
 * site.js —— 站点的公共行为
 *   1) 加载动画（只在本次会话第一次进入时出现）
 *   2) 侧边栏渲染（导航 / 统计 / 社交 / 页脚）
 *   3) 首页文章列表、归档页
 *   4) 文章页：阅读时间、目录、进度条、代码复制、语法高亮
 * 不依赖任何框架，file:// 直接打开也能跑。
 */
(function () {
    'use strict';

    var SITE = window.SITE || {};
    var POSTS = window.POSTS || [];
    // 文章页在 posts/ 下，用 data-base="../" 让站内链接回到根目录
    var BASE = document.body.getAttribute('data-base') || '';
    var SEEN_KEY = 'xyyb_seen';

    function url(path) {
        return BASE + path;
    }

    /* ---------------- 工具 ---------------- */
    function $(sel, scope) {
        return (scope || document).querySelector(sel);
    }

    function el(tag, cls, html) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (html !== undefined) node.innerHTML = html;
        return node;
    }

    function esc(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function currentPage() {
        var page = document.body.getAttribute('data-page');
        if (page) return page;
        var path = location.pathname;
        if (/\/posts\//.test(path)) return 'post';
        if (/archive\.html$/.test(path)) return 'archive';
        if (/nav\.html$/.test(path)) return 'nav';
        if (/about\.html$/.test(path)) return 'about';
        return 'home';
    }

    function fmtDate(d) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
        if (!m) return { full: d || '', year: '', short: d || '' };
        return { full: d, year: m[1], short: m[2] + '-' + m[3] };
    }

    function byDateDesc(a, b) {
        return (b.date || '').localeCompare(a.date || '');
    }

    function distinctCount(list) {
        var seen = {};
        var n = 0;
        (list || []).forEach(function (x) {
            if (!seen[x]) {
                seen[x] = 1;
                n++;
            }
        });
        return n;
    }

    /* ---------------- 加载动画 ---------------- */
    function initLoader() {
        var loader = document.getElementById('loader');
        if (!loader) return;

        var seen = false;
        try {
            seen = sessionStorage.getItem(SEEN_KEY) === '1';
        } catch (e) { }

        // 已经在这次会话里进过站，就不再演一遍
        if (seen) {
            if (loader.parentNode) loader.parentNode.removeChild(loader);
            return;
        }

        var done = false;
        var finish = function () {
            if (done) return;
            done = true;
            setTimeout(function () {
                loader.classList.add('hide');
                try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { }
                setTimeout(function () {
                    if (loader.parentNode) loader.parentNode.removeChild(loader);
                }, 1000);
            }, 420);
        };

        if (document.readyState === 'complete') {
            finish();
        } else {
            window.addEventListener('load', finish);
        }
        setTimeout(finish, 4000);
    }

    /* ---------------- 侧边栏 ---------------- */
    function buildSidebar() {
        var side = document.getElementById('sidebar');
        if (!side) return;

        var page = currentPage();
        var keyMap = { home: '首页', archive: '归档', nav: '导航', about: '关于', post: '归档' };
        var activeName = keyMap[page] || '首页';

        var navHtml = (SITE.nav || []).map(function (item) {
            var active = item.name === activeName ? ' class="active"' : '';
            return '<li><a href="' + esc(url(item.url)) + '"' + active + '>' +
                '<span class="ico">' + esc(item.icon || '·') + '</span>' + esc(item.name) + '</a></li>';
        }).join('');

        var socialHtml = (SITE.socials || []).map(function (item) {
            var inner = item.img
                ? '<img src="' + esc(url(item.img)) + '" alt="' + esc(item.name) + '" loading="lazy">'
                : esc(item.icon || '·');
            return '<a href="' + esc(item.url) + '" target="_blank" rel="noopener" title="' +
                esc(item.name) + '" aria-label="' + esc(item.name) + '">' + inner + '</a>';
        }).join('');

        var tags = [];
        POSTS.forEach(function (p) {
            (p.tags || []).forEach(function (t) { tags.push(t); });
        });
        var years = POSTS.map(function (p) { return (p.date || '').slice(0, 4); });

        var statsHtml =
            '<div class="side-stats">' +
            '<div class="stat"><b>' + POSTS.length + '</b><span>日志</span></div>' +
            '<div class="stat"><b>' + distinctCount(tags) + '</b><span>标签</span></div>' +
            '<div class="stat"><b>' + distinctCount(years) + '</b><span>年份</span></div>' +
            '</div>';

        side.innerHTML =
            '<a href="' + esc(url('index.html')) + '"><img class="avatar" src="' +
            esc(url(SITE.avatar)) + '" alt="头像"></a>' +
            '<h1 class="site-name"><a href="' + esc(url('index.html')) + '">' + esc(SITE.title) + '</a></h1>' +
            '<p class="site-desc">' + esc(SITE.description) + '</p>' +
            '<ul class="side-nav">' + navHtml + '</ul>' +
            statsHtml +
            '<div class="socials">' + socialHtml + '</div>' +
            '<div class="side-visits">访问 <b id="busuanzi_site_pv">—</b> · 访客 <b id="busuanzi_site_uv">—</b></div>' +
            '<div class="side-footer">' + esc(SITE.footer || '') + '</div>';

        var titleEl = $('.mobile-bar .mb-title');
        if (titleEl) titleEl.textContent = SITE.title || '';
    }

    function initMobileNav() {
        var btn = $('.menu-btn');
        var mask = $('.mask');
        if (!btn) return;
        btn.addEventListener('click', function () {
            document.body.classList.toggle('nav-open');
        });
        if (mask) {
            mask.addEventListener('click', function () {
                document.body.classList.remove('nav-open');
            });
        }
        document.addEventListener('click', function (e) {
            var a = e.target.closest ? e.target.closest('.side-nav a') : null;
            if (a) document.body.classList.remove('nav-open');
        });
    }

    /* ---------------- 首页 ---------------- */
    function renderPostList() {
        var list = document.getElementById('post-list');
        if (!list) return;

        var posts = POSTS.slice().sort(byDateDesc);
        if (!posts.length) {
            list.innerHTML = '<li class="empty-tip">还没有文章，去 posts/ 里放一篇吧。</li>';
            return;
        }

        list.innerHTML = posts.map(function (p) {
            var d = fmtDate(p.date);
            var tags = (p.tags || []).map(function (t) {
                return '<a class="tag" href="' + esc(url('archive.html?tag=' + encodeURIComponent(t))) + '">' + esc(t) + '</a>';
            }).join(' ');
            var link = url('posts/' + encodeURIComponent(p.slug) + '.html');
            return '<li class="post-card">' +
                '<a class="post-title" href="' + esc(link) + '">' + esc(p.title) + '</a>' +
                '<div class="post-meta">' +
                '<time datetime="' + esc(p.date) + '">' + esc(d.full) + '</time>' +
                (tags ? '<span class="divider">|</span>' + tags : '') +
                '</div>' +
                (p.excerpt ? '<p class="post-excerpt">' + esc(p.excerpt) + '</p>' : '') +
                '<a class="post-more" href="' + esc(link) + '">阅读全文 »</a>' +
                '</li>';
        }).join('');
    }

    /* ---------------- 归档 ---------------- */
    function renderArchive() {
        var cloud = document.getElementById('tag-cloud');
        var host = document.getElementById('archive-host');
        if (!host) return;

        var params = new URLSearchParams(location.search);
        var activeTag = params.get('tag');
        var posts = POSTS.slice().sort(byDateDesc);

        if (activeTag) {
            posts = posts.filter(function (p) {
                return (p.tags || []).indexOf(activeTag) !== -1;
            });
        }

        if (cloud) {
            var counter = {};
            POSTS.forEach(function (p) {
                (p.tags || []).forEach(function (t) {
                    counter[t] = (counter[t] || 0) + 1;
                });
            });
            var names = Object.keys(counter).sort(function (a, b) { return counter[b] - counter[a]; });
            var cloudHtml = names.map(function (t) {
                var cls = t === activeTag ? ' class="tag active"' : ' class="tag"';
                return '<a href="' + esc(url('archive.html?tag=' + encodeURIComponent(t))) + '"' + cls + '>' +
                    esc(t) + ' <span style="opacity:.55">' + counter[t] + '</span></a>';
            }).join('');
            if (activeTag) {
                cloudHtml = '<a class="tag active" href="' + esc(url('archive.html')) + '">× 清除筛选</a>' + cloudHtml;
            }
            cloud.innerHTML = cloudHtml || '<span class="empty-tip">还没有标签</span>';
        }

        if (!posts.length) {
            host.innerHTML = '<p class="empty-tip">没有找到对应的文章。</p>';
            return;
        }

        var groups = {};
        var order = [];
        posts.forEach(function (p) {
            var y = (p.date || '').slice(0, 4) || '未知';
            if (!groups[y]) {
                groups[y] = [];
                order.push(y);
            }
            groups[y].push(p);
        });

        host.innerHTML = order.map(function (y) {
            var items = groups[y].map(function (p) {
                return '<li><time>' + esc((p.date || '').slice(5)) + '</time>' +
                    '<a href="' + esc(url('posts/' + encodeURIComponent(p.slug) + '.html')) + '">' +
                    esc(p.title) + '</a></li>';
            }).join('');
            return '<section class="year-block">' +
                '<div class="year-head"><h2>' + esc(y) + '</h2><span>' + groups[y].length + ' 篇</span></div>' +
                '<ul class="archive-list">' + items + '</ul></section>';
        }).join('');
    }

    /* ---------------- 文章页 ---------------- */
    function slugify(text) {
        var s = String(text).trim().toLowerCase()
            .replace(/[\s]+/g, '-')
            .replace(/[^\w\u4e00-\u9fa5\-]/g, '');
        return 'h-' + (s || Math.random().toString(36).slice(2, 7));
    }

    function initReadingTime(body) {
        var meta = $('.post-header .post-meta');
        if (!meta || !body) return;
        var raw = body.textContent || '';
        var text = raw.replace(/\s+/g, '');
        var cn = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
        var words = raw.replace(/[\u4e00-\u9fa5]/g, ' ').split(/\s+/).filter(Boolean).length;
        var minutes = Math.max(1, Math.round(cn / 400 + words / 220));
        meta.appendChild(el('span', '', '<span class="divider">|</span> 约 ' + minutes + ' 分钟'));
    }

    function initTOC(body) {
        var heads = body ? body.querySelectorAll('h2, h3') : [];
        if (heads.length < 2) return;

        var toc = el('nav', 'toc');
        toc.setAttribute('aria-label', '目录');
        var html = '<div class="toc-title">目录</div><ul>';
        for (var i = 0; i < heads.length; i++) {
            var h = heads[i];
            if (!h.id) h.id = slugify(h.textContent);
            html += '<li class="' + (h.tagName === 'H3' ? 'lv3' : 'lv2') + '">' +
                '<a href="#' + h.id + '">' + esc(h.textContent) + '</a></li>';
        }
        html += '</ul>';
        toc.innerHTML = html;
        document.body.appendChild(toc);

        var links = toc.querySelectorAll('a');
        var map = {};
        for (var j = 0; j < links.length; j++) {
            map[links[j].getAttribute('href').slice(1)] = links[j];
        }

        if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    for (var k in map) map[k].classList.remove('active');
                    var link = map[entry.target.id];
                    if (link) link.classList.add('active');
                });
            }, { rootMargin: '-80px 0px -70% 0px' });
            for (var n = 0; n < heads.length; n++) io.observe(heads[n]);
        }
    }

    function initProgress() {
        var bar = el('div', 'progress-bar');
        document.body.appendChild(bar);
        var update = function () {
            var doc = document.documentElement;
            var total = doc.scrollHeight - doc.clientHeight;
            bar.style.width = (total > 0 ? (doc.scrollTop / total) * 100 : 0) + '%';
        };
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    function initCopyButtons(body) {
        var pres = body ? body.querySelectorAll('pre') : [];
        for (var i = 0; i < pres.length; i++) {
            (function (pre) {
                var btn = el('button', 'copy-btn', '复制');
                btn.type = 'button';
                btn.addEventListener('click', function () {
                    var code = pre.querySelector('code');
                    var text = code ? code.innerText : pre.innerText;
                    var done = function () {
                        btn.textContent = '已复制';
                        setTimeout(function () { btn.textContent = '复制'; }, 1600);
                    };
                    if (navigator.clipboard && window.isSecureContext) {
                        navigator.clipboard.writeText(text).then(done, function () { });
                    } else {
                        var ta = document.createElement('textarea');
                        ta.value = text;
                        ta.style.position = 'fixed';
                        ta.style.opacity = '0';
                        document.body.appendChild(ta);
                        ta.select();
                        try { document.execCommand('copy'); done(); } catch (e) { }
                        document.body.removeChild(ta);
                    }
                });
                pre.appendChild(btn);
            })(pres[i]);
        }
    }

    function initHighlight(body) {
        if (!window.hljs || !body) return;
        try {
            var blocks = body.querySelectorAll('pre code');
            for (var i = 0; i < blocks.length; i++) window.hljs.highlightElement(blocks[i]);
        } catch (e) {
            if (window.console) console.warn('[site] 代码高亮失败', e);
        }
    }

    function initPost() {
        var body = $('.post-body');
        if (!body) return;
        initReadingTime(body);
        initTOC(body);
        initProgress();
        initHighlight(body);
        initCopyButtons(body);
    }

    function commentFailHint(provider) {
        if (provider === 'twikoo') {
            return '评论没加载出来。检查 <code>js/site-config.js</code> 里的 <code>twikoo.envId</code> 是否填对（部署步骤见 README）。';
        }
        return '评论暂时没加载出来。<br>' +
            '常见原因是 <b>api.github.com 访问不了</b>：国内网络被墙，或者装了 Steam++ / Watt Toolkit 之类的 GitHub 加速器，把域名劫持到了本机。<br>' +
            '可以先去 <a href="https://github.com/Fredhardycnm/Fredhardycnm.github.io/issues" target="_blank" rel="noopener">GitHub Issues</a> 留言；' +
            '装了加速器的，把 <code>api.github.com</code> 从 hosts 里去掉或加白名单，刷新即可。';
    }

    function watchComments(host, provider, isReady) {
        var started = Date.now();
        var hint = null;
        var check = function () {
            if (!document.body.contains(host)) return;
            if (isReady()) {
                if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
                return;
            }
            if (Date.now() - started > 8000) {
                if (!hint) {
                    hint = el('p', 'comments-hint');
                    hint.innerHTML = commentFailHint(provider);
                }
                if (!hint.parentNode) host.appendChild(hint);
            }
            if (Date.now() - started < 40000) setTimeout(check, 1500);
        };
        setTimeout(check, 2000);
    }

    function iframeReady(host) {
        return function () {
            var f = host.querySelector('iframe');
            return !!(f && f.getBoundingClientRect().height > 60);
        };
    }

    /* ---------------- 访问统计 ----------------
     * 直接请求 busuanzi 接口，结果缓存在 sessionStorage：
     * 同一标签页里翻页不会再 +1，只有新开标签页 / 隔太久才重新取。
     */
    function initVisitStats() {
        var pvEl = document.getElementById('busuanzi_site_pv');
        var uvEl = document.getElementById('busuanzi_site_uv');
        if (!pvEl && !uvEl) return;

        var KEY = 'xyyb_visit';
        var TTL = 30 * 60 * 1000;

        // 只认纯数字，接口异常时返回的是中文提示，不能往页面上贴
        var paint = function (data) {
            if (!data) return false;
            var pv = String(data.busuanzi_site_pv === undefined ? '' : data.busuanzi_site_pv);
            var uv = String(data.busuanzi_site_uv === undefined ? '' : data.busuanzi_site_uv);
            var okPv = /^\d+$/.test(pv);
            var okUv = /^\d+$/.test(uv);
            if (pvEl && okPv) pvEl.textContent = pv;
            if (uvEl && okUv) uvEl.textContent = uv;
            return okPv && okUv;
        };

        var cached = null;
        try { cached = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { }
        if (cached && cached.t && (Date.now() - cached.t) < TTL && paint(cached.d)) {
            return;
        }

        if (!window.fetch) return;
        fetch('https://cdn.busuanzi.cc/api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: location.href, referrer: document.referrer || '' })
        }).then(function (r) { return r.json(); }).then(function (d) {
            if (paint(d)) {
                try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) { }
            }
        }).catch(function () { });
    }

    /* ---------------- 评论区 ---------------- */
    function initComments() {
        var cfg = SITE.comments || {};
        var provider = cfg.provider || 'auto';
        // auto：配了 Twikoo 后端就用 Twikoo，否则退回 utterances
        if (provider === 'auto') {
            provider = (SITE.twikoo && SITE.twikoo.envId) ? 'twikoo' : 'utterances';
        }
        if (provider === 'none') return;

        var article = document.querySelector('.post');
        if (!article) return;

        var box = el('section', 'card comments');
        box.innerHTML = '<h2 class="section-title">Comments</h2><div class="comments-host"></div>';
        article.parentNode.insertBefore(box, article.nextSibling);

        var host = box.querySelector('.comments-host');

        if (location.protocol === 'file:') {
            host.innerHTML = '<p class="comments-hint">本地预览不加载评论，部署到 GitHub Pages 后自动出现。</p>';
            return;
        }

        if (provider === 'twikoo') {
            var tk = SITE.twikoo || {};
            if (!tk.envId) {
                host.innerHTML = '<p class="comments-hint">评论区已设为 Twikoo，但还没填后端地址（<code>twikoo.envId</code>），部署步骤见 README。</p>';
                return;
            }
            var mount = function () {
                var mountEl = el('div', 'twikoo');
                host.appendChild(mountEl);
                try {
                    window.twikoo.init({
                        envId: tk.envId,
                        el: mountEl,
                        path: tk.path || location.pathname,
                        lang: tk.lang || 'zh-CN'
                    });
                } catch (e) {
                    host.innerHTML = '<p class="comments-hint">Twikoo 初始化失败：' +
                        esc(e && e.message ? e.message : '未知错误') + '</p>';
                    return;
                }
                watchComments(host, 'twikoo', function () {
                    return !!host.querySelector('.tk-comments') || (host.textContent || '').trim().length > 30;
                });
            };
            if (window.twikoo) { mount(); return; }
            var ts = document.createElement('script');
            ts.src = url('vendor/twikoo.min.js');
            ts.async = true;
            ts.onload = mount;
            ts.onerror = function () {
                host.innerHTML = '<p class="comments-hint">Twikoo 前端脚本加载失败（vendor/twikoo.min.js）。</p>';
            };
            document.head.appendChild(ts);
            return;
        }

        if (provider === 'utterances') {
            var s = document.createElement('script');
            s.src = 'https://utteranc.es/client.js';
            s.async = true;
            s.setAttribute('crossorigin', 'anonymous');
            s.setAttribute('repo', cfg.repo || '');
            s.setAttribute('issue-term', cfg.issueTerm || 'pathname');
            s.setAttribute('theme', cfg.theme || 'github-light');
            host.appendChild(s);
            watchComments(host, 'utterances', iframeReady(host));
            return;
        }

        if (provider === 'giscus') {
            var g = SITE.giscus || {};
            if (!g.repo || !g.repoId) {
                host.innerHTML = '<p class="comments-hint">giscus 配置不完整：需要 <code>repo</code> 和 <code>repoId</code>。</p>';
                return;
            }

            var mountGiscus = function (categoryId) {
                var gs = document.createElement('script');
                gs.src = 'https://giscus.app/client.js';
                gs.async = true;
                gs.setAttribute('crossorigin', 'anonymous');
                gs.setAttribute('data-repo', g.repo);
                gs.setAttribute('data-repo-id', g.repoId);
                gs.setAttribute('data-category', g.category || 'General');
                gs.setAttribute('data-category-id', categoryId);
                gs.setAttribute('data-mapping', g.mapping || 'pathname');
                gs.setAttribute('data-reactions-enabled', '1');
                gs.setAttribute('data-theme', g.theme || 'light');
                gs.setAttribute('data-lang', g.lang || 'zh-CN');
                host.appendChild(gs);
                watchComments(host, 'giscus', iframeReady(host));
            };

            if (g.categoryId) {
                mountGiscus(g.categoryId);
                return;
            }

            // 没填分类 ID：先试着从 giscus 的接口自动取一个
            var api = 'https://giscus.app/api/discussions/categories?repo=' +
                encodeURIComponent(g.repo) + '&repoId=' + encodeURIComponent(g.repoId);
            fetch(api, { headers: { 'Accept': 'application/json' } })
                .then(function (r) {
                    if (!r.ok) throw new Error('HTTP ' + r.status);
                    return r.json();
                })
                .then(function (data) {
                    var arr = (data && data.categories) ? data.categories : (Array.isArray(data) ? data : []);
                    var pick = null;
                    for (var i = 0; i < arr.length; i++) {
                        if (arr[i].name === (g.category || 'General')) { pick = arr[i]; break; }
                    }
                    if (!pick && arr.length) pick = arr[0];
                    if (!pick || !(pick.id || pick.node_id)) throw new Error('没有可用分类');
                    mountGiscus(pick.id || pick.node_id);
                })
                .catch(function () {
                    host.innerHTML = '<p class="comments-hint">' +
                        'giscus 还差一个分类 ID。按这三步做完，刷新本页会自动补上：<br>' +
                        '1. 仓库 <b>Settings → General → Features</b> 勾选 <b>Discussions</b><br>' +
                        '2. 打开 <a href="https://github.com/apps/giscus" target="_blank" rel="noopener">giscus App</a>，Install，选中 <code>' + esc(g.repo) + '</code><br>' +
                        '3. 回本页刷新（或去 <a href="https://giscus.app/zh-CN" target="_blank" rel="noopener">giscus.app</a> 生成 ID 填进 js/site-config.js）' +
                        '</p>';
                });
            return;
        }

        host.innerHTML = '<p class="comments-hint">评论系统配置有误，请检查 js/site-config.js。</p>';
    }

    /* ---------------- 启动 ---------------- */
    function boot() {
        initLoader();
        buildSidebar();
        initMobileNav();
        initVisitStats();

        var page = currentPage();
        if (page === 'home') renderPostList();
        if (page === 'archive') renderArchive();
        if (page === 'post') {
            initPost();
            initComments();
        }
    }

    // 脚本都放在 body 末尾，DOM 已经在了，直接启动，
    // 这样后面的统计脚本（defer）执行时侧栏里的数字占位已经存在
    if (document.body) {
        boot();
    } else {
        document.addEventListener('DOMContentLoaded', boot);
    }
})();
