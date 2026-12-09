const root = document.body.dataset.root;
const siteUrl = new URL(root || './', location.href);
const cfg = window.ANDY || {};
const menu = document.querySelector('.menu');
const navigation = document.querySelector('body > header nav');
const whatsappConfigured = /^\d{10,15}$/.test(cfg.whatsapp || '');

if (menu && navigation) {
  const segmentsLink = navigation.querySelector('a[href$="/segmentos/"]');
  const segments = [
    ['transporte-e-movimentacao-industrial', 'Transporte e movimentação industrial', 'operacoes/industrial.webp'],
    ['aeronautica-automobilismo-e-espaco', 'Aeronáutica, automobilismo e espaço', 'operacoes/aeronautica.webp'],
    ['energia-e-industria-quimica', 'Energia e indústria química', 'operacoes/energia.webp'],
    ['construcao-e-infraestrutura', 'Construção e infraestrutura', 'operacoes/construcao.webp'],
    ['arte-cultura-e-cargas-especiais', 'Arte, cultura e cargas especiais', 'operacoes/arte.webp'],
    ['arquitetura-e-paisagismo', 'Arquitetura e paisagismo', 'servicos/transporte-para-arquitetura-e-paisagismo.webp'],
    ['alimentos-e-bebidas', 'Alimentos e bebidas', 'operacoes/alimentos.webp'],
    ['papel-e-celulose', 'Papel e celulose', 'operacoes/papel.webp'],
    ['agroindustria', 'Agroindústria', 'operacoes/agro.webp'],
    ['saude-e-laboratorios', 'Saúde e laboratórios', 'operacoes/saude.webp']
  ];
  const group = document.createElement('div');
  group.className = 'segments-menu';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'segments-menu-toggle';
  trigger.setAttribute('aria-label', 'Submenu de segmentos');
  trigger.setAttribute('aria-controls', 'segments-menu-panel');

  const panel = document.createElement('div');
  panel.className = 'segments-menu-panel';
  panel.id = 'segments-menu-panel';
  const cards = document.createElement('ul');
  cards.className = 'wrap segments-menu-grid';
  for (const [slug, title, photo] of segments) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = new URL('segmentos/' + slug + '/', siteUrl);
    const image = document.createElement('img');
    image.src = new URL('assets/imagens/' + photo, siteUrl);
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const label = document.createElement('span');
    label.textContent = title;
    link.append(image, label);
    item.append(link);
    cards.append(item);
  }

  const canHover = matchMedia('(width > 1024px) and (any-hover: hover)');
  function setSegmentsOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  }
  if (segmentsLink) {
    setSegmentsOpen(false);
    segmentsLink.before(group);
    panel.append(cards);
    group.append(segmentsLink, trigger, panel);
    group.addEventListener('pointerenter', event => {
      if (canHover.matches && event.pointerType === 'mouse') setSegmentsOpen(true);
    });
    group.addEventListener('pointerleave', event => {
      if (canHover.matches && event.pointerType === 'mouse' && !group.contains(document.activeElement)) {
        setSegmentsOpen(false);
      }
    });
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget) && !group.matches(':hover')) setSegmentsOpen(false);
    });
    trigger.addEventListener('click', () => setSegmentsOpen(panel.hidden));
    document.addEventListener('pointerdown', event => {
      if (!group.contains(event.target)) setSegmentsOpen(false);
    });
    canHover.addEventListener('change', () => setSegmentsOpen(false));
  }

  menu.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    if (!open) setSegmentsOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (segmentsLink && !panel.hidden) {
      setSegmentsOpen(false);
      if (group.contains(document.activeElement)) trigger.focus();
      return;
    }
    if (!navigation.classList.contains('open')) return;
    navigation.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  });
}

const quoteUrl = new URL('orcamento/', siteUrl);

document.querySelectorAll('a[data-wa]').forEach(link => {
  if (link.classList.contains('floating') && whatsappConfigured) {
    const text = encodeURIComponent('Olá! Gostaria de solicitar um orçamento.');
    link.href = 'https://wa.me/' + cfg.whatsapp + '?text=' + text;
    link.target = '_blank';
    link.rel = 'noopener';
    return;
  }

  if (link.classList.contains('floating')) link.setAttribute('aria-label', 'Solicitar orçamento');
  const destination = new URL(quoteUrl);
  if (link.dataset.service) destination.searchParams.set('servico', link.dataset.service);
  link.href = destination;
});

