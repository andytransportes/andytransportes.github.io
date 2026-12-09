(() => {
  const config = window.ANDY || {};
  const analyticsId = /^G-[A-Z0-9]+$/.test(config.googleAnalyticsId) ? config.googleAnalyticsId : '';
  const tagManagerId = /^GTM-[A-Z0-9]+$/.test(config.googleTagManagerId) ? config.googleTagManagerId : '';
  const clarityId = /^[a-z0-9]+$/.test(config.clarityProjectId || '') ? config.clarityProjectId : '';
  const storageKey = 'andy-consent-v2';
  const advertisingKey = 'andy-advertising-consent-v1';
  const hasAnalytics = Boolean(analyticsId || tagManagerId || clarityId);
  const hasAdvertising = Boolean(document.querySelector('[data-site-ad]'))
    && /^ca-pub-[0-9]+$/.test(config.adSenseClient || '')
    && /^[0-9]+$/.test(config.adSenseSlot || '');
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

  if (!hasAnalytics && !hasAdvertising) return;
  const preferenceLinks = [...document.querySelectorAll('[data-consent-preferences]')];
  const panel = document.createElement('section');
  panel.className = 'consent-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'consent-title');
  panel.innerHTML = `
    <div class="wrap">
      <h2 id="consent-title" tabindex="-1">Privacidade e cookies</h2>
      <p><a data-consent-policy>Política de privacidade</a></p>
      <div data-consent-group="analytics">
        <p>Com sua autorização, usamos ferramentas de análise para medir visitas e entender como o site é usado.</p>
        <div class="consent-actions">
          <button type="button" data-consent-choice="accepted" data-consent-purpose="analytics">Aceitar análise</button>
          <button type="button" data-consent-choice="rejected" data-consent-purpose="analytics">Recusar análise</button>
        </div>
      </div>
      <div data-consent-group="advertising">
        <p>Com sua autorização, podemos exibir publicidade não personalizada e consultar a cidade aproximada pelo IP para aplicar as exclusões.</p>
        <div class="consent-actions">
          <button type="button" data-consent-choice="accepted" data-consent-purpose="advertising">Aceitar publicidade</button>
          <button type="button" data-consent-choice="rejected" data-consent-purpose="advertising">Recusar publicidade</button>
        </div>
      </div>
      <p data-consent-reload hidden>Ao revogar uma opção já ativa, a página pode ser recarregada.</p>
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

  const settings = {
    analytics: { key: storageKey, available: hasAnalytics, choice: null },
    advertising: { key: advertisingKey, available: hasAdvertising, choice: null }
  };
  for (const setting of Object.values(settings)) {
    if (setting.available) {
      try { setting.choice = storedChoice(localStorage.getItem(setting.key)); } catch {}
    }
  }

  function updateSignals() {
    window.gtag('consent', 'update', {
      ...denied,
      analytics_storage: settings.analytics.choice === 'accepted' ? 'granted' : 'denied',
      ad_storage: settings.advertising.choice === 'accepted' ? 'granted' : 'denied'
    });
  }

  function applySetting(purpose) {
    const choice = settings[purpose].choice;
    if (purpose === 'analytics') applyChoice(choice);
    else window.dispatchEvent(new CustomEvent('andy:advertising-consent', { detail: choice === 'accepted' }));
  }

  function renderPreferences(reopened = false) {
    let visible = false;
    for (const [purpose, setting] of Object.entries(settings)) {
      const group = panel.querySelector('[data-consent-group="' + purpose + '"]');
      group.hidden = !setting.available || (!reopened && !!setting.choice);
      visible ||= !group.hidden;
    }
    panel.hidden = !visible;
  }

  renderPreferences();
  updateSignals();
  for (const [purpose, setting] of Object.entries(settings)) {
    if (setting.available) applySetting(purpose);
  }

  for (const link of preferenceLinks) {
    link.hidden = false;
    link.addEventListener('click', () => {
      openedBy = link;
      panel.querySelector('[data-consent-reload]').hidden = !analyticsStarted && settings.advertising.choice !== 'accepted';
      renderPreferences(true);
      panel.querySelector('#consent-title').focus();
    });
  }

  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-consent-choice]');
    if (!button) return;
    const purpose = button.dataset.consentPurpose;
    const setting = settings[purpose];
    setting.choice = button.dataset.consentChoice;
    try { localStorage.setItem(setting.key, JSON.stringify({ choice: setting.choice, date: Date.now() })); } catch {}
    renderPreferences();
    if (panel.hidden) openedBy?.focus();
    updateSignals();
    applySetting(purpose);
  });

  window.addEventListener('storage', event => {
    const purpose = Object.keys(settings).find(key => settings[key].key === event.key);
    if (!purpose || !settings[purpose].available) return;
    const nextChoice = storedChoice(event.newValue);
    if (nextChoice === settings[purpose].choice) return;
    settings[purpose].choice = nextChoice;
    renderPreferences();
    updateSignals();
    applySetting(purpose);
  });
})();
