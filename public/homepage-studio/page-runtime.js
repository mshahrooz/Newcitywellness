/* Shared by the exported React site, visual publications and Studio previews.
   No contact data or searches go to analytics. */
function enableStudioPageBehavior(doc, editing = () => false, preview = false) {
  const win = doc.defaultView;
  const controller = new win.AbortController();
  const on = (node, event, fn) => node?.addEventListener(event, e => {
    if (!editing()) fn(e);
  }, { signal: controller.signal });
  const all = selector => Array.from(doc.querySelectorAll(selector));

  const mobile = win.matchMedia('(max-width: 640px)');
  const footerLayout = () => all('.footer-links').forEach(section => { section.open = !mobile.matches; });
  if (!preview) footerLayout();
  on(mobile, 'change', footerLayout);

  const search = doc.querySelector('#condition-query');
  const categories = all('#conditions-list details');
  const status = doc.querySelector('.find-status');
  const normalize = text => text.toLowerCase().normalize('NFKD').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  function filterConditions() {
    const words = normalize(search.value).split(' ').filter(Boolean);
    let found = false;
    for (const group of categories) {
      const label = group.querySelector('summary').textContent;
      const topics = Array.from(group.querySelectorAll('li'));
      for (const item of topics) {
        const haystack = normalize(label + ' ' + item.textContent);
        item.hidden = !words.every(word => haystack.includes(word));
      }
      group.hidden = !topics.some(item => !item.hidden);
      group.open = !group.hidden && !!words.length;
      if (!group.hidden) found = true;
    }
    if (status) status.textContent = found ? '' : 'No matches. Try another term or call the clinic at 845-579-2428.';
  }
  on(search, 'input', filterConditions);
  function openAnchor() {
    const target = [...categories, ...all('.faq-list > details')].find(item => '#' + item.id === win.location.hash);
    if (!target) return;
    if (search) { search.value = ''; filterConditions(); }
    target.open = true;
    win.requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
  if (!preview) { on(win, 'hashchange', openAnchor); openAnchor(); }

  const filters = all('.reviews-filters button');
  const reviews = all('#review-results > .reviews-card');
  const count = doc.querySelector('.reviews-count');
  const more = doc.querySelector('.reviews-more button');
  if (reviews.length && more) {
    const compact = win.matchMedia('(max-width: 700px)');
    const pageSize = () => compact.matches ? 3 : win.matchMedia('(max-width: 1000px)').matches ? 4 : 6;
    let topic = 0, limit = pageSize(), expanded = false;
    function renderReviews() {
      const matches = reviews.filter(card => topic === 0 || card.dataset.groups?.split(' ').includes(String(topic)));
      const visible = new Set(matches.slice(0, limit));
      for (const card of reviews) card.hidden = !visible.has(card);
      filters.forEach((button, i) => button.setAttribute('aria-pressed', String(i === topic)));
      if (count) count.textContent = 'Showing ' + visible.size + ' of ' + matches.length + (matches.length === 1 ? ' story' : ' stories');
      more.hidden = limit >= matches.length;
    }
    filters.forEach((button, i) => on(button, 'click', () => {
      topic = i; limit = pageSize(); expanded = false;
      reviews.forEach(card => card.querySelector('details')?.removeAttribute('open'));
      renderReviews();
    }));
    on(more, 'click', () => {
      const previous = reviews.filter(card => !card.hidden);
      expanded = true; limit += pageSize(); renderReviews();
      const first = reviews.find(card => !card.hidden && !previous.includes(card));
      if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
    });
    for (const mq of [compact, win.matchMedia('(max-width: 1000px)')]) {
      on(mq, 'change', () => { if (!expanded) { limit = pageSize(); renderReviews(); } });
    }
    if (!preview) renderReviews();
  }

  const form = doc.querySelector('form.contact-page-form');
  if (form && !preview) {
    const button = form.querySelector('button[type=submit]');
    const message = form.querySelector('[role=status]');
    const notify = (text, state) => {
      message.textContent = text;
      message.dataset.state = state;
    };
    on(form, 'submit', async event => {
      event.preventDefault();
      if (button.disabled || !form.reportValidity()) return;
      const data = new win.FormData(form);
      const field = name => String(data.get(name) || '').trim();
      if (data.get('_honey')) return;
      if (!field('message')) {
        notify('Please enter a message before sending.', 'error');
        form.elements.message.focus();
        return;
      }
      const email = field('email');
      const payload = {
        name: [field('firstName'), field('lastName')].filter(Boolean).join(' '),
        email, _replyto: email, phone: field('phone'), message: field('message'),
        _subject: 'New City Wellness | Website inquiry', _honey: '',
      };
      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
      notify('Sending your message…', 'sending');
      const abort = new win.AbortController();
      const timeout = win.setTimeout(() => abort.abort(), 25000);
      try {
        const response = await win.fetch('https://formsubmit.co/ajax/newcitywellness@gmail.com', {
          method: 'POST', headers: { Accept: 'application/json' },
          body: new win.URLSearchParams(payload), signal: abort.signal,
          credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin',
        });
        const result = await response.json();
        if (/activat|confirm your email/i.test(result.message || '')) {
          notify('The clinic needs to activate this form. Please call 845-579-2428 or use the email link above.', 'error');
        } else if (response.ok && String(result.success) === 'true') {
          form.reset();
          notify('Thank you. Your message has been submitted. We’ll reply to your email address.', 'success');
        } else { throw new Error('Submission was not confirmed'); }
      } catch {
        notify('We couldn’t confirm delivery. Your message is still here. Please try again or call 845-579-2428.', 'error');
      } finally {
        win.clearTimeout(timeout);
        button.disabled = false;
        form.removeAttribute('aria-busy');
      }
    });
    button.disabled = false;
  }

  if (!preview) {
    // Keep GitHub review traffic separate from the clinic's production GA4 property.
    const live = ['newcitywellness.com', 'www.newcitywellness.com'].includes(win.location.hostname);
    const layer = win.dataLayer = win.dataLayer || [];
    function gtag() { layer.push(arguments); }
    if (live && !doc.querySelector('script[src*="gtm.js?id=GTM-5RFTKP7Z"]')) {
      layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const tag = doc.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5RFTKP7Z';
      doc.head.appendChild(tag);
    }
    // The clinic's GTM container already sends appointment_click for booking URLs.
    const track = (event, action) => {
      layer.push({ event, action });
      if (live && event === 'insurance_verification') {
        gtag('event', event, { action, send_to: 'G-0SWB66EGWM' });
      }
    };
    on(doc, 'click', event => {
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      if (link.href.startsWith('https://acusimple.com/bookings/8635')) track('appointment_click', 'open_calendar');
      else if (link.hash === '#verify-benefits') track('insurance_verification', 'jump_to_form');
      else if (link.classList.contains('insurance-direct')) track('insurance_verification', 'open_form');
    });
    const insurance = doc.querySelector('.insurance-frame iframe');
    if (insurance && win.IntersectionObserver) {
      const observer = new win.IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          track('insurance_verification', 'form_view');
          observer.disconnect();
        }
      }, {threshold: 0.08});
      observer.observe(insurance);
      controller.signal.addEventListener('abort', () => observer.disconnect());
    }
  }
  return () => controller.abort();
}
if (!document.currentScript?.matches('[data-preview-runtime],[data-next-runtime]') && document.querySelector('.ncw')) {
  enableStudioPageBehavior(document);
}
