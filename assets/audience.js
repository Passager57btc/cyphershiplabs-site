(() => {
  const settings = document.currentScript;
  const token = '248744d7959f4027bbc3dbdea11961b7';
  const key = 'cyphership-audience-opt-out';
  const publicSite = location.origin === 'https://cyphershiplabs.com';
  const preview = ['127.0.0.1', 'localhost'].includes(location.hostname);
  if (!preview && (!publicSite || !token)) return;

  function optedOut() {
    try {
      return localStorage.getItem(key) === '1';
    } catch {
      return true;
    }
  }

  if (settings.hasAttribute('data-preferences-only')) {
    const fr = document.documentElement.lang === 'fr';
    const button = document.querySelector('#analytics-choice');
    const status = document.querySelector('#analytics-status');
    const update = () => {
      const stopped = optedOut();
      button.textContent = stopped
        ? (fr ? 'Compter de nouveau mes visites' : 'Count my visits again')
        : (fr ? 'Ne pas compter mes visites' : 'Do not count my visits');
      status.textContent = stopped
        ? (fr ? 'Vos visites ne sont pas comptées dans ce navigateur.' : 'Your visits are not counted in this browser.')
        : '';
    };
    button.addEventListener('click', () => {
      try {
        if (optedOut()) localStorage.removeItem(key);
        else localStorage.setItem(key, '1');
        update();
      } catch {
        status.textContent = fr
          ? 'Impossible d’enregistrer votre choix dans ce navigateur.'
          : 'Your choice could not be saved in this browser.';
      }
    });
    button.hidden = false;
    update();
    return;
  }

  if (!publicSite || !token || location.search || optedOut() || document.querySelector('form, #cyphership-audience-beacon')) return;

  // Recheck the choice before reusing a measured page from the back-forward cache.
  window.addEventListener('pageshow', event => {
    if (event.persisted && optedOut()) location.reload();
  });

  const beacon = document.createElement('script');
  beacon.id = 'cyphership-audience-beacon';
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({ token, spa: false });
  document.head.append(beacon);
})();
