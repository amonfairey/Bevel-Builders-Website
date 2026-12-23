/* Bevel Builders: shared site script.
   1. Measurement (GA4) helper. Does nothing until GA_MEASUREMENT_ID is filled in.
   2. click_to_call tracking.
   3. Mobile call bar behavior.
   4. Homepage inquiry form submission.
   No names, phone numbers, emails or addresses are ever passed to analytics. */
(function () {
  'use strict';

  /* ---- 1. Measurement ------------------------------------------------ */
  // GA4 Measurement ID, supplied by Amon on 2026-12-22. Set to '' to switch analytics off.
  var GA_MEASUREMENT_ID = 'G-GNBVZPZHNF';

  // Only these keys may ever be sent with an event. Anything else is dropped.
  var ALLOWED = ['form_name', 'project_type', 'link_location', 'page_path', 'error_type', 'estimator_tab'];
  var debug = /[?&]bevel_debug=1(&|$)/.test(location.search);

  // Analytics runs only on the real site, so visits to Netlify preview copies and local
  // tests never reach the live property.
  var ANALYTICS_ON = !!GA_MEASUREMENT_ID && /^(www\.)?bevelbuilders\.com$/.test(location.hostname);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (ANALYTICS_ON) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID);
  }

  window.bevelTrack = function (name, params) {
    var clean = { page_path: location.pathname };
    params = params || {};
    ALLOWED.forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') clean[k] = String(params[k]).slice(0, 60);
    });
    if (debug) console.log('[bevelTrack]', name, clean);
    if (ANALYTICS_ON) gtag('event', name, clean);
  };

  /* ---- 2. click_to_call ---------------------------------------------- */
  // Counts taps on telephone links. A tap is not a completed call.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (a) window.bevelTrack('click_to_call', { link_location: a.getAttribute('data-loc') || 'page' });
  });

  /* ---- 3. Mobile call bar -------------------------------------------- */
  var bar = document.querySelector('.call-bar');
  if (bar) {
    document.body.classList.add('has-call-bar');
    var hideTimer;
    document.addEventListener('focusin', function (e) {
      if (e.target.matches && e.target.matches('input, textarea, select')) {
        clearTimeout(hideTimer);
        document.body.classList.add('call-bar-hidden');
      }
    });
    document.addEventListener('focusout', function () {
      hideTimer = setTimeout(function () {
        var a = document.activeElement;
        if (!(a && a.matches && a.matches('input, textarea, select'))) document.body.classList.remove('call-bar-hidden');
      }, 200);
    });
    var contact = document.getElementById('contact');
    if (contact && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        // The contact section has its own call link, so the bar steps aside there.
        document.body.classList.toggle('call-bar-hidden', entries[0].isIntersecting);
      }, { threshold: 0.15 }).observe(contact);
    }
  }

  /* ---- 4. Homepage inquiry form -------------------------------------- */
  var form = document.getElementById('inquiryForm');
  if (!form) return;

  var ENDPOINT = form.getAttribute('action');
  var statusEl = document.getElementById('formStatus');
  var submitBtn = form.querySelector('.form-submit');
  var PHONE_HTML = '<a href="tel:+19165724818" data-loc="form_error">(916) 572-4818</a>';

  function setStatus(kind, html) {
    statusEl.className = 'form-status' + (kind ? ' ' + kind : '');
    statusEl.innerHTML = html || '';
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); // never let the browser put form data in the URL
    setStatus('', '');

    var data = new FormData(form);
    var phone = (data.get('phone') || '').toString().trim();
    var email = (data.get('email') || '').toString().trim();

    if (data.get('_gotcha')) { return; } // honeypot filled: silently drop

    if (!phone && !email) {
      setStatus('err', 'Add a phone number or an email so we can reach you. Or call ' + PHONE_HTML + '.');
      window.bevelTrack('contact_form_error', { form_name: 'homepage_inquiry', error_type: 'validation' });
      (document.getElementById('phone') || form).focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setStatus('err', 'That email address does not look right. Check it, or leave it blank and give a phone number.');
      window.bevelTrack('contact_form_error', { form_name: 'homepage_inquiry', error_type: 'validation' });
      document.getElementById('email').focus();
      return;
    }
    if (!form.checkValidity()) { form.reportValidity(); return; }

    var payload = {};
    data.forEach(function (v, k) { if (k !== '_gotcha' && v !== '') payload[k] = v; });
    payload.source_page = location.pathname;

    submitBtn.disabled = true;
    var oldLabel = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (r.ok) {
        // generate_lead fires only here, after the server confirmed receipt.
        window.bevelTrack('generate_lead', { form_name: 'homepage_inquiry', project_type: payload.project_type });
        form.innerHTML =
          '<div class="form-success" role="status" tabindex="-1">' +
          '<h3>Got it. Thank you.</h3>' +
          '<p>Amon will call or email you within one business day (Monday to Friday).</p>' +
          '<p>Need to talk sooner? Call ' + PHONE_HTML.replace('form_error', 'form_success') + '.</p></div>';
        var box = form.querySelector('.form-success');
        if (box) box.focus();
      } else {
        throw new Error('server');
      }
    }).catch(function (err) {
      window.bevelTrack('contact_form_error', {
        form_name: 'homepage_inquiry',
        error_type: err && err.message === 'server' ? 'server' : 'network'
      });
      setStatus('err', 'Your message did not go through. Nothing was sent. Please call ' + PHONE_HTML + ' or try again in a minute.');
      submitBtn.disabled = false;
      submitBtn.textContent = oldLabel;
    });
  });
})();
