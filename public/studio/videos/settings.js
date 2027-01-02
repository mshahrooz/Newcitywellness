import {render,defaults,readSettings,sorts} from '../../homepage-studio/review-display.js?v=1'

export function setup({call,run,url,key}){
  const el=id=>document.getElementById(id)
  const form=el('display-form'),sample=el('sample')
  const fields=form.elements, feedback=el('feed-feedback')
  let saved,revision,controller,request,reviews=[]
  function choice(group,key,title,options){
    const label=document.createElement('label'),select=document.createElement('select')
    select.name=key
    for(const [value,text] of Object.entries(options))select.add(new Option(text,value))
    label.append(title,select);el(group).append(label)
  }
  choice('arrangement','layout','Layout',{grid:'Card grid',list:'Single column list',carousel:'Carousel with swipe'})
  choice('arrangement','sort','Default order',sorts)
  choice('arrangement','columns','Desktop columns',{2:'Two',3:'Three',4:'Four'})
  choice('appearance','tone','Background',{cream:'Warm cream',white:'White',sage:'Soft sage'})
  choice('appearance','spacing','Padding',{compact:'Compact',regular:'Regular',roomy:'Spacious'})
  choice('appearance','date','Review dates',{full:'Month, day and year',month:'Month and year',none:'Hide dates'})
  choice('appearance','length','Review text',{0:'Full review',160:'Read more after 160 characters',320:'Read more after 320 characters',500:'Read more after 500 characters'})
  choice('browsing','paging','Navigation',{more:'Load More button',pages:'Previous and next',all:'Show all reviews'})
  const sizes={3:3,4:4,6:6,8:8,9:9,12:12}
  choice('browsing','initial','Reviews per page',sizes)
  choice('browsing','batch','Load More quantity',sizes)
  for(const [key,title] of Object.entries({visible:'Show Google review feed',count:'Show progress count',visitorSort:'Let visitors sort',search:'Let visitors search'})){
    const input=document.createElement('input'),label=document.createElement('label')
    input.type='checkbox';input.name=key;label.append(input,' '+title);el('switches').append(label)
  }
  const values=()=>Object.fromEntries(Object.entries(defaults).map(([key,value])=>{
    const field=fields.namedItem(key)
    return [key,typeof value==='boolean'?field.checked:typeof value==='number'?Number(field.value):field.value]
  }))
  const dirty=()=>!!saved&&Object.entries(values()).some(([key,value])=>value!==saved[key])
  function preview(){
    const settings=values(),carousel=settings.layout==='carousel'
    fields.columns.parentElement.hidden=settings.layout==='list'
    fields.paging.parentElement.hidden=carousel
    fields.initial.parentElement.hidden=carousel||settings.paging==='all'
    fields.batch.parentElement.hidden=carousel||settings.paging!=='more'
    feedback.textContent=dirty()?'Unsaved changes':''
    controller?.abort()
    controller=new AbortController()
    el('feed-empty').textContent=!settings.visible?'Google reviews are hidden. The rating and Maps link remain visible.':!reviews.length?'Live preview unavailable. Reload settings to try again.':''
    sample.hidden=true
    if(reviews.length)render(sample,reviews,settings,controller.signal)
  }
  function fill(settings){
    for(const [name,value] of Object.entries(settings)){
      const field=fields.namedItem(name)
      if(typeof value==='boolean')field.checked=value
      else field.value=value
    }
    preview()
  }
  function clear(){
    request?.abort();controller?.abort();saved=null;revision=null;reviews=[]
    sample.querySelector('.reviews-grid').replaceChildren()
    el('settings-body').hidden=true;el('feed-state').textContent=''
  }
  async function open(){
    if(saved)return
    const state=el('feed-state')
    state.textContent='Loading review settings…'
    try{
      const data=await readSettings()
      saved={...defaults,...data.settings};revision=data.revision
    }catch{state.textContent='Settings unavailable. Try reloading.';return}
    el('settings-body').hidden=false
    fill(saved)
    state.textContent='Checking Google reviews…'
    const current=request=new AbortController()
    fetch(url+'/functions/v1/clinic-reviews?feed=1',{headers:{apikey:key},cache:'no-store',signal:AbortSignal.any([current.signal,AbortSignal.timeout(25000)])})
      .then(r=>r.json()).then(data=>{
        if(current.signal.aborted)return
        state.textContent=data.summary.rating.toFixed(1)+' stars · '+data.summary.count+' Google reviews'
        reviews=data.reviews;preview()
      }).catch(()=>{if(!current.signal.aborted)state.textContent='Live Google reviews unavailable.'})
  }
  el('reload-feed').onclick=()=>{if(!dirty()||confirm('Discard unsaved display changes and reload?'))run(()=>{clear();return open()})}
  el('phone').onclick=e=>{
    const phone=sample.classList.toggle('phone');sample.classList.toggle('wide',!phone)
    e.currentTarget.textContent=phone?'Full width':'Phone width'
    e.currentTarget.setAttribute('aria-pressed',String(phone))
  }
  form.onchange=preview
  el('defaults-feed').onclick=()=>fill(defaults)
  el('undo-feed').onclick=()=>fill(saved)
  el('commit-feed').onclick=()=>run(async()=>{
    if(!dirty()){feedback.textContent='No changes to save.';return}
    feedback.textContent='Saving…'
    try{
      const result=await call('save-review-display',{revision,settings:values()})
      revision=result.revision;saved=result.settings
      feedback.textContent='Saved. Reload Testimonials to see your changes.'
    }catch(error){feedback.textContent=error.message;throw error}
  })
  return {open,clear,dirty}
}
