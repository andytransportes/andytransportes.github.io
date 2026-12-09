(() => {
  const config = window.ANDY || {};
  const container = document.querySelector('[data-site-ad]');
  const client = config.adSenseClient || '';
  const slot = config.adSenseSlot || '';
  if (!container || !/^ca-pub-[0-9]+$/.test(client) || !/^[0-9]+$/.test(slot)) return;

  function normalizeCity(value) {
    return typeof value === 'string'
      ? value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase().replace(/\s+/g, ' ')
      : '';
  }

  const configuredCities = Array.isArray(config.adSenseExcludedCities) ? config.adSenseExcludedCities : [];
  const configuredEndpoints = Array.isArray(config.adSenseLocationEndpoints) ? config.adSenseLocationEndpoints : [];
  const exclusions = new Set(configuredCities.map(normalizeCity).filter(Boolean));
  const endpoints = [...new Set(configuredEndpoints.filter(url =>
    typeof url === 'string' && /^https:\/\/[^\s]+$/i.test(url)
  ))];
  let consent = false;
  let pending = false;
  let initialized = false;

  async function lookupCity() {
    for (const endpoint of endpoints) {
      if (!consent) return '';
      try {
        const response = await fetch(endpoint, {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          redirect: 'error',
          signal: AbortSignal.timeout(2000)
        });
        if (!response.ok) continue;
        const result = await response.json();
        const city = normalizeCity(result?.city) || normalizeCity(result?.cityName);
        if (city && !['unknown', 'n/a'].includes(city)) return city;
      } catch {
        // A próxima URL cobre falha de rede, CORS, timeout ou resposta inválida.
      }
    }
    return '';
  }

  function showAd() {
    const ad = document.createElement('ins');
    ad.className = 'adsbygoogle';
    ad.dataset.adClient = client;
    ad.dataset.adSlot = slot;
    ad.dataset.adFormat = 'auto';
    ad.dataset.fullWidthResponsive = 'true';
    container.append(ad);
    container.hidden = false;

    const ads = window.adsbygoogle = window.adsbygoogle || [];
    ads.requestNonPersonalizedAds = 1;
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client;
    script.onload = () => {
      if (consent) ads.push({});
    };
    script.onerror = () => { container.hidden = true; };
    document.head.append(script);
    initialized = true;
  }

  window.addEventListener('andy:advertising-consent', async event => {
    consent = event.detail === true;
    if (!consent && initialized) {
      location.reload();
      return;
    }
    if (!consent || pending || initialized) return;

    pending = true;
    try {
      const city = exclusions.size ? await lookupCity() : '';
      if (consent && (!exclusions.size || (city && !exclusions.has(city)))) showAd();
    } finally {
      pending = false;
    }
  });
})();