const leadFormId = 'contato-whatsapp-andy';
const configuredWebhooks = Array.isArray(cfg.listmonkWebhook) ? cfg.listmonkWebhook : [cfg.listmonkWebhook];
const listmonkWebhooks = [...new Set(configuredWebhooks
  .filter(url => typeof url === 'string')
  .map(url => url.trim())
  .filter(url => /^https:\/\//i.test(url)))];
const listmonkConfigured = listmonkWebhooks.length > 0 && !!cfg.turnstileSiteKey?.trim();

function loadTurnstile() {
  return new Promise((resolve, reject) => {
    if (window.turnstile?.render) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => {
      if (window.turnstile?.render) resolve();
      else reject(new Error('Script do Turnstile indisponível.'));
    };
    script.onerror = () => reject(new Error('Não foi possível carregar o Turnstile.'));
    document.head.append(script);
  });
}

function getTurnstileToken(container, signal, turnstileReady) {
  return new Promise((resolve, reject) => {
    let widgetId;
    const fail = code => reject(new Error(code ? 'Verificação do Turnstile falhou: ' + code : 'Verificação do Turnstile indisponível.'));
    if (signal.aborted) {
      fail();
      return;
    }
    signal.addEventListener('abort', () => reject(new Error('Tempo limite da verificação excedido.')), { once: true });

    function render() {
      if (signal.aborted) return;
      try {
        widgetId = window.turnstile.render(container, {
          sitekey: cfg.turnstileSiteKey.trim(),
          action: leadFormId,
          appearance: 'interaction-only',
          size: 'flexible',
          'response-field': false,
          callback: resolve,
          'error-callback': fail,
          'timeout-callback': fail,
          'expired-callback': fail
        });
      } catch {
        fail();
      }
    }

    signal.addEventListener('abort', () => {
      if (widgetId != null) window.turnstile.remove(widgetId);
    }, { once: true });

    turnstileReady.then(ready => {
      if (ready) render();
      else fail('script indisponível');
    }, reject);
  });
}

async function tryQuoteLeadEndpoint(endpoint, name, email, turnstileContainer, turnstileReady) {
  const controller = new AbortController();
  let timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const turnstileToken = await getTurnstileToken(turnstileContainer, controller.signal, turnstileReady);
    clearTimeout(timeout);
    timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: leadFormId, name, email, turnstileToken }),
        signal: controller.signal,
        credentials: 'omit',
        redirect: 'error'
      });
      if (response.status >= 500 || response.status === 408 || response.status === 424) return false;
      if (!response.ok) return true;
      const result = await response.json();
      return typeof result?.ok === 'boolean';
    } catch {
      return false;
    }
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}

const quoteForm = document.querySelector('#quote-form');
const privacyDialog = document.querySelector('#quote-privacy-dialog');
if (quoteForm && privacyDialog?.showModal) {
  const privacyLink = quoteForm.querySelector('#quote-privacy-link');
  const privacyContent = privacyDialog.querySelector('#quote-privacy-content');
  const privacyStatus = privacyDialog.querySelector('#quote-privacy-status');
  let loadingPrivacy = false;
  let privacyLoaded = false;

  privacyLink.setAttribute('aria-haspopup', 'dialog');
  privacyLink.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    privacyDialog.showModal();
    if (loadingPrivacy || privacyLoaded) return;

    loadingPrivacy = true;
    privacyStatus.textContent = 'Carregando a política de privacidade…';
    try {
      const response = await fetch(privacyLink.href);
      if (!response.ok) throw new Error('Não foi possível carregar a política de privacidade.');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const policy = page.querySelector('.privacy-content');
      if (!policy) throw new Error('A política de privacidade está indisponível.');
      policy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      policy.querySelectorAll('a[href]').forEach(link => {
        link.href = new URL(link.getAttribute('href'), response.url || privacyLink.href);
      });
      privacyContent.replaceChildren(...policy.children);
      privacyStatus.textContent = '';
      privacyLoaded = true;
    } catch {
      privacyStatus.textContent = 'Não foi possível carregar a política agora. Use o link abaixo para abrir a página completa.';
    } finally {
      loadingPrivacy = false;
    }
  });
}

