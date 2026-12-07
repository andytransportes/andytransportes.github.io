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
const listmonkConfigured = /^https:\/\//i.test(cfg.listmonkWebhook || '') && !!cfg.turnstileSiteKey?.trim();

function loadTurnstile() {
  return new Promise((resolve, reject) => {
    if (window.turnstile?.render) {
      window.turnstile.ready(resolve);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => {
      if (window.turnstile?.ready) window.turnstile.ready(resolve);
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

async function sendQuoteLead(name, email, turnstileContainer, turnstileReady) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const turnstileToken = await getTurnstileToken(turnstileContainer, controller.signal, turnstileReady);
    const response = await fetch(cfg.listmonkWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form: leadFormId, name, email, turnstileToken }),
      signal: controller.signal,
      credentials: 'omit',
      redirect: 'error'
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.ok !== true) {
      throw new Error('O endpoint não confirmou o cadastro (HTTP ' + response.status + ').');
    }
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}

const quoteForm = document.querySelector('#quote-form');
if (quoteForm) {
  const submit = quoteForm.querySelector('button[type="submit"]');
  const progress = document.querySelector('#quote-progress');
  const turnstileContainer = document.querySelector('#quote-turnstile');
  const contactStatus = document.querySelector('#contact-status');
  const country = quoteForm.elements.namedItem('country');
  const name = quoteForm.elements.namedItem('name');
  const phone = quoteForm.elements.namedItem('phone');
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

    const service = (new URLSearchParams(location.search).get('servico') || '').trim().slice(0, 180);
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
        await sendQuoteLead(fields.get('name').trim(), fields.get('email').trim(), turnstileContainer, turnstileReady);
      }
    } catch (error) {
      console.warn('Cadastro de orçamento não confirmado:', error.message);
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
    link.href = cfg.instagram;
    link.hidden = false;
    link.rel = 'noopener';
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

function galleryFigure(item, allowEmbed) {
  const post = instagramPost(item.instagramUrl);
  const postUrl = post && 'https://www.instagram.com/' + post[1] + '/' + post[2] + '/';
  if (!item.src && !(allowEmbed && postUrl)) return null;

  const figure = document.createElement('figure');
  const caption = document.createElement('figcaption');
  if (item.caption) {
    const label = document.createElement('span');
    if (allowEmbed && item.src) label.setAttribute('itemprop', 'caption');
    label.textContent = item.caption;
    caption.append(label);
  }

  if (item.src) {
    if (allowEmbed) {
      figure.setAttribute('itemprop', 'image');
      figure.setAttribute('itemscope', '');
      figure.setAttribute('itemtype', 'https://schema.org/ImageObject');
    }
    const image = document.createElement('img');
    image.src = new URL(item.src, siteUrl);
    if (allowEmbed) image.setAttribute('itemprop', 'contentUrl');
    image.alt = item.alt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    figure.append(image);
  } else {
    const embed = document.createElement('iframe');
    embed.src = postUrl + 'embed/';
    embed.title = item.caption || 'Publicação no Instagram';
    embed.loading = 'lazy';
    figure.append(embed);
  }

  if (postUrl) {
    const link = document.createElement('a');
    link.href = postUrl;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Ver no Instagram';
    caption.append(' ', link);
  }
  if (caption.textContent.trim()) figure.append(caption);
  return figure;
}

function setupCarousel(gallery) {
  const controls = document.querySelector('#home-gallery-controls');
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

async function renderGallery(id, file) {
  const gallery = document.getElementById(id);
  if (!gallery) return;
  const isHome = id === 'home-gallery';
  const instagram = isHome ? [] : await loadList('instagram-gallery.json').catch(() => []);
  const items = instagram.length ? instagram : await loadList(file);
  let renderedCount = 0;
  for (const item of items) {
    const figure = galleryFigure(item, !isHome);
    if (!figure) continue;
    renderedCount += 1;
    gallery.append(figure);
  }
  if (renderedCount) document.querySelector('#gallery-empty')?.setAttribute('hidden', '');
  if (isHome && renderedCount > 1) setupCarousel(gallery);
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

renderGallery('gallery', 'gallery.json').catch(console.error);
renderGallery('home-gallery', 'home-gallery.json').catch(console.error);
renderClients().catch(console.error);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register(new URL('sw.js', siteUrl)).catch(() => {});
}
