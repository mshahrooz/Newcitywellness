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
  const rail=doc.getElementById('home-testimonial-cards');
  const controls=doc.querySelector('.testimonial-slider-controls');
  if(rail && controls) {
    const cards=Array.from(rail.children);
    const counter=controls.querySelector('.testimonial-slider-count');
    const [prev,next,toggle]=controls.querySelectorAll('button');
    const reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
    let paused=reduce.matches || preview, visible=false, timer, touching=false;
    const first=()=>cards.reduce((best,c,i)=>Math.abs(c.offsetLeft-cards[0].offsetLeft-rail.scrollLeft) <
      Math.abs(cards[best].offsetLeft-cards[0].offsetLeft-rail.scrollLeft)?i:best,0);
    const perView=()=>Math.max(1,Math.round(rail.clientWidth/cards[0].offsetWidth));
    function update() {
      const start=first()+1, end=Math.min(cards.length,start+perView()-1);
      counter.textContent=(start===end?start:start+'–'+end)+' / '+cards.length;
      for(const button of [prev,next])button.removeAttribute('aria-disabled');
    }
    function schedule() {
      win.clearTimeout(timer);
      if(toggle)toggle.textContent=paused?'Play':'Pause';
      if(paused || !visible || doc.hidden || touching || rail.matches(':hover,:focus-within') ||
        controls.matches(':hover') || editing() || controller.signal.aborted)return;
      timer=win.setTimeout(()=>move(1),8000);
    }
    function move(step) {
      const last=Math.max(0,cards.length-perView());
      const index=(first()+step+last+1)%(last+1);
      rail.scrollTo({left:cards[index].offsetLeft-cards[0].offsetLeft,behavior:reduce.matches?'instant':'smooth'});
      schedule();
    }
    on(prev,'click',()=>move(-1));
    on(next,'click',()=>move(1));
    on(toggle,'click',()=>{paused=!paused;schedule()});
    on(rail,'keydown',e=>{
      if(['ArrowRight','ArrowLeft'].includes(e.key)){
        e.preventDefault();move(e.key==='ArrowRight'?1:-1);
      }
    });
    on(rail,'scroll',()=>{update();schedule()});
    on(win,'resize',update);
    on(rail,'pointerdown',()=>{touching=true;schedule()});
    for(const event of ['pointerup','pointercancel'])on(win,event,()=>{if(touching){touching=false;schedule()}});
    for(const node of [controls,rail]) {
      on(node,'mouseenter',schedule);on(node,'mouseleave',schedule);
      on(node,'focusin',()=>{if(doc.activeElement!==toggle){paused=true;schedule()}});
    }
    on(reduce,'change',()=>{paused=reduce.matches;schedule()});
    on(doc,'visibilitychange',schedule);
    const observer=new win.IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
    observer.observe(rail);
    controller.signal.addEventListener('abort',()=>{observer.disconnect();win.clearTimeout(timer)});
    update();schedule();
  }
  if (!preview) {
    footerLayout();
    const slots=all('#home-testimonial-cards .testimonial-copy');
    const library=doc.querySelector('.testimonial-more a');
    if(slots.length===5&&library) (async()=>{
      try {
        const config=await win.fetch('https://wiwujlfmqqirswhbvvyy.supabase.co/rest/v1/wellness_featured_testimonials?select=review_ids&id=eq.home',{headers:{apikey:'sb_publishable_p3fPRgdxoULE3ul161X9kQ_UMC0R_za'},signal:controller.signal});
        if(!config.ok)return;
        const ids=(await config.json())[0]?.review_ids;
        if(!Array.isArray(ids)||ids.length!==slots.length)return;
        const response=await win.fetch(library.href,{signal:controller.signal});
        if(!response.ok)return;
        const source=new win.DOMParser().parseFromString(await response.text(),'text/html');
        const stories=ids.map(id=>source.getElementById(id)?.closest('.reviews-card'));
        if(stories.some(story=>!story)||controller.signal.aborted)return;
        stories.forEach((story,i)=>{
          const slot=slots[i], heading=story.querySelector('h3'), quote=story.querySelector('.reviews-full p,.reviews-short p'), name=story.querySelector('figcaption strong');
          if(!heading||!quote||!name)return;
          const snippet=quote.textContent.trim(), text=snippet.length>260?snippet.slice(0,260).replace(/\s+\S*$/,'')+'…':snippet;
          slot.querySelector('h3').textContent=heading.textContent;
          slot.querySelector('p').textContent='“'+text+'”';
          slot.querySelector('.reviewer').textContent=name.textContent;
        });
      }catch{/* retain published homepage testimonials */}
    })();
  }
  on(mobile, 'change', footerLayout);

  // Build video cards lazily on both native and visual Studio publications.
  if (!preview && doc.querySelector('.edu-shelf')) {
    const shelf=doc.querySelector('.edu-shelf'), grid=shelf.querySelector('.edu-grid'), folders=shelf.querySelector('.edu-folders'), result=shelf.querySelector('.edu-result'), more=shelf.querySelector('.edu-more'), search=shelf.querySelector('input[type=search]');
    const project='https://wiwujlfmqqirswhbvvyy.supabase.co', token='sb_publishable_p3fPRgdxoULE3ul161X9kQ_UMC0R_za';
    const base=win.location.pathname.replace(/\/wellness-education\/?(?:index.html)?$/, '');
    const storage=project+'/storage/v1/object/public/wellness-videos/';
    let clips=[], topic='', series='', limit=9, dialog;
    const seriesMenu=doc.createElement('select');
    seriesMenu.className='edu-series';
    seriesMenu.setAttribute('aria-label','Filter by video series');
    seriesMenu.hidden=true;
    folders.after(seriesMenu);
    on(seriesMenu,'change',()=>{series=seriesMenu.value;topic='';limit=9;render()});
    const el=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node};
    const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';on(b,'click',fn);return b};
    const cats=c=>c.categories?.length?c.categories:[c.topic];
    const close=()=>{if(dialog?.open)dialog.close()};
    function play(c) {
      if(dialog?.open)close();
      dialog=el('dialog','edu-dialog');dialog.setAttribute('aria-label',c.title);
      const wrap=el('div'), head=el('header'), title=el('h2','',c.title), x=button('×','',close);
      x.setAttribute('aria-label','Close video');head.append(title,x);wrap.append(head);
      const extras=el('div','edu-extras');
      const link=el('a','','Watch on YouTube ↗');
      if(c.kind==='youtube' && /^[A-Za-z0-9_-]{11}$/.test(c.source)) {
        const frame=el('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+c.source+'?autoplay=1&rel=0';frame.title=c.title;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';wrap.append(frame);
        link.href='https://www.youtube.com/watch?v='+c.source;link.target='_blank';link.rel='noopener noreferrer';extras.append(link);
      } else {
        // Studio demos are bundled with Pages. Publisher uploads live in Storage.
        const demo=c.kind==='demo' && ['breath','listen','tea','walk','color','evening'].includes(c.source);
        const upload=c.kind==='mp4' && /^[a-f0-9-]{36}\.mp4$/.test(c.source);
        if(!demo && !upload)return;
        const video=el('video');video.src=demo?base+'/videos/'+c.source+'.mp4':storage+c.source;video.controls=true;video.autoplay=true;video.playsInline=true;video.setAttribute('aria-label',c.title);wrap.append(video);
        video.addEventListener('error',()=>{const fallback=el('a','','Open MP4 directly');fallback.href=video.src;extras.append(fallback)},{once:true});
      }
      if(c.transcript){const d=el('details');d.append(el('summary','','Read the on-screen text'),el('p','',c.transcript));extras.append(d)}
      const share=button('Copy video link','',async()=>{const u=new URL(win.location.href);u.searchParams.set('video',c.id);try{await win.navigator.clipboard.writeText(u.href);share.textContent='Link copied'}catch{win.prompt('Copy this video link',u.href)}});
      extras.append(share);wrap.append(extras);dialog.append(wrap);shelf.append(dialog);
      const previous=doc.body.style.overflow;doc.body.style.overflow='hidden';
      dialog.addEventListener('close',()=>{dialog.remove();doc.body.style.overflow=previous;const url=new URL(win.location.href);if(url.searchParams.has('video')){url.searchParams.delete('video');win.history.replaceState(win.history.state,'',url)}},{once:true});
      on(dialog,'click',e=>{if(e.target===dialog)close()});dialog.showModal();
    }
    function render(){
      const words=(search?.value||'').toLowerCase().trim().split(/\s+/);
      const matches=clips.filter(c=>(!series||c.series===series)&&(!topic||cats(c).includes(topic))&&words.every(w=>[cats(c).join(' '),c.series,c.series_order,c.title,c.description,c.transcript].join(' ').toLowerCase().includes(w)));
      folders.replaceChildren(...['',...new Set(clips.flatMap(cats))].map(t=>{const b=button(t||'All videos','',()=>{topic=t;series=seriesMenu.value='';limit=9;render()});b.setAttribute('aria-pressed',String(topic===t));b.append(el('small','',String(t?clips.filter(c=>cats(c).includes(t)).length:clips.length)));return b}));
      result.textContent=clips.length?(matches.length?matches.length+(matches.length===1?' video':' videos'):'No videos match your search.'):'Join our WhatsApp group for new videos and wellness tips.';
      grid.replaceChildren(...matches.slice(0,limit).map(c=>{
        const card=el('article'), b=button('','edu-card',()=>play(c)), cover=el('span','edu-cover'), img=el('img'), icon=el('span','edu-play','▶'), caption=el('span','edu-caption');
        img.src=/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(c.thumbnail||'')?storage+c.thumbnail:base+'/images/education/'+(['breath','listen','tea','walk','color','evening'].includes(c.cover)?c.cover:'breath')+'.webp';
        img.alt='';img.loading='lazy';img.width=720;img.height=405;icon.setAttribute('aria-hidden','true');cover.append(img,icon);if(c.series)caption.append(el('span','edu-lesson',c.series+' · '+c.series_order));
        caption.append(el('span','',cats(c).join(' · ')),el('strong','',c.title),doc.createTextNode(c.description||''));b.setAttribute('aria-label','Play '+c.title);b.append(cover,caption);card.append(b);return card;
      }));
      more.replaceChildren();if(matches.length>limit)more.append(button('Load More','btn',()=>{limit+=9;render()}));
    }
    async function loadVideos(){
      result.textContent='Loading videos…';
      try{
        const response=await win.fetch(project+'/rest/v1/wellness_videos?select=*&visible=eq.true&order=created_at.desc',{headers:{apikey:token},signal:controller.signal,cache:'no-store'});
        if(!response.ok)throw Error();clips=await response.json();if(controller.signal.aborted)return;
        // Keep each series together where its newest addition appears.
        const groups=new Map();
        for(const c of clips){
          const key=c.series||c;
          if(!groups.has(key))groups.set(key,[]);
          groups.get(key).push(c);
        }
        clips=[...groups.values()].flatMap(group=>group.sort((a,b)=>a.series_order-b.series_order));
        const names=[...new Set(clips.map(c=>c.series).filter(Boolean))];
        seriesMenu.hidden=!names.length;
        seriesMenu.replaceChildren(new win.Option('All series',''),...names.map(name=>new win.Option(name,name)));
        render();
        const id=new URL(win.location.href).searchParams.get('video');if(id){const match=clips.find(c=>c.id===id);if(match)play(match);else result.textContent='That video is no longer listed.'}
      }catch{if(!controller.signal.aborted){result.textContent='The video library could not load. ';result.append(button('Try again','edu-retry',loadVideos))}}
    }
    if(grid&&folders&&result&&more){on(search,'input',()=>{limit=9;render()});loadVideos();controller.signal.addEventListener('abort',close,{once:true})}
  }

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
    const target = [...categories, ...all('.faq-list details')].find(item => '#' + item.id === (win.location.hash === '#postpartum' ? '#prenatal' : win.location.hash));
    if (!target) return;
    if (search) { search.value = ''; filterConditions(); }
    target.open = true;
    win.requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
  if (!preview) { on(win, 'hashchange', openAnchor); openAnchor(); }

  // One request per page visit, shared by every rating badge. Only the reviews page asks for comments.
  const badges=all('.google-reviews'), feed=doc.querySelector('.google-feed');
  if(!preview && badges.length) (async()=>{
    try{
      const response=await win.fetch('https://wiwujlfmqqirswhbvvyy.supabase.co/functions/v1/clinic-reviews'+(feed?'?feed=1':''),{
        headers:{apikey:'sb_publishable_p3fPRgdxoULE3ul161X9kQ_UMC0R_za'},cache:'no-store',signal:controller.signal
      });
      if(!response.ok || response.status===204)return;
      const {summary,reviews}=await response.json();
      if(controller.signal.aborted || !Number.isFinite(summary?.rating) || !Number.isInteger(summary.count))return;
      badges.forEach(badge=>{
        const score=badge.querySelector('.google-score');
        if(!score?.nextElementSibling)return;
        score.querySelector('strong').textContent=summary.rating.toFixed(1);
        score.querySelector('[aria-hidden]').textContent='★'.repeat(Math.round(summary.rating))+'☆'.repeat(5-Math.round(summary.rating));
        score.nextElementSibling.textContent=summary.count.toLocaleString('en-US')+' Google reviews';
        const open=badge.querySelector('.google-open');
        if(open)open.textContent='Google Maps ↗';
      });
      if(!feed || !reviews?.length)return;
      const grid=feed.querySelector('.reviews-grid'), load=feed.querySelector('button'), status=feed.querySelector('[role=status]');
      if(!grid || !load || !status)return;
      const make=(tag,text)=>{const el=doc.createElement(tag);if(text)el.textContent=text;return el};
      let displayed=0;
      function append(){
        for(const r of reviews.slice(displayed,displayed+3)){
          const card=make('article'), title=make('div'), stars=make('span','★'.repeat(r.rating)+'☆'.repeat(5-r.rating));
          card.className='reviews-card';title.className='reviews-card-header';
          stars.setAttribute('aria-label',r.rating+' out of 5 stars');
          title.append(make('h3',r.name),stars);
          const body=make('figure'), caption=make('figcaption');
          if(r.comment){
            const quote=make('blockquote');quote.setAttribute('dir','auto');quote.append(make('p',r.comment));body.append(quote);
          }
          const date=make('time',new Date(r.created).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/New_York'}));
          date.dateTime=r.created;caption.append(date,make('small','Google Maps'));
          body.append(caption);card.append(title,body);grid.append(card);
          displayed++;
        }
        status.textContent='Showing '+displayed+' of '+reviews.length+' reviews';
        load.hidden=displayed>=reviews.length;
      }
      on(load,'click',()=>{
        const first=displayed;
        append();
        const item=grid.children[first];item.tabIndex=-1;item.focus({preventScroll:true});
        item.scrollIntoView({block:'nearest'});
      });
      append();feed.hidden=false;
    }catch{/* The clinic's summary and direct Maps link remain available offline. */}
  })();

  const filters = all('.reviews-filters button');
  const reviews = all('#review-results > .reviews-card');
  const count = doc.querySelector('#patient-stories .reviews-count');
  const more = doc.querySelector('#patient-stories .reviews-more button');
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
          win.dataLayer?.push({event:'contact_form_success'});
          if (['newcitywellness.com','www.newcitywellness.com'].includes(win.location.hostname))(function(){ win.dataLayer?.push(arguments); })('event','contact_form_success',{send_to:'G-0SWB66EGWM'});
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
      if (live && ['insurance_verification','email_click'].includes(event)) {
        gtag('event', event, { action, send_to: 'G-0SWB66EGWM' });
      }
    };
    on(doc, 'click', event => {
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      if (link.href.startsWith('https://acusimple.com/bookings/8635')) track('appointment_click', 'open_calendar');
      else if (link.protocol === 'mailto:') track('email_click','open_email');
      else if (link.protocol === 'tel:') track('phone_click','call_clinic');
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