if (quoteForm) {
  const submit = quoteForm.querySelector('button[type="submit"]');
  const progress = document.querySelector('#quote-progress');
  const turnstileContainer = document.querySelector('#quote-turnstile');
  const contactStatus = document.querySelector('#contact-status');
  const country = quoteForm.elements.namedItem('country');
  const name = quoteForm.elements.namedItem('name');
  const phone = quoteForm.elements.namedItem('phone');
  const quoteParams = new URLSearchParams(location.search);
  const turnstileReady = whatsappConfigured && listmonkConfigured
    ? loadTurnstile().then(() => true, () => false)
    : null;
  let sending = false;

  name.addEventListener('input', event => {
    if (!event.isComposing) name.value = name.value.replace(/[^\p{L}\p{M} '’\-]/gu, '');
  });

  function validatePhone() {
    const ddi = country.selectedOptions[0].dataset.ddi;
    phone.setCustomValidity(phone.value.length + ddi.length > 15
      ? 'O telefone, incluindo o DDI, deve ter no máximo 15 dígitos.'
      : '');
  }

  phone.addEventListener('input', () => {
    phone.value = phone.value.replace(/[^0-9]/g, '');
    validatePhone();
  });
  country.addEventListener('change', validatePhone);

  if (whatsappConfigured) {
    submit.disabled = false;
    contactStatus.hidden = true;
  }

  quoteForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !whatsappConfigured) return;
    validatePhone();
    if (!phone.reportValidity()) return;
    const fields = new FormData(quoteForm);
    const details = [
      ['name', 'Nome'], ['email', 'E-mail'], ['phone', 'Telefone'],
      ['origin', 'Origem'], ['destination', 'Destino'], ['weight', 'Peso'], ['dimensions', 'Dimensões']
    ].map(([field, label]) => {
      const value = fields.get(field).trim();
      if (field === 'phone') return [label, '+' + country.selectedOptions[0].dataset.ddi + value];
      if (field === 'weight' && value) return [label, value + ' kg'];
      return [label, value];
    });

    const service = (quoteParams.get('servico') || '').trim().slice(0, 180);
    const greeting = service
      ? 'Olá! Gostaria de solicitar um orçamento para ' + service + '.'
      : 'Olá! Gostaria de solicitar um orçamento.';
    const lines = details.filter(([, value]) => value).map(([label, value]) => label + ': ' + value);
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const whatsapp = new URL(mobile ? 'https://wa.me/' + cfg.whatsapp : 'https://web.whatsapp.com/send');
    if (!mobile) whatsapp.searchParams.set('phone', cfg.whatsapp);
    whatsapp.searchParams.set('text', [greeting, '', ...lines].join('\n'));

    sending = true;
    submit.disabled = true;
    try {
      if (turnstileReady) {
        progress.hidden = false;
        for (const endpoint of listmonkWebhooks) {
          const endpointResponded = await tryQuoteLeadEndpoint(
            endpoint, fields.get('name').trim(), fields.get('email').trim(), turnstileContainer, turnstileReady
          );
          if (endpointResponded) break;
        }
      }
    } catch {
      // O visitante ainda pode enviar o orçamento pelo WhatsApp.
    } finally {
      location.assign(whatsapp);
    }
  });

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    sending = false;
    submit.disabled = !whatsappConfigured;
    progress.hidden = true;
  });
}

if (/^https:\/\/www\.instagram\.com\/[\w.]+\/?$/.test(cfg.instagram || '')) {
  document.querySelectorAll('[data-instagram]').forEach(link => {
    link.href = link.dataset.instagram === 'reels'
      ? cfg.instagram.replace(/\/?$/, '/reels/')
      : cfg.instagram;
    link.hidden = false;
    link.relList.add('noopener');
  });
}

const facebook = cfg.facebook?.trim();
if (/^https:\/\/(?:(?:www|web)\.)?facebook\.com\/[^\s/]+/i.test(facebook || '')) {
  document.querySelectorAll('[data-facebook]').forEach(link => {
    link.href = facebook;
    link.hidden = false;
  });
}

async function loadList(file) {
  const response = await fetch(new URL('data/' + file, siteUrl));
  if (!response.ok) throw new Error('Falha ao carregar ' + file);
  return response.json();
}

