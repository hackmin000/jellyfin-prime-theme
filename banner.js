/*
 * Prime Look — banner de sugestões para a home do Jellyfin (web client).
 * Os estilos (.pv-*) ficam em theme.css. Sem dependências.
 * Cole este arquivo no plugin de JS (ou aponte para a URL do repositório).
 */
(() => {
  'use strict';
  if (window.__pvHeroLoaded) return;
  window.__pvHeroLoaded = true;

  // ===== Configuração =====
  const CONFIG = {
    source: 'random',        // 'random' (aleatório) | 'latest' (recém-adicionados) | 'rated' (mais bem avaliados)
    types: 'Movie,Series',   // tipos de item
    limit: 8,                // quantidade de slides
    intervalMs: 8000,        // tempo de cada slide
    cacheMinutes: 15,        // por quanto tempo reaproveitar a lista
    text: {
      watch: 'Assista agora', more: 'Mais informações', fav: 'Adicionar aos favoritos', unfav: 'Remover dos favoritos',
      lib: 'Na sua biblioteca', prev: 'Anterior', next: 'Próximo', label: 'Sugestões para você'
    }
  };

  // Ícones estáticos (Material), sem dados externos
  const ICON = {
    play: 'M8 5v14l11-7z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
    check: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z'
  };
  const svg = d => {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', d);    s.appendChild(p);
    return s;
  };

  const SORT = {
    random: { SortBy: 'Random' },
    latest: { SortBy: 'DateCreated', SortOrder: 'Descending' },
    rated: { SortBy: 'CommunityRating', SortOrder: 'Descending' }
  };

  let cache = { at: 0, items: [] };
  let building = false;

  const api = () => window.ApiClient;
  const h = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };

  async function loadItems() {
    if (cache.items.length && Date.now() - cache.at < CONFIG.cacheMinutes * 60000) return cache.items;
    const c = api();
    const res = await c.getItems(c.getCurrentUserId(), Object.assign({
      IncludeItemTypes: CONFIG.types,
      Recursive: true,
      Limit: CONFIG.limit * 4,
      ImageTypes: 'Backdrop',
      EnableImageTypes: 'Backdrop,Logo',
      ImageTypeLimit: 1,
      Fields: 'Overview,Genres,CommunityRating,OfficialRating,ProductionYear'
    }, SORT[CONFIG.source] || SORT.random));
    const items = (res.Items || [])
      .filter(i => i.BackdropImageTags && i.BackdropImageTags.length && i.Overview)
      .slice(0, CONFIG.limit);
    cache = { at: Date.now(), items };
    return items;
  }

  const detailsHref = item => `#/details?id=${item.Id}&serverId=${item.ServerId || api().serverId()}`;

  function slide(item, idx) {
    const c = api();
    const s = h('article', 'pv-slide' + (idx === 0 ? ' is-active' : ''));
    s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', `${idx + 1}`);

    const bg = h('div', 'pv-bg');
    bg.style.backgroundImage = `url("${c.getImageUrl(item.Id, { type: 'Backdrop', maxWidth: 1920, quality: 80, tag: item.BackdropImageTags[0] })}")`;
    s.appendChild(bg);

    const box = h('div', 'pv-content');
    if (item.ImageTags && item.ImageTags.Logo) {
      const logo = h('img', 'pv-logo');
      logo.alt = item.Name;
      logo.src = c.getImageUrl(item.Id, { type: 'Logo', maxWidth: 600, tag: item.ImageTags.Logo });
      logo.onerror = () => logo.replaceWith(h('h2', 'pv-title', item.Name));
      box.appendChild(logo);
    } else {
      box.appendChild(h('h2', 'pv-title', item.Name));
    }

    const meta = h('div', 'pv-meta');
    if (item.CommunityRating) meta.appendChild(h('span', 'pv-star', `★ ${item.CommunityRating.toFixed(1)}`));
    if (item.ProductionYear) meta.appendChild(h('span', 'pv-dim', String(item.ProductionYear)));
    if (item.Genres && item.Genres.length) meta.appendChild(h('span', 'pv-dim', item.Genres.slice(0, 3).join(' • ')));
    box.appendChild(meta);

    box.appendChild(h('p', 'pv-overview', item.Overview));

    const href = detailsHref(item);
    const actions = h('div', 'pv-actions');

    const watch = h('a', 'pv-btn pv-btn-primary');
    watch.href = href;
    watch.append(svg(ICON.play), document.createTextNode(CONFIG.text.watch));

    // "+" = favoritar no Jellyfin (aparece em "Favoritos")
    const fav = h('button', 'pv-icon-btn');
    fav.type = 'button';
    const paintFav = on => {
      fav.classList.toggle('is-on', on);
      fav.replaceChildren(svg(on ? ICON.check : ICON.plus));
      const label = on ? CONFIG.text.unfav : CONFIG.text.fav;
      fav.setAttribute('aria-label', label);
      fav.title = label;
    };
    let isFav = !!(item.UserData && item.UserData.IsFavorite);
    paintFav(isFav);
    fav.addEventListener('click', async () => {
      try {
        await c.updateFavoriteStatus(c.getCurrentUserId(), item.Id, !isFav);
        isFav = !isFav;
        paintFav(isFav);
      } catch (e) {
        console.warn('[Prime Look] não foi possível favoritar:', e);
      }
    });

    const info = h('a', 'pv-icon-btn');
    info.href = href;
    info.setAttribute('aria-label', CONFIG.text.more);
    info.title = CONFIG.text.more;
    info.appendChild(svg(ICON.info));

    actions.append(watch, fav, info);
    box.appendChild(actions);

    const lib = h('div', 'pv-lib');
    lib.append(svg(ICON.check), document.createTextNode(CONFIG.text.lib));
    box.appendChild(lib);

    s.appendChild(box);
    if (item.OfficialRating) s.appendChild(h('span', 'pv-age', item.OfficialRating));
    return s;
  }

  function build(items) {
    const hero = h('section', 'pv-hero');
    hero.setAttribute('aria-roledescription', 'carousel');
    hero.setAttribute('aria-label', CONFIG.text.label);

    const slides = items.map(slide);
    slides.forEach(s => hero.appendChild(s));

    const dots = h('div', 'pv-dots');
    const dotEls = items.map((_, i) => {
      const d = h('button', 'pv-dot' + (i === 0 ? ' is-active' : ''));
      d.type = 'button';
      d.setAttribute('aria-label', `Slide ${i + 1}`);
      d.addEventListener('click', () => go(i, true));
      dots.appendChild(d);
      return d;
    });
    hero.appendChild(dots);

    const prev = h('button', 'pv-arrow pv-prev', '‹');
    const next = h('button', 'pv-arrow pv-next', '›');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', CONFIG.text.prev);
    next.setAttribute('aria-label', CONFIG.text.next);
    prev.addEventListener('click', () => go(cur - 1, true));
    next.addEventListener('click', () => go(cur + 1, true));
    hero.append(prev, next);

    let cur = 0;
    let timer = 0;
    let paused = false;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function go(i, user) {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === cur));
      dotEls.forEach((d, k) => d.classList.toggle('is-active', k === cur));
      if (user) schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (reduce || slides.length < 2) return;
      timer = setTimeout(() => {
        // só avança se o banner está visível e o usuário não está sobre ele
        if (!hero.isConnected) return;
        if (!paused && !document.hidden && hero.offsetParent !== null) go(cur + 1);
        schedule();
      }, CONFIG.intervalMs);
    }
    hero.addEventListener('mouseenter', () => { paused = true; });
    hero.addEventListener('mouseleave', () => { paused = false; });
    hero.addEventListener('focusin', () => { paused = true; });
    hero.addEventListener('focusout', () => { paused = false; });
    schedule();
    return hero;
  }

  async function ensure() {
    if (building || !api() || !api().getCurrentUserId || !api().getCurrentUserId()) return;
    const home = document.querySelector('#homeTab');
    if (!home || home.querySelector('.pv-hero')) return;
    building = true;
    try {
      const items = await loadItems();
      if (!items.length || home.querySelector('.pv-hero')) return;
      home.insertBefore(build(items), home.firstChild);
    } catch (e) {
      console.warn('[Prime Look] banner indisponível:', e);
    } finally {
      building = false;
    }
  }

  // O Jellyfin troca páginas sem recarregar: reage a viewshow e, por segurança, a mudanças no DOM.
  document.addEventListener('viewshow', ensure);
  window.addEventListener('hashchange', () => setTimeout(ensure, 150));
  let debounce = 0;
  new MutationObserver(() => {
    clearTimeout(debounce);
    debounce = setTimeout(ensure, 200);
  }).observe(document.body, { childList: true, subtree: true });
  ensure();
    // Favicon personalizado: o Jellyfin tem um <link rel="icon"> fixo no HTML; aqui ele é trocado.
  const FAVICON = 'https://cdn.jsdelivr.net/gh/hackmin000/jellyfin-prime-theme@76fe6155ed83fc157ebbe994c4a045831383d43f/favicon-luflix.gif';
  function setFavicon() {
    document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach(l => l.remove());
    const l = document.createElement('link');
    l.rel = 'icon';
    l.type = 'image/png';
    l.href = FAVICON;
    document.head.appendChild(l);
  }
  setFavicon();
  document.addEventListener('viewshow', () => {
    if (!document.querySelector('link[rel~="icon"][href="' + FAVICON + '"]')) setFavicon();
  });
  
})();
