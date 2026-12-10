(() => {
  const settings = document.currentScript;
  const token = '';
  const preview = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const publicSite = location.origin === 'https://cyphershiplabs.com';
  if (!preview && (!publicSite || !token)) return;

  const fr = document.documentElement.lang === 'fr';
  const preferences = fr ? '/fr/legal.html#analytics-preferences' : '/legal.html#analytics-preferences';
  const storageKey = 'cyphership-audience-v1';
  const validity = 180 * 24 * 60 * 60 * 1000;
  const labels = fr
    ? {
        title: 'Mesure d’audience',
        intro: 'Avec votre accord, nous mesurons la fréquentation et les performances du site sans cookies.',
        allow: 'Accepter',
        deny: 'Refuser',
        change: 'Préférences de confidentialité',
        accepted: 'La mesure d’audience est autorisée.',
        refused: 'La mesure d’audience est désactivée.',
        unavailable: 'Votre navigateur ne permet pas de mémoriser ce choix. La mesure reste désactivée.',
      }
    : {
        title: 'Website analytics',
        intro: 'With your permission, we measure website traffic and performance without cookies.',
        allow: 'Accept',
        deny: 'Decline',
        change: 'Privacy preferences',
        accepted: 'Website analytics is enabled.',
        refused: 'Website analytics is disabled.',
        unavailable: 'Your browser could not save your choice. Analytics remains disabled.',
      };

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.until > Date.now() && ['accepted', 'refused'].includes(saved.choice)) return saved.choice;
    } catch {
      return null;
    }
    return null;
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ choice, until: Date.now() + validity }));
      return readChoice() === choice;
    } catch {
      return false;
    }
  }

  function loadBeacon() {
    if (!publicSite || !token || document.querySelector('form, #cyphership-audience-beacon')) return;
    const beacon = document.createElement('script');
    beacon.id = 'cyphership-audience-beacon';
    beacon.type = 'module';
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.dataset.cfBeacon = JSON.stringify({ token });
    document.head.append(beacon);
  }

  function addButtons(container, select) {
    const actions = document.createElement('div');
    actions.className = 'audience-actions';
    for (const [choice, label] of [['refused', labels.deny], ['accepted', labels.allow]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => select(choice));
      actions.append(button);
    }
    container.append(actions);
  }

  const choice = readChoice();
  if (settings.hasAttribute('data-preferences-only')) {
    const controls = document.querySelector('#analytics-controls');
    const status = document.querySelector('#analytics-status');
    status.textContent = choice === 'accepted' ? labels.accepted : labels.refused;
    addButtons(controls, (selected) => {
      status.textContent = saveChoice(selected) ? labels[selected] : labels.unavailable;
    });
    return;
  }

  if (document.querySelector('form')) return;

  const footer = document.querySelector('.footer-links, .links-footer');
  if (footer) {
    const link = document.createElement('a');
    link.href = preferences;
    link.textContent = labels.change;
    footer.append(link);
  }
  if (choice === 'accepted') loadBeacon();
  if (choice) return;

  const notice = document.createElement('section');
  notice.className = 'audience-notice';
  notice.setAttribute('aria-labelledby', 'audience-notice-title');
  const title = document.createElement('h2');
  title.id = 'audience-notice-title';
  title.textContent = labels.title;
  const intro = document.createElement('p');
  intro.textContent = labels.intro;
  notice.append(title, intro);
  addButtons(notice, (selected) => {
    const saved = saveChoice(selected);
    if (selected === 'accepted' && saved) loadBeacon();
    if (saved || selected === 'refused') {
      notice.remove();
      return;
    }
    intro.textContent = labels.unavailable;
    intro.setAttribute('role', 'status');
  });
  const details = document.createElement('a');
  details.href = preferences;
  details.textContent = labels.change;
  notice.append(details);
  document.body.append(notice);
})();
