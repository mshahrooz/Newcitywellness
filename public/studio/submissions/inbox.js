(()=>{
  'use strict'
  const {url,key}=STUDIO_AUTH
  const $=id=>document.getElementById(id)
  const tell=text=>$('notice').textContent=text
  const date=value=>new Date(value).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'})
  const node=(tag,text,cls='')=>{
    const n=document.createElement(tag);n.textContent=text;n.className=cls;return n
  }
  let token='',offset=0,serial=0,selected=null,timer
  const dialog=$('record')
  function clear(){
    serial++;clearTimeout(timer);token='';selected=null;offset=0
    dialog.close()
    for(const id of ['who','message','when','entries','range','problem'])$(id).replaceChildren()
    for(const id of ['phone','email','reply'])$(id).removeAttribute('href')
    $('phone').textContent=$('email').textContent=$('notes').value=$('search').value=$('filter').value=''
    for(const id of ['total','closed','fresh','open'])$(id).textContent='—'
    $('signin').reset();$('inbox').hidden=$('logout').hidden=true;$('login').hidden=false
    tell('')
  }
  async function call(body){
    const auth=token
    const res=await fetch(url+'/functions/v1/contact-inbox',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+auth,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000),cache:'no-store'})
    if(!auth||token!==auth)throw Error('Signed out.')
    if(res.status===401||res.status===403){clear();tell('Sign in with an authorized Studio publisher account.');throw Error('Publisher access required.')}
    const data=await res.json()
    if(!res.ok)throw Error(data.error||'Request failed.')
    return data
  }
  function view(row){
    selected=row
    $('who').textContent=row.name||'Website visitor'
    $('when').textContent=date(row.received_at)+' · New York'
    $('email').textContent=row.email
    const mail='mailto:'+encodeURIComponent(row.email).replace('%40','@')
    $('email').href=$('reply').href=mail
    $('phone').textContent=row.phone;$('phone').href='tel:'+row.phone.replace(/[^+0-9]/g,'')
    $('message').textContent=row.message;$('status').value=row.status;$('notes').value=row.notes
    $('problem').textContent=''
    dialog.showModal()
  }
  function entry(row){
    const b=node('button','','entry')
    const contact=node('span','','contact')
    contact.append(node('b',row.name||'Website visitor'),node('em',row.email),node('em',row.phone))
    b.append(node('span',date(row.received_at)),contact,node('span',row.message,'summary'),node('span',row.status,'tag '+row.status))
    b.onclick=()=>view(row)
    return b
  }
  const filters=()=>({search:$('search').value.trim(),status:$('filter').value})
  async function load(start=0){
    if(!token)return
    clearTimeout(timer)
    const request=++serial
    $('prev').disabled=$('next').disabled=true
    $('range').textContent='Loading…'
    try{
      const data=await call({action:'list',offset:start,...filters()})
      if(request!==serial)return
      if(start&&start>=data.matches)return load(Math.max(0,start-15))
      offset=start
      $('inbox').hidden=$('logout').hidden=false;$('login').hidden=true
      for(const id of ['total','fresh','closed'])$(id).textContent=data[id]
      $('open').textContent=data.total-data.closed
      $('entries').replaceChildren(...data.rows.map(entry))
      const end=start+data.rows.length
      $('range').textContent=data.matches?(start+1)+'–'+end+' of '+data.matches:data.total?'No matching inquiries.':'No submissions yet.'
      $('prev').disabled=!offset;$('next').disabled=end>=data.matches
      tell('')
    }catch{
      if(request===serial){$('range').textContent='Could not refresh.';tell('Unable to load submissions. Please try again.')}
    }
  }
  $('signin').onsubmit=async e=>{
    e.preventDefault()
    const form=e.currentTarget,button=form.querySelector('button')
    button.disabled=true;tell('Signing in…')
    const body=JSON.stringify(Object.fromEntries(new FormData(form)))
    form.elements.password.value=''
    try{
      const res=await fetch(url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body,signal:AbortSignal.timeout(15000)})
      if(!res.ok)throw Error()
      token=(await res.json()).access_token
      await load()
    }catch{tell('Sign-in failed. Check your Studio credentials and try again.')}
    finally{button.disabled=false}
  }
  $('logout').onclick=()=>{
    const auth=token;clear()
    fetch(url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+auth}}).catch(()=>{})
  }
  window.addEventListener('pagehide',clear)
  $('search').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>load(),300)}
  $('filter').onchange=()=>load()
  $('refresh').onclick=()=>load(offset)
  $('prev').onclick=()=>load(offset-15)
  $('next').onclick=()=>load(offset+15)
  $('close').onclick=()=>dialog.close()
  $('edit').onsubmit=async e=>{
    e.preventDefault()
    const button=e.currentTarget.querySelector('button:not([type])')
    button.disabled=true;$('close').disabled=true
    try{
      await call({action:'update',id:selected.id,revision:selected.revision,status:$('status').value,notes:$('notes').value})
      dialog.close();await load(offset)
    }catch(error){$('problem').textContent=error.message}
    finally{button.disabled=false;$('close').disabled=false}
  }
  function cell(value){
    const s=String(value??'')
    return '"'+(/^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
  }
  $('csv').onclick=async()=>{
    const button=$('csv')
    button.disabled=true;button.textContent='Exporting…'
    try{
      const params={action:'list',export:true,...filters()}
      const lines=['Received UTC,Name,Email,Phone,Message,Status,Private notes']
      let index=0
      for(;;){
        const data=await call({...params,offset:index})
        if(!data.rows.length)break
        params.before??=data.rows[0].received_at
        for(const r of data.rows)lines.push([r.received_at,r.name,r.email,r.phone,r.message,r.status,r.notes].map(cell).join(','))
        index+=data.rows.length
        if(index>=data.matches)break
      }
      if(!index)return tell('No matching inquiries to export.')
      const link=node('a','')
      link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}))
      link.download='clinic-inquiries-'+new Date().toISOString().slice(0,10)+'.csv'
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    }catch{if(token)tell('Export failed. Please try again.')}
    finally{button.disabled=false;button.textContent='Export CSV ↓'}
  }
})()
