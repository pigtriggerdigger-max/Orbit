(() => {
  const q = (selector) => document.querySelector(selector);
  const all = (selector) => document.querySelectorAll(selector);
  const frame = q('#browser-frame');
  const dock = q('#dock');
  const dockToggle = q('#dock-toggle');
  const tabList = q('#browser-tab-list');
  const create = (tag) => document.createElementNS('http://www.w3.org/1999/xhtml', tag);
  const history = [];
  let historyIndex = -1;
  let tabs = [{ id: 1, label: 'New tab', history: [], index: -1 }];
  let activeTab = 1;
  let nextTab = 2;

  function setDockHidden(hidden, savePreference = true) {
    dock.hidden = hidden;
    document.documentElement.classList.toggle('dock-hidden', hidden);
    dockToggle.textContent = hidden ? 'Show dock' : 'Hide dock';
    dockToggle.title = hidden ? 'Show the app dock' : 'Hide the app dock';
    if (savePreference && window.orbitPrefs) {
      window.orbitPrefs.dockHidden = hidden;
      window.orbitSave?.();
    }
  }
  dockToggle.onclick = () => setDockHidden(!dock.hidden);
  setDockHidden(window.orbitPrefs?.dockHidden === true, false);

  function updateNavigation() {
    q('#browser-back').disabled = historyIndex <= 0;
    q('#browser-forward').disabled = historyIndex >= history.length - 1;
  }

  function isLocalRelay() {
    return (['127.0.0.1', 'localhost'].includes(location.hostname) && ['4180','4182'].includes(location.port)) || (location.protocol === 'https:' && location.hostname.endsWith('.trycloudflare.com'));
  }

  function normalizeAddress(value) {
    const input = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(input);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
      throw new Error('Use a standard HTTPS website address.');
    }
    return url;
  }

  function rememberTab() {
    const tab = tabs.find((item) => item.id === activeTab);
    if (tab) {
      tab.history = [...history];
      tab.index = historyIndex;
    }
  }

  function setTabLabel(urlText) {
    const tab = tabs.find((item) => item.id === activeTab);
    if (!tab) return;
    try { tab.label = new URL(urlText).hostname; } catch { tab.label = 'Website'; }
  }

  function drawTabs() {
    tabList.replaceChildren();
    for (const tab of tabs) {
      const item = create('div');
      item.setAttribute('class', `browser-tab${tab.id === activeTab ? ' active' : ''}`);
      item.setAttribute('style', 'display:flex;flex:0 0 170px;width:170px;min-width:170px;max-width:170px;align-items:center;');
      const select = create('button');
      select.setAttribute('type', 'button');
      select.setAttribute('role', 'tab');
      select.setAttribute('aria-selected', String(tab.id === activeTab));
      select.textContent = tab.label;
      select.setAttribute('style', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;');
      select.onclick = () => selectTab(tab.id);
      const close = create('button');
      close.setAttribute('type', 'button');
      close.setAttribute('class', 'tab-close');
      close.textContent = '×';
      close.setAttribute('aria-label', `Close ${tab.label}`);
      close.onclick = () => closeTab(tab.id);
      item.append(select, close);
      tabList.append(item);
    }
    const active = tabList.querySelector('.browser-tab.active');
    if (active && typeof active.scrollIntoView === 'function') active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function drawBookmarks() {
    const list = q('#bookmark-list');
    list.replaceChildren();
    const bookmarks = Array.isArray(window.orbitPrefs?.bookmarks) ? window.orbitPrefs.bookmarks : [];
    bookmarks.forEach((url, index) => {
      const item = create('span');
      item.setAttribute('class', 'bookmark-item');
      const link = create('button');
      link.setAttribute('type', 'button');
      try { link.textContent = new URL(url).hostname; } catch { return; }
      link.title = url;
      link.onclick = () => navigate(url);
      const remove = create('button');
      remove.setAttribute('type', 'button');
      remove.textContent = '×';
      remove.setAttribute('class', 'bookmark-remove');
      remove.setAttribute('aria-label', `Remove bookmark ${link.textContent}`);
      remove.onclick = () => {
        const next = [...bookmarks];
        next.splice(index, 1);
        window.orbitPrefs.bookmarks = next;
        window.orbitSave?.();
        drawBookmarks();
      };
      item.append(link, remove);
      list.append(item);
    });
  }

  function browse(value, add = true) {
    let url;
    try { url = normalizeAddress(value); }
    catch (error) {
      q('#browser-status').textContent = error.message || 'Enter a valid HTTPS website address.';
      return;
    }
    if (!isLocalRelay()) {
      q('#browser-start').hidden = false;
      frame.hidden = true;
      if (typeof ORBIT_BROWSER_SERVICE === 'undefined' || !ORBIT_BROWSER_SERVICE) {
        q('#browser-status').textContent = 'No browser backend is configured for this build.';
        return;
      }
      const service = new URL('browser-view.html', ORBIT_BROWSER_SERVICE);
      service.searchParams.set('url', url.href);
      window.open(service.href, '_blank', 'noopener,noreferrer');
      q('#browser-status').textContent = 'Opened the proxy in a separate tab. Device and network filtering still applies.';
      const start = q('#browser-start');
      start.replaceChildren();
      const title = create('h1');
      title.textContent = 'Browser opens separately';
      const explanation = create('p');
      explanation.textContent = 'The proxy needs its own server and browser headers. If the new tab did not open, use the link below.';
      const link = create('a');
      link.href = service.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open proxy browser';
      start.append(title, explanation, link);
      return;
    }
    if (add) {
      history.splice(historyIndex + 1);
      history.push(url.href);
      historyIndex = history.length - 1;
    }
    q('#browser-start').hidden = true;
    frame.hidden = false;
    q('#browser-address').value = url.href;
    setTabLabel(url.href);
    frame.removeAttribute('sandbox');
    frame.setAttribute('allow','cross-origin-isolated; fullscreen; autoplay; encrypted-media');
    const browserOrigin=location.port==='4180'?'http://127.0.0.1:4182':location.origin;
    frame.src = `${browserOrigin}/browser-view.html?url=${encodeURIComponent(url.href)}&parent=${encodeURIComponent(location.origin)}`;
    q('#browser-status').textContent = `Opening ${url.hostname}…`;
    updateNavigation();
    rememberTab();
    drawTabs();
  }

  function navigate(value) {
    const text = value.trim();
    if (!text) return;
    const isAddress = /^https?:\/\//i.test(text) || (!/\s/.test(text) && text.includes('.'));
    const target = isAddress ? text : `https://www.google.com/search?q=${encodeURIComponent(text)}`;
    browse(target);
  }

  function syncLoadedPage() {
    try {
      const loaded = new URL(frame.contentWindow.location.href);
      if (loaded.origin !== location.origin || loaded.pathname !== '/browse') return;
      const target = loaded.searchParams.get('url');
      if (target && loaded.searchParams.get('image') !== '1') {
        if (history[historyIndex] !== target) {
          history.splice(historyIndex + 1);
          history.push(target);
          historyIndex = history.length - 1;
        }
        q('#browser-address').value = target;
        setTabLabel(target);
        rememberTab();
        drawTabs();
      }
      const error = frame.contentDocument.querySelector('[data-preview-error]');
      q('#browser-status').textContent = error
        ? error.textContent
        : `Preview loaded · ${new URL(target || location.href).hostname}`;
      updateNavigation();
    } catch {
      q('#browser-status').textContent = 'The preview could not read this response. Try Reload.';
    }
  }

  function browserHome() {
    frame.removeAttribute('src');
    frame.hidden = true;
    q('#browser-start').hidden = false;
    q('#browser-address').value = '';
    q('#browser-status').textContent = 'Ready';
    updateNavigation();
  }

  function selectTab(id) {
    rememberTab();
    activeTab = id;
    const tab = tabs.find((item) => item.id === id);
    history.splice(0, history.length, ...tab.history);
    historyIndex = tab.index;
    if (historyIndex >= 0) browse(history[historyIndex], false);
    else browserHome();
    drawTabs();
  }

  function newTab() {
    rememberTab();
    const id = nextTab++;
    const tab = { id, label: `New tab ${id}`, history: [], index: -1 };
    tabs.push(tab);
    selectTab(tab.id);
    q('#browser-address').focus();
  }

  function closeTab(id) {
    if (tabs.length === 1) {
      tabs[0] = { id: nextTab++, label: 'New tab', history: [], index: -1 };
      activeTab = tabs[0].id;
      history.length = 0;
      historyIndex = -1;
      browserHome();
      drawTabs();
      return;
    }
    const index = tabs.findIndex((item) => item.id === id);
    tabs.splice(index, 1);
    if (activeTab === id) {
      activeTab = -1;
      selectTab(tabs[Math.min(index, tabs.length - 1)].id);
    } else drawTabs();
  }

  q('#browser-address-form').onsubmit = (event) => {
    event.preventDefault();
    navigate(q('#browser-address').value);
  };
  q('#browser-back').onclick = () => {
    if (historyIndex > 0) browse(history[--historyIndex], false);
  };
  q('#browser-forward').onclick = () => {
    if (historyIndex < history.length - 1) browse(history[++historyIndex], false);
  };
  q('#browser-reload').onclick = () => {
    if (historyIndex >= 0) browse(history[historyIndex], false);
  };
  q('#browser-home').onclick = () => {
    history.length = 0;
    historyIndex = -1;
    const tab = tabs.find((item) => item.id === activeTab);
    tab.label = 'New tab';
    rememberTab();
    browserHome();
    drawTabs();
  };
  q('#browser-new-tab').onclick = newTab;
  q('#bookmark-page').onclick = () => {
    const url = q('#browser-address').value;
    try { normalizeAddress(url); }
    catch {
      q('#browser-status').textContent = 'Open an HTTPS website before bookmarking it.';
      return;
    }
    const bookmarks = Array.isArray(window.orbitPrefs?.bookmarks) ? [...window.orbitPrefs.bookmarks] : [];
    if (!bookmarks.includes(url)) {
      bookmarks.push(url);
      window.orbitPrefs.bookmarks = bookmarks;
      window.orbitSave?.();
      drawBookmarks();
    }
    q('#browser-status').textContent = 'Bookmark saved on this device.';
  };
  window.addEventListener('message', event => {
    if(!['http://127.0.0.1:4182',location.origin].includes(event.origin) || event.source !== frame.contentWindow) return;
    if(event.data?.type === 'orbit-browser-ready') q('#browser-status').textContent = 'Connected · '+new URL(event.data.url).hostname;
    if(event.data?.type === 'orbit-browser-error') q('#browser-status').textContent = 'Connection failed: '+event.data.message;
  });
  tabList.addEventListener('wheel', (event) => {
    if (event.deltaY && tabList.scrollWidth > tabList.clientWidth) {
      event.preventDefault();
      tabList.scrollLeft += event.deltaY;
    }
  }, { passive: false });
  document.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === 't') {
      event.preventDefault();
      if (q('#browser').hidden) q('[data-open="browser"]').click();
      newTab();
      return;
    }
    if (q('#browser').hidden) return;
    if (key === 'l') { event.preventDefault(); q('#browser-address').focus(); q('#browser-address').select(); }
    if (key === 'w') { event.preventDefault(); closeTab(activeTab); }
    if (key === 'tab') {
      event.preventDefault();
      const position = tabs.findIndex((tab) => tab.id === activeTab);
      const step = event.shiftKey ? -1 : 1;
      selectTab(tabs[(position + step + tabs.length) % tabs.length].id);
    }
  });
  drawTabs();
  drawBookmarks();
})();
