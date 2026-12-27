// The guides are built into the HTML. JavaScript only selects a route.
(() => {
  const box = document.getElementById('wizard');
  const get = id => document.getElementById(id);
  const all = selector => [...box.querySelectorAll(selector)];
  const modes = all('[data-mode]').map(el => el.dataset.mode);
  const groups = all('[data-choices]');
  const hostModes = new Map(all('[data-host]').map(button =>
    [button.dataset.host, button.closest('[data-choices]').dataset.choices]
  ));

  // Build jump links from the headings so the index follows content edits.
  const wide = matchMedia('(min-width:1050px)');
  for (const list of all('ol.steps')) {
    const route = list.closest('[data-platform], [data-guide]').dataset;
    const frame = document.createElement('div');
    frame.className = 'stepFrame';
    const index = document.createElement('details');
    index.className = 'stepIndex';
    index.open = wide.matches;
    wide.addEventListener('change', () => { index.open = wide.matches; });
    const label = document.createElement('summary');
    label.textContent = 'Jump to a step';
    index.append(label);
    Array.from(list.children).forEach((item, i) => {
      if (!item.id) item.id = (route.platform || route.guide) + '-step-' + (i + 1);
      const link = document.createElement('a');
      link.href = '#' + item.id;
      const number = document.createElement('span');
      number.textContent = String(i + 1).padStart(2, '0');
      link.append(number, item.querySelector('strong').textContent);
      link.addEventListener('click', () => { if (!wide.matches) index.open = false; });
      index.append(link);
    });
    list.before(frame);
    frame.append(index, list);
  }

  function render(focus) {
    const params = new URLSearchParams(location.search);
    const requested = modes.find(key => key === params.get('mode'));
    const host = params.get('host');
    const owner = hostModes.get(host);
    // Keep v2 links to rented providers working under their new category.
    const mode = requested === 'server' && owner === 'rented' ? owner : requested;
    const group = groups.find(el => el.dataset.choices === mode);
    const askHost = Boolean(group && owner !== mode);
    const ready = Boolean(mode && !askHost);
    get('choices').hidden = ready;
    get('modes').hidden = Boolean(mode);
    groups.forEach(el => { el.hidden = !askHost || el !== group; });
    get('guides').hidden = !ready;
    get('guideNav').hidden = !ready;
    get('changeHost').hidden = !group;
    get('changeHost').textContent = mode === 'rented' ? 'Change provider' : 'Change OS';
    get('changeHost').onclick = () => select(mode);
    all('[data-guide]').forEach(el => { el.hidden = el.dataset.guide !== mode; });
    all('[data-platform]').forEach(el => { el.hidden = el.dataset.platform !== host; });
    if (focus) {
      box.querySelector('.guide:not([hidden]) > h3, [data-choices]:not([hidden]) h3, #modes:not([hidden]) h3').focus({preventScroll:true});
      get('setup').scrollIntoView({block:'start',behavior:'instant'});
    }
  }

  function select(mode,host) {
    const url = new URL(location.href);
    url.searchParams.delete('mode');
    url.searchParams.delete('host');
    if (mode) url.searchParams.set('mode',mode);
    if (host) url.searchParams.set('host',host);
    url.hash = 'setup';
    if (location.protocol === 'file:') {
      location.assign(url.href);
      return;
    }
    history.pushState(null,'',url);
    render(true);
  }
  all('[data-mode]').forEach(el => el.onclick = () => select(el.dataset.mode));
  all('[data-host]').forEach(el => el.onclick = () => select(hostModes.get(el.dataset.host),el.dataset.host));
  all('[data-reset]').forEach(el => el.onclick = () => select());
  addEventListener('popstate', () => render(location.hash === '#setup'));
  render(false);
  if (location.hash === '#initializing' && new URLSearchParams(location.search).get('mode') === 'coop') {
    get('initializing').scrollIntoView({block:'start', behavior:'instant'});
  }
})();
