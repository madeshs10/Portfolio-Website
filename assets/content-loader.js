/*==================== CMS CONTENT LOADER ====================*/
/* Loads content from /content/*.json files and injects into DOM.
   Falls back silently to hardcoded HTML if fetch fails (offline / first deploy). */

(async function loadPortfolioContent() {
  const CACHE_KEY = 'portfolio_content_v1';
  const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  // ── Helpers ─────────────────────────────────────────────────
  function setEl(selector, value) {
    document.querySelectorAll(`[data-content="${selector}"]`).forEach(el => {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.value = value;
      } else {
        el.textContent = value;
      }
    });
  }

  async function fetchJSON(path) {
    const res = await fetch(path + '?v=' + Date.now());
    if (!res.ok) throw new Error(`Failed to fetch ${path}`);
    return res.json();
  }

  // ── Cache helpers ────────────────────────────────────────────
  function saveCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
    } catch (_) {}
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const { ts, data } = JSON.parse(raw);
      if (Date.now() - ts < CACHE_TTL) return data;
    } catch (_) {}
    return null;
  }

  // ── Apply content to DOM ─────────────────────────────────────
  function applyContent(all) {
    const { home, about, skills, contact, projects } = all;

    // Home
    if (home) {
      setEl('home.eyebrow', home.eyebrow || '');
      setEl('home.name', home.name || '');
      setEl('home.description', home.description || '');
      // Update typewriter roles if ptj.js already ran
      if (home.roles && Array.isArray(home.roles) && window._setTypewriterRoles) {
        window._setTypewriterRoles(home.roles);
      } else if (home.roles) {
        // Store for ptj.js to pick up if it runs after
        window._cmsRoles = home.roles;
      }
    }

    // About
    if (about) {
      setEl('about.bio', about.bio || '');
      setEl('about.cgpa', about.cgpa || '');
      setEl('about.projects', about.projects || '');
      setEl('about.publications', about.publications || '');
      setEl('about.cgpa_badge', about.cgpa_badge || '');
      setEl('about.grad_badge', about.grad_badge || '');
    }

    // Skills — rebuild skill bars dynamically
    if (skills) {
      const categoryMap = {
        programming: 'Programming Languages',
        itconstructs: 'IT Constructs',
        technologies: 'Technologies',
        webdev: 'Web Development'
      };
      const cards = document.querySelectorAll('.skills__card');
      cards.forEach(card => {
        const titleEl = card.querySelector('.skills__title');
        if (!titleEl) return;
        const cardTitle = titleEl.textContent.trim();
        const catKey = Object.keys(categoryMap).find(k => categoryMap[k] === cardTitle);
        if (!catKey || !skills[catKey]) return;

        const list = card.querySelector('.skills__list');
        if (!list) return;
        list.innerHTML = skills[catKey].map(skill => `
          <div class="skills__data">
            <div class="skills__item-top">
              <span class="skills__name">${skill.name}</span>
              <span class="skills__percentage-label">${skill.percent}</span>
            </div>
            <div class="skills__bar-bg">
              <span class="skills__bar-fill" data-width="${skill.percent}"></span>
            </div>
          </div>
        `).join('');
      });
    }

    // Contact
    if (contact) {
      setEl('contact.phone', contact.phone || '');
      setEl('contact.email', contact.email || '');
      setEl('contact.location', contact.location || '');
      setEl('contact.intro', contact.intro || '');
    }

    // Projects — rebuild the portfolio grid dynamically
    if (projects && projects.list && Array.isArray(projects.list)) {
      const grid = document.querySelector('.portfolio__grid');
      if (grid) {
        grid.innerHTML = projects.list.map((p, i) => {
          const delay = ((i % 3) + 1);
          const isLast = i === projects.list.length - 1 && projects.list.length % 2 !== 0;
          const wideStyle = isLast ? 'style="grid-column: 1 / -1; max-width: 520px; margin: 0 auto;"' : '';

          const githubBtn = p.github ? `
            <a href="${p.github}" target="_blank" class="button button--ghost button--small">
              GitHub <i class="uil uil-github-alt button__icon"></i>
            </a>` : '';

          const liveBtn = p.live ? `
            <a href="${p.live}" target="_blank" class="button button--small">
              Live <i class="uil uil-external-link-alt button__icon"></i>
            </a>` : '';

          const paperBtn = p.paper ? `
            <a href="${p.paper}" target="_blank" class="button button--small">
              Research Paper <i class="uil uil-external-link-alt button__icon"></i>
            </a>` : '';

          return `
            <div class="portfolio__card reveal delay-${delay}" ${wideStyle}>
              <div class="portfolio__img-wrap">
                <img src="${p.image}" alt="${p.alt}" class="portfolio__img" />
                <div class="portfolio__img-overlay">
                  <span class="portfolio__overlay-text">${p.overlay || 'View Project'}</span>
                </div>
              </div>
              <div class="portfolio__body">
                <span class="portfolio__tag">${p.tags}</span>
                <h3 class="portfolio__title">${p.title}</h3>
                <p class="portfolio__description">${p.description}</p>
                <div class="portfolio__links">
                  ${githubBtn}${liveBtn}${paperBtn}
                </div>
              </div>
            </div>`;
        }).join('');

        // Re-observe new cards for scroll reveal
        if (window.revealObserver) {
          document.querySelectorAll('.portfolio__card').forEach(el => {
            window.revealObserver.observe(el);
          });
        }
      }
    }
  }

  // ── Main fetch logic ─────────────────────────────────────────
  try {
    // Try cache first (instant render on repeat visits)
    const cached = loadCache();
    if (cached) applyContent(cached);

    // Always fetch fresh data in background
    const [home, about, skills, contact, projects] = await Promise.all([
      fetchJSON('content/home.json'),
      fetchJSON('content/about.json'),
      fetchJSON('content/skills.json'),
      fetchJSON('content/contact.json'),
      fetchJSON('content/projects.json')
    ]);

    const fresh = { home, about, skills, contact, projects };
    saveCache(fresh);
    applyContent(fresh);

  } catch (err) {
    // Silently fall back to hardcoded HTML — site still works perfectly
    console.info('[CMS] Content files not loaded, using HTML defaults.', err.message);
  }
})();
