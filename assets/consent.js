(() => {
  const config = window.ANDY || {};
  const analyticsId = /^G-[A-Z0-9]+$/.test(config.googleAnalyticsId) ? config.googleAnalyticsId : '';
  const tagManagerId = /^GTM-[A-Z0-9]+$/.test(config.googleTagManagerId) ? config.googleTagManagerId : '';
  const clarityId = /^[a-z0-9]+$/.test(config.clarityProjectId || '') ? config.clarityProjectId : '';
  const storageKey = 'andy-consent-v2';
  const maxAge = 180 * 24 * 60 * 60 * 1000;
  const denied = {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  };

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', denied);

  if (!analyticsId && !tagManagerId && !clarityId) return;
  const preferenceLinks = [...document.querySelectorAll('[data-consent-preferences]')];
  const panel = document.createElement('section');
  panel.className = 'consent-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'consent-title');
  panel.innerHTML = `
    <div class="wrap">
      <h2 id="consent-title" tabindex="-1">Privacidade e cookies</h2>
      <p>Com sua autorização, usamos ferramentas de análise para medir visitas e entender como o site é usado.</p>
      <p><a data-consent-policy>Política de privacidade</a></p>
      <div class="consent-actions">
        <button type="button" data-consent-choice="accepted">Aceitar análise</button>
        <button type="button" data-consent-choice="rejected">Recusar análise</button>
      </div>
      <p data-consent-reload hidden>Ao revogar a análise, a página será recarregada.</p>
    </div>`;
  panel.querySelector('[data-consent-policy]').href = new URL(
    'privacidade/', new URL(document.body.dataset.root || './', location.href)
  );
  document.body.append(panel);

  let analyticsStarted = false;
  let openedBy;

  function storedChoice(value) {
    try {
      const record = JSON.parse(value);
      if (Date.now() - record?.date < maxAge && ['accepted', 'rejected'].includes(record?.choice)) {
        return record.choice;
      }
    } catch {}
    return null;
  }

  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  function applyChoice(choice) {
    const granted = choice === 'accepted';
    window.gtag('consent', 'update', { ...denied, analytics_storage: granted ? 'granted' : 'denied' });
    if (analyticsId) window['ga-disable-' + analyticsId] = !granted;

    if (!granted && analyticsStarted) {
      if (clarityId) window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      document.cookie.split(';').forEach(cookie => {
        const name = cookie.split('=', 1)[0].trim();
        if (!/^(_ga(?:_.*)?|_gid|_gat(?:_.*)?|_clck|_clsk)$/.test(name)) return;
        document.cookie = name + '=; Max-Age=0; Path=/';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
      });
      location.reload();
      return;
    }

    if (!granted || analyticsStarted) return;
    analyticsStarted = true;
    window.gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
    if (tagManagerId) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      loadScript('https://www.googletagmanager.com/gtm.js?id=' + tagManagerId);
    } else if (analyticsId) {
      window.gtag('js', new Date());
      window.gtag('config', analyticsId);
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + analyticsId);
    }
    if (clarityId) {
      window.clarity = window.clarity || function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
      loadScript('https://www.clarity.ms/tag/' + clarityId);
    }
  }

  let choice = null;
  try { choice = storedChoice(localStorage.getItem(storageKey)); } catch {}
  panel.hidden = !!choice;
  if (choice) applyChoice(choice);

  for (const link of preferenceLinks) {
    link.hidden = false;
    link.addEventListener('click', () => {
      openedBy = link;
      panel.querySelector('[data-consent-reload]').hidden = !analyticsStarted;
      panel.hidden = false;
      panel.querySelector('#consent-title').focus();
    });
  }

  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-consent-choice]');
    if (!button) return;
    choice = button.dataset.consentChoice;
    try { localStorage.setItem(storageKey, JSON.stringify({ choice, date: Date.now() })); } catch {}
    panel.hidden = true;
    openedBy?.focus();
    applyChoice(choice);
  });

  window.addEventListener('storage', event => {
    if (event.key !== storageKey) return;
    const nextChoice = storedChoice(event.newValue);
    if (nextChoice === choice) return;
    choice = nextChoice;
    panel.hidden = !!choice;
    applyChoice(choice);
  });
})();
