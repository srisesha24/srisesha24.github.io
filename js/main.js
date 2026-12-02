/* Srisesha Varikheti — portfolio interactions (no libraries) */
(function () {
  'use strict';

  var GITHUB_USER = 'srisesha24';
  var MAX_REPOS = 6;
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- light / dark theme ---------- */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  /* The page always opens dark. The button switches for the current visit only;
     nothing is saved, so the next visit opens dark again. */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#120F1F' : '#FFF6E5');
  }
  try { localStorage.removeItem('theme'); } catch (e) { /* storage blocked */ }
  applyTheme('dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- menu (full screen on small screens) ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  var pageParts = [document.getElementById('main'), document.querySelector('.footer')];
  function setMenu(open, returnFocus) {
    if (!toggle || !links) return;
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    pageParts.forEach(function (part) { if (part) part.inert = open; });
    if (open) {
      var first = links.querySelector('a');
      if (first) first.focus();
    } else if (returnFocus) {
      toggle.focus();
    }
  }
  if (toggle && links) {
    toggle.addEventListener('click', function () { setMenu(!links.classList.contains('open'), false); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false, false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) setMenu(false, true);
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) {
      if (e.matches && links.classList.contains('open')) setMenu(false, false);
    });
  }

  /* ---------- scroll progress bar ---------- */
  var progressFill = document.getElementById('progress-fill');
  var ticking = false;
  function updateProgress() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    if (progressFill) progressFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* ---------- reveal on scroll + count-up ---------- */
  function countUp(el) {
    var target = Number(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    if (reduceMotion || !target) return;
    var start = null;
    var duration = 1400;
    function frame(now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-CA') + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function staggerSiblings() {
    document.querySelectorAll('.cards4, .stats-grid, .work-grid, .path, .facts').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
      });
    });
  }

  function watchReveals(scope) {
    var items = (scope || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        var counter = entry.target.querySelector('[data-count]');
        if (counter) countUp(counter);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  staggerSiblings();
  watchReveals();

  /* ---------- tour badges: one per section, earned by scrolling to it ---------- */
  var badgeSections = Array.prototype.slice.call(document.querySelectorAll('[data-badge]'));
  var badgeCount = document.getElementById('badge-count');
  var xp = document.querySelector('.xp');
  var certSeals = document.querySelectorAll('.cert-badges .seal');
  var certCount = document.getElementById('cert-count');
  var toast = document.getElementById('toast');
  var toastTimer = null;
  var earned = 0;

  function showToast(text) {
    if (!toast || reduceMotion) return;
    toast.querySelector('span').textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  function earnBadge(section) {
    var index = badgeSections.indexOf(section);
    earned += 1;
    if (badgeCount) badgeCount.textContent = String(earned);
    if (xp) {
      xp.classList.remove('bump');
      void xp.offsetWidth; // restart the animation
      xp.classList.add('bump');
    }
    if (certSeals[index]) certSeals[index].classList.add('on');
    if (certCount) {
      certCount.textContent = earned === badgeSections.length
        ? 'All ' + earned + ' tour badges collected. Thanks for looking around.'
        : earned + ' of ' + badgeSections.length + ' tour badges collected';
    }
    showToast('Badge unlocked: ' + section.dataset.badge);
  }

  if (badgeSections.length && 'IntersectionObserver' in window) {
    var badgeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        badgeObserver.unobserve(entry.target);
        earnBadge(entry.target);
      });
    }, { rootMargin: '-45% 0px -45% 0px' }); // fires when a section crosses the middle of the screen
    badgeSections.forEach(function (section) { badgeObserver.observe(section); });
  }

  /* ---------- 3D tilt on hover (mouse only) ---------- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var lift = el.dataset.tilt === 'lift' ? ' translate(-4px, -4px)' : '';
      var max = lift ? 5 : 9;
      el.addEventListener('pointermove', function (e) {
        var box = el.getBoundingClientRect();
        var x = (e.clientX - box.left) / box.width - 0.5;
        var y = (e.clientY - box.top) / box.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * max).toFixed(2) + 'deg) rotateY(' + (x * max).toFixed(2) + 'deg)' + lift;
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- book: flip between front and back cover ---------- */
  var book3d = document.getElementById('book3d');
  var flipBtn = document.querySelector('.book-flip');
  if (book3d && flipBtn) {
    flipBtn.addEventListener('click', function () {
      var back = book3d.classList.toggle('flipped');
      flipBtn.setAttribute('aria-pressed', String(back));
      flipBtn.textContent = back ? 'See the front cover' : 'See the back cover';
    });
  }

  /* ---------- ADDIE tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  var fill = document.querySelector('.steps-fill');
  var stageCount = document.getElementById('stage-count');
  var autoBtn = document.querySelector('.autoplay');
  var current = 0;
  var timer = null;

  function selectTab(i, moveFocus) {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach(function (tab, n) {
      var on = n === current;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.classList.toggle('done', n < current);
      panels[n].hidden = !on;
    });
    if (fill) fill.style.width = ((current + 1) / tabs.length) * 100 + '%';
    if (stageCount) {
      stageCount.textContent = 'Stage ' + (current + 1) + ' of ' + tabs.length + ': ' + tabs[current].querySelector('.name').textContent;
    }
    if (moveFocus) tabs[current].focus();
  }

  function stopTour() {
    if (timer) { clearInterval(timer); timer = null; }
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', 'true');
      autoBtn.textContent = 'Play the tour';
    }
  }
  function startTour() {
    if (reduceMotion || timer) return;
    timer = setInterval(function () { selectTab(current + 1, false); }, 5000);
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', 'false');
      autoBtn.textContent = 'Pause the tour';
    }
  }

  if (tabs.length && panels.length === tabs.length) {
    tabs.forEach(function (tab, n) {
      tab.addEventListener('click', function () { stopTour(); selectTab(n, false); });
      tab.addEventListener('keydown', function (e) {
        var move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (move) { e.preventDefault(); stopTour(); selectTab(current + move, true); }
        if (e.key === 'Home') { e.preventDefault(); stopTour(); selectTab(0, true); }
        if (e.key === 'End') { e.preventDefault(); stopTour(); selectTab(tabs.length - 1, true); }
      });
    });
    if (autoBtn) {
      autoBtn.addEventListener('click', function () { if (timer) stopTour(); else startTour(); });
    }
    selectTab(0, false);
    // Only run the tour while the section is on screen.
    var processSection = document.getElementById('process');
    if (!reduceMotion && processSection && 'IntersectionObserver' in window) {
      var userStopped = false;
      if (autoBtn) autoBtn.addEventListener('click', function () { userStopped = !timer; });
      tabs.forEach(function (tab) { tab.addEventListener('click', function () { userStopped = true; }); });
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { if (!userStopped) startTour(); }
        else if (timer) { clearInterval(timer); timer = null; }
      }, { threshold: 0.3 }).observe(processSection);
    } else {
      stopTour();
    }
  }

  /* ---------- live GitHub feed ----------
     Lists the most recently pushed public repositories, newest first.
     Nothing to maintain: push to GitHub and it appears here. */
  var LANG_COLORS = {
    TypeScript: '#3178C6', JavaScript: '#F1E05A', Python: '#4B8BBE', HTML: '#E34C26',
    CSS: '#8A63D2', 'Jupyter Notebook': '#DA5B0B', Shell: '#89E051', Vue: '#41B883'
  };
  // Shown only if GitHub cannot be reached.
  var FALLBACK = [
    { name: 'remotion-whiteboard-toolkit', html_url: 'https://github.com/srisesha24/remotion-whiteboard-toolkit',
      description: 'Make narrated explainer videos from a text file: offline voice-over, music, captions and animation.',
      language: 'TypeScript', pushed_at: null, homepage: 'https://srisesha24.github.io/remotion-whiteboard-toolkit/showcase/' },
    { name: 'rag-chatbot-goodreads', html_url: 'https://github.com/srisesha24/rag-chatbot-goodreads',
      description: 'RAG-powered chatbot for Goodreads self-help books', language: 'Python', pushed_at: null, homepage: '' }
  ];

  function timeAgo(iso) {
    if (!iso) return '';
    var seconds = (new Date(iso).getTime() - Date.now()) / 1000;
    var units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    var rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    for (var i = 0; i < units.length; i++) {
      if (Math.abs(seconds) >= units[i][1]) return rtf.format(Math.round(seconds / units[i][1]), units[i][0]);
    }
    return 'just now';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function repoCard(repo, index) {
    var card = el('article', 'repo reveal' + (index === 0 && repo.pushed_at ? ' is-new' : ''));
    card.style.setProperty('--d', (index * 0.08).toFixed(2) + 's');

    var h3 = el('h3');
    var link = el('a', '', repo.name);
    link.href = repo.html_url;
    link.target = '_blank';
    link.rel = 'noopener';
    h3.appendChild(link);
    card.appendChild(h3);

    var desc = (repo.description || '').replace(/^["“]+|["”]+$/g, '');
    card.appendChild(el('p', '', desc || 'A new project. Description coming soon.'));

    var meta = el('div', 'repo-meta');
    if (repo.language) {
      var lang = el('span', 'lang');
      var dot = el('i');
      dot.style.background = LANG_COLORS[repo.language] || '#6C3BFF';
      lang.appendChild(dot);
      lang.appendChild(document.createTextNode(repo.language));
      meta.appendChild(lang);
    }
    if (repo.pushed_at) meta.appendChild(el('span', '', 'Updated ' + timeAgo(repo.pushed_at)));
    card.appendChild(meta);

    if (repo.homepage && /^https?:\/\//.test(repo.homepage)) {
      var demo = el('a', 'repo-demo', 'View live demo');
      demo.href = repo.homepage;
      demo.target = '_blank';
      demo.rel = 'noopener';
      card.appendChild(demo);
    }
    return card;
  }

  function renderRepos(repos, live) {
    var grid = document.getElementById('repo-grid');
    var status = document.getElementById('repo-status');
    if (!grid) return;
    grid.textContent = '';
    repos.forEach(function (repo, i) { grid.appendChild(repoCard(repo, i)); });
    if (status) {
      status.textContent = live
        ? 'Showing my ' + repos.length + ' most recently updated projects from GitHub.'
        : 'GitHub could not be reached just now, so this is a saved list of projects.';
    }
    watchReveals(grid);
    alignToHash();
  }

  function pickRepos(all) {
    var skip = [GITHUB_USER.toLowerCase(), GITHUB_USER.toLowerCase() + '.github.io'];
    return all
      .filter(function (r) {
        // Skip forks, archives, this site itself, and old repos that were never described.
        var stale = !r.description && Date.now() - new Date(r.pushed_at).getTime() > 365 * 24 * 3600 * 1000;
        return !r.fork && !r.archived && !stale && skip.indexOf(r.name.toLowerCase()) === -1;
      })
      .sort(function (a, b) { return new Date(b.pushed_at) - new Date(a.pushed_at); })
      .slice(0, MAX_REPOS);
  }

  function loadRepos() {
    if (!document.getElementById('repo-grid')) return;
    var cacheKey = 'gh-repos-' + GITHUB_USER;
    try {
      var cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.at < 10 * 60 * 1000) { renderRepos(cached.repos, true); return; }
    } catch (e) { /* ignore a bad cache */ }

    fetch('https://api.github.com/users/' + GITHUB_USER + '/repos?sort=pushed&per_page=50', {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(function (res) { if (!res.ok) throw new Error('GitHub replied ' + res.status); return res.json(); })
      .then(function (all) {
        var repos = pickRepos(all).map(function (r) {
          return { name: r.name, html_url: r.html_url, description: r.description, language: r.language, pushed_at: r.pushed_at, homepage: r.homepage };
        });
        if (!repos.length) throw new Error('No public repositories');
        try { sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), repos: repos })); } catch (e) { /* storage full or blocked */ }
        renderRepos(repos, true);
      })
      .catch(function () { renderRepos(FALLBACK, false); });
  }
  /* ---------- land on the right section for links such as #book ---------- */
  // Content that loads late (the project list, fonts) can move the page or cut
  // a smooth scroll short. Until the visitor scrolls themselves, keep jumping
  // straight to the section named in the address.
  var root = document.documentElement;
  var userMoved = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (type) {
    window.addEventListener(type, function () { userMoved = true; }, { passive: true });
  });
  window.addEventListener('hashchange', function () { userMoved = false; });

  function alignToHash() {
    if (userMoved || location.hash.length < 2) return;
    var target = null;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    if (!target) return;
    var wasSmooth = root.classList.contains('smooth');
    root.classList.remove('smooth');
    target.scrollIntoView();
    if (wasSmooth) root.classList.add('smooth');
  }

  alignToHash();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignToHash);
  window.addEventListener('load', function () {
    alignToHash();
    // Two frames later the jump has been painted, so smooth scrolling is safe.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { root.classList.add('smooth'); });
    });
  });

  loadRepos();

  /* ---------- footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
