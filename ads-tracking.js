/* ChatGPT Ads measurement for vrtmalta.com.
   No SDK is loaded and no conversion is sent before opt-in. */
(() => {
  'use strict';
  const pixelId = '5SE4b5fhomDkZHdZfHt6VB';
  const consentKey = 'svs_openai_ads_consent_v1';
  let consent = null;
  let initialized = false;
  let pageSent = false;
  try {
    const saved = localStorage.getItem(consentKey);
    if (saved === 'accepted' || saved === 'declined') consent = saved;
  } catch (_) {}

  function pageView() {
    if (consent !== 'accepted' || !initialized || pageSent) return;
    pageSent = true;
    window.oaiq('measure', 'page_viewed', {
      type: 'contents',
      contents: [{
        id: location.pathname,
        name: document.title,
        content_type: 'page'
      }]
    });
  }

  function enablePixel() {
    if (consent !== 'accepted') return;
    if (!initialized) {
      // The OpenAI measurement bootstrap, delayed until advertising consent.
      if (!window.oaiq) {
        const queue = function () { queue.q.push(arguments); };
        queue.q = [];
        window.oaiq = queue;
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
        document.head.appendChild(script);
      }
      window.oaiq('consent', true);
      window.oaiq('init', { pixelId, debug: false });
      initialized = true;
    } else {
      window.oaiq('consent', true);
    }
    pageView();
  }

  function trackLink(event) {
    if (consent !== 'accepted' || !initialized) return;
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (event.type === 'click' && event.button !== 0) return;
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link) return;
    let url;
    try { url = new URL(link.getAttribute('href'), document.baseURI); }
    catch (_) { return; }
    let eventName;
    if (url.protocol === 'tel:') {
      eventName = 'phone_click';
    } else if (['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname) || url.protocol === 'whatsapp:') {
      eventName = 'whatsapp_click';
    } else if ((url.hostname === 'www.google.com' && /^\/maps(?:\/|$)/.test(url.pathname)) ||
        ['maps.google.com', 'maps.app.goo.gl'].includes(url.hostname)) {
      eventName = 'directions_click';
    } else if (url.hostname === 'licenzji-vetturi.gov.mt' &&
        url.searchParams.get('opt') === 'vrtnextdate') {
      eventName = 'vrt_checker_click';
    }
    if (!eventName) return;
    window.oaiq('measure', 'custom', { type: 'custom' }, { custom_event_name: eventName });
    // Preserve the link's original navigation, target and native app behavior.
  }

  document.addEventListener('click', trackLink, true);
  document.addEventListener('auxclick', trackLink, true);

  const wrapper = document.createElement('section');
  wrapper.className = 'svs-ads-consent';
  wrapper.setAttribute('aria-label', 'Advertising measurement preferences');
  wrapper.innerHTML = `
    <div class="svs-ads-panel" role="region" aria-label="Advertising measurement">
      <strong>Advertising measurement</strong>
      <p>With your permission, we use the OpenAI advertising pixel and storage to measure page visits and clicks, such as calls, WhatsApp and directions, and relate this activity to advertising. Measurement is optional. You can change your choice at any time.</p>
      <p><a href="https://openai.com/policies/privacy-policy/" target="_blank" rel="noopener noreferrer">OpenAI privacy policy</a></p>
      <div class="svs-ads-actions">
        <button type="button" class="svs-ads-decline">Decline</button>
        <button type="button" class="svs-ads-accept">Accept</button>
      </div>
    </div>
    <button class="svs-ads-settings" type="button" aria-expanded="false">Advertising preferences</button>
  `;
  document.body.appendChild(wrapper);
  const panel = wrapper.querySelector('.svs-ads-panel');
  const settings = wrapper.querySelector('.svs-ads-settings');

  function setPanel(open) {
    panel.hidden = !open;
    settings.hidden = open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function updateConsent(choice, save) {
    consent = choice;
    if (save) {
      try { localStorage.setItem(consentKey, choice); } catch (_) {}
    }
    if (consent === 'accepted') enablePixel();
    else if (initialized) window.oaiq('consent', false);
    setPanel(consent === null);
    if (save) settings.focus();
  }

  settings.addEventListener('click', () => {
    setPanel(true);
    wrapper.querySelector('.svs-ads-decline').focus();
  });
  wrapper.querySelector('.svs-ads-decline').addEventListener('click', () => updateConsent('declined', true));
  wrapper.querySelector('.svs-ads-accept').addEventListener('click', () => updateConsent('accepted', true));
  window.addEventListener('storage', (event) => {
    if (event.key === consentKey || event.key === null) {
      updateConsent(['accepted', 'declined'].includes(event.newValue) ? event.newValue : null, false);
    }
  });

  setPanel(consent === null);
  if (consent === 'accepted') enablePixel();
})();
