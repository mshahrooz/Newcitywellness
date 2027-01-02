export const defaults={layout:'grid',sort:'new',columns:3,initial:3,batch:3,tone:'cream',spacing:'regular',length:0,date:'full',visible:true,count:true,visitorSort:false,search:false,paging:'more'}
export const sorts={new:'Newest first',old:'Oldest first',high:'Highest rated',low:'Lowest rated',long:'Longest reviews'}
export async function readSettings(){
  const response=await fetch('https://wiwujlfmqqirswhbvvyy.supabase.co/rest/v1/wellness_review_display?id=eq.google&select=settings,revision',{
    headers:{apikey:'sb_publishable_p3fPRgdxoULE3ul161X9kQ_UMC0R_za'},cache:'no-store',signal:AbortSignal.timeout(5000)
  })
  const row=response.ok && (await response.json())[0]
  if(!row?.revision)throw Error('Review settings unavailable. Reload settings to try again.')
  return row
}

export function render(feed,reviews,values,signal){
  const doc=feed.ownerDocument,win=doc.defaultView
  const settings={...defaults,...values}
  feed.hidden=!settings.visible
  if(feed.hidden)return
  if(!doc.getElementById('review-display-css')){
    const link=doc.createElement('link')
    link.rel='stylesheet';link.id='review-display-css';link.href=new URL('./review-display.css?v=1',import.meta.url).href
    doc.head.append(link)
  }
  const make=(tag,text,cls)=>{
    const node=doc.createElement(tag)
    if(text)node.textContent=text
    if(cls)node.className=cls
    return node
  }
  const button=(label,fn)=>{
    const b=make('button',label,'gr-button')
    b.type='button';b.onclick=fn
    return b
  }
  const grid=feed.querySelector('.reviews-grid'),nav=feed.querySelector('.reviews-more')
  const eyebrow=feed.querySelector('.eyebrow')
  const carousel=settings.layout==='carousel',paged=carousel||settings.paging==='pages'
  const status=make('p','','reviews-count')
  status.setAttribute('role','status');status.hidden=!settings.count
  const bar=make('div',null,'gr-tools')
  feed.querySelector('.gr-tools')?.remove()
  grid.before(bar)
  grid.setAttribute('data-tone',settings.tone)
  grid.setAttribute('data-spacing',settings.spacing)
  const sort=make('select'),search=make('input')
  for(const [key,label] of Object.entries(sorts))sort.append(new win.Option(label,key))
  sort.value=settings.sort;sort.setAttribute('aria-label','Sort Google reviews')
  search.type='search';search.placeholder='Search Google reviews';search.setAttribute('aria-label',search.placeholder)
  if(settings.search)bar.append(search)
  if(settings.visitorSort)bar.append(sort)
  let offset=0,limit=settings.initial,items=[],columns=1
  function card(review){
    const article=make('article',null,'reviews-card'),head=make('div',null,'reviews-card-header')
    const stars=make('span','★'.repeat(review.rating)+'☆'.repeat(5-review.rating))
    stars.setAttribute('aria-label',review.rating+' out of 5 stars')
    head.append(make('h3',review.name),stars)
    const body=make('figure'),caption=make('figcaption')
    if(review.comment){
      const quote=make('blockquote'),text=make('p',review.comment)
      quote.dir='auto';quote.append(text);body.append(quote)
      if(settings.length && review.comment.length>settings.length){
        const excerpt=Array.from(review.comment).slice(0,settings.length).join('').trimEnd()+'…'
        text.textContent=excerpt
        const toggle=button('Read more',()=>{
          const open=toggle.getAttribute('aria-expanded')!=='true'
          text.textContent=open?review.comment:excerpt
          toggle.textContent=open?'Show less':'Read more'
          toggle.setAttribute('aria-expanded',String(open))
        })
        toggle.setAttribute('aria-expanded','false');quote.append(toggle)
      }
    }
    if(settings.date!=='none'){
      const date=make('time',new Date(review.created).toLocaleDateString('en-US',{month:'short',day:settings.date==='full'?'numeric':undefined,year:'numeric',timeZone:'America/New_York'}))
      date.dateTime=review.created;caption.append(date)
    }
    caption.append(make('small','Google Maps'));body.append(caption);article.append(head,body)
    return article
  }
  const size=()=>carousel?columns:settings.initial
  function focusCard(index){
    const item=grid.children[index]
    if(item){item.tabIndex=-1;item.focus({preventScroll:true});item.scrollIntoView({block:'nearest'})}
  }
  function step(delta,focus=true){
    const next=offset+delta*size()
    if(next<0||next>=items.length)return
    offset=next;draw()
    if(focus)focusCard(0)
  }
  const previous=button('← Previous',()=>step(-1)),next=button('Next →',()=>step(1))
  const more=button('Load More',()=>{
    const start=grid.children.length
    limit+=settings.batch;draw(true);focusCard(start)
  })
  more.className='btn'
  if(grid.id)more.setAttribute('aria-controls',grid.id)
  const pager=make('div',null,'gr-tools')
  pager.append(previous,next);nav.replaceChildren(pager,more,status)
  function draw(append=false){
    const end=Math.min(items.length,paged?offset+size():settings.paging==='all'?items.length:limit)
    if(!append)grid.replaceChildren()
    grid.append(...items.slice(append?grid.children.length:offset,end).map(card))
    if(!items.length)grid.append(make('p','No matching reviews. Try another search.'))
    pager.hidden=!paged||items.length<=size()
    previous.disabled=offset===0;next.disabled=end>=items.length
    more.hidden=paged||end>=items.length
    status.textContent='Showing '+(offset? (offset+1)+'–':'')+end+' of '+items.length+' reviews'
  }
  function update(){
    offset=0;limit=settings.initial
    const term=search.value.trim().toLowerCase()
    const newest=(a,b)=>Date.parse(b.created)-Date.parse(a.created)
    const by={new:newest,old:(a,b)=>newest(b,a),high:(a,b)=>b.rating-a.rating,low:(a,b)=>a.rating-b.rating,long:(a,b)=>b.comment.length-a.comment.length}
    items=reviews.filter(r=>(r.name+' '+r.comment).toLowerCase().includes(term)).sort((a,b)=>by[sort.value](a,b)||newest(a,b))
    if(eyebrow)eyebrow.textContent=sorts[sort.value]
    draw()
  }
  function resize(){
    const width=grid.clientWidth||feed.clientWidth
    const n=settings.layout==='list'?1:Math.min(settings.columns,width<550?1:width<830?2:width<1080?3:4)
    grid.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))'
    if(columns!==n && carousel){offset=Math.floor(offset/n)*n;columns=n;draw()}
    columns=n
  }
  sort.onchange=search.oninput=update
  grid.replaceChildren();resize();update()
  if(win.ResizeObserver){
    const observer=new win.ResizeObserver(resize)
    observer.observe(grid);signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
  }
  if(carousel){
    let start
    grid.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true,signal})
    grid.addEventListener('touchend',e=>{
      if(!start)return
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
      if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5))step(dx<0?1:-1,false)
      start=null
    },{passive:true,signal})
  }
}