function instagramPost(url) {
  return /^https:\/\/(?:www\.)?instagram\.com\/(p|reel)\/([\w-]+)\/?(?:\?[^#]*)?$/.exec(url || '');
}

function galleryFigure(item, video = false) {
  const post = instagramPost(item.instagramUrl);
  const postUrl = post && 'https://www.instagram.com/' + post[1] + '/' + post[2] + '/';
  const figure = document.createElement('figure');
  const link = postUrl ? document.createElement('a') : null;
  if (link) {
    link.href = postUrl;
    link.target = '_blank';
    link.rel = 'noopener';
  }

  if (video && item.videoUrl) {
    const player = document.createElement('video');
    player.src = item.videoUrl;
    if (item.src) player.poster = item.src;
    player.controls = true;
    player.preload = 'none';
    player.playsInline = true;
    player.setAttribute('aria-label', item.alt || 'Vídeo da Andy Transportes');
    figure.append(player);
    if (link) {
      link.textContent = 'Ver vídeo no Instagram';
      figure.append(link);
    }
  } else if (item.src) {
    const image = document.createElement('img');
    image.src = new URL(item.src, siteUrl);
    image.alt = item.alt || (link ? 'Foto da Andy Transportes no Instagram' : '');
    image.loading = 'lazy';
    image.decoding = 'async';
    if (link) {
      link.append(image);
      figure.append(link);
    } else {
      figure.append(image);
    }
  } else if (link) {
    const embed = document.createElement('iframe');
    embed.src = postUrl + 'embed/';
    embed.title = video ? 'Vídeo da Andy Transportes no Instagram' : 'Foto da Andy Transportes no Instagram';
    embed.loading = 'lazy';
    figure.append(embed);
    link.textContent = video ? 'Ver vídeo no Instagram' : 'Ver foto no Instagram';
    figure.append(link);
  }
  return figure.hasChildNodes() ? figure : null;
}

function setupCarousel(gallery) {
  const controls = document.getElementById(gallery.id + '-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const carousel = matchMedia('(max-width: 1023px)');
  function update() {
    const overflow = gallery.scrollWidth - gallery.clientWidth;
    controls.hidden = !carousel.matches || overflow < 2;
    if (!controls.hidden) {
      buttons[0].setAttribute('aria-disabled', gallery.scrollLeft < 2);
      buttons[1].setAttribute('aria-disabled', gallery.scrollLeft >= overflow - 2);
      gallery.tabIndex = 0;
    } else {
      gallery.removeAttribute('tabindex');
    }
  }
  function scroll(step) {
    const cards = [...gallery.children];
    const offset = cards[0].offsetLeft;
    const current = cards.findIndex(card => card.offsetLeft - offset >= gallery.scrollLeft - 2);
    const next = cards[Math.min(cards.length - 1, Math.max(0, current + step))];
    gallery.scrollTo({
      left: next.offsetLeft - offset,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'false') scroll(Number(button.dataset.galleryStep));
    });
  }
  gallery.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(gallery);
  carousel.addEventListener('change', update);
  update();
}

async function renderGalleries() {
  const homeGallery = document.getElementById('home-gallery');
  const photoGallery = document.getElementById('gallery');
  const videoGallery = document.getElementById('gallery-videos');
  if (!homeGallery && !photoGallery && !videoGallery) return;

  const feed = await loadList('instagram-gallery.json').catch(() => []);
  const instagram = Array.isArray(feed) ? feed : [];
  const isVideo = item => item.type === 'video' || instagramPost(item.instagramUrl)?.[1] === 'reel';
  const photos = instagram.filter(item => !isVideo(item));

  if (homeGallery || photoGallery) {
    const target = homeGallery || photoGallery;
    const renderPhotos = items => items.map(item => {
      const figure = galleryFigure(item);
      const image = photoGallery && figure?.querySelector('img');
      if (image) {
        figure.setAttribute('itemprop', 'image');
        figure.setAttribute('itemscope', '');
        figure.setAttribute('itemtype', 'https://schema.org/ImageObject');
        image.setAttribute('itemprop', 'contentUrl');
      }
      return figure;
    }).filter(Boolean);
    let figures = renderPhotos(homeGallery ? photos.filter(item => item.src) : photos);
    if (!figures.length) {
      const editorial = await loadList(homeGallery ? 'home-gallery.json' : 'gallery.json').catch(() => []);
      figures = renderPhotos(editorial.filter(item => !isVideo(item)));
    }
    target.replaceChildren(...(photoGallery ? figures.slice(0, 12) : figures));
    if (figures.length) document.querySelector('#gallery-empty')?.setAttribute('hidden', '');
    if (figures.length > 1) setupCarousel(target);
  }
  if (videoGallery) {
    const videos = instagram.filter(isVideo).map(item => galleryFigure(item, true)).filter(Boolean);
    videoGallery.replaceChildren(...videos);
    if (videos.length) document.querySelector('#gallery-videos-empty').hidden = true;
  }
}

async function renderClients() {
  const confirmed = document.querySelector('#secao-3 .clients');
  if (!confirmed) return;
  const clients = await loadList('clients.json');
  const listed = clients.filter(client => client.confirmed);
  confirmed.replaceChildren();

  for (const client of listed) {
    const card = document.createElement('div');
    if (client.logo) {
      const image = document.createElement('img');
      image.src = new URL(client.logo, siteUrl);
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove());
      card.append(image);
    }
    const name = document.createElement('span');
    name.textContent = client.name;
    card.append(name);
    confirmed.append(card);
  }
}

renderGalleries().catch(console.error);
renderClients().catch(console.error);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register(new URL('sw.js', siteUrl)).catch(() => {});
}
