(() => {
  "use strict"
  const byId = id => document.getElementById(id)
  const editor = byId("editor"), login = byId("signin"), fields = editor.elements
  const {url,key} = STUDIO_AUTH
  let session = "", editing = null, rows = [], busy = false
  const tell = text => {byId("status").textContent = text}
  const show = signed => {
    byId("workspace").hidden = byId("logout").hidden = !signed
    byId("login").hidden = signed
    if (!signed) {displaySettings?.clear();featured=[];original=[];activeScope="";byId("video-actions").hidden=true;pane("videos");session = ""; rows = []; byId("list").replaceChildren(); byId("review-options").replaceChildren(); reset()}
  }
  async function run(operation) {
    if (busy || dragging) return
    busy = true
    const locked=Array.from(document.querySelectorAll("button:enabled, input:enabled, select:enabled, textarea:enabled"))
    locked.forEach(el=>el.disabled=true)
    try { await operation() }
    catch(error) {tell(error.message || "Please try again.")}
    finally {
      busy = false
      locked.forEach(el=>el.disabled=false)
    }
  }
  async function call(action, values={}) {
    const res = await fetch(url+"/functions/v1/wellness-videos", {
      method:"POST", headers:{apikey:key, Authorization:"Bearer "+session,"Content-Type":"application/json"},
      body:JSON.stringify({action,...values})
    })
    if (res.status===401) {show(false);throw Error("Please sign in again.")}
    const result = await res.json()
    if (!res.ok) throw Error(result.error || "Unable to complete the request. Refresh the library.")
    return result
  }
  const topics=byId("topics"), custom=byId("custom-topic")
  const defaults=["Qigong & Movement","Breathing Exercises","Acupressure & Self-Care","Chinese Medicine Education","Nutrition & Lifestyle","Mindfulness & Personal Growth"]
  const rowTopics=row=>row.categories?.length?row.categories:[row.topic]
  const selectedTopics=()=>Array.from(topics.querySelectorAll(":checked"),c=>c.value)
  function topicStatus(message=""){
    byId("topic-status").textContent=message || selectedTopics().length+" of 8 selected"
  }
  function renderTopics(selected=[]){
    const names=new Set([...selected,...defaults,...rows.flatMap(rowTopics)])
    topics.replaceChildren()
    for(const name of names){
      if(!name)continue
      const label=document.createElement("label"),input=document.createElement("input")
      input.type="checkbox";input.value=name;input.checked=selected.includes(name)
      label.append(input,name);topics.append(label)
    }
    topicStatus()
  }
  topics.onchange=e=>{
    if(selectedTopics().length>8){e.target.checked=false;topicStatus("Uncheck a category before selecting another.")}
    else topicStatus()
  }
  function addTopic(){
    const name=custom.value.trim().replace(/\s+/g," ")
    if(!name || name.includes(",")){custom.focus();topicStatus("Enter one category name at a time.");return}
    const match=Array.from(topics.querySelectorAll("input")).find(c=>c.value.toLowerCase()===name.toLowerCase())
    if(match?.checked || selectedTopics().length<8){
      if(match){match.checked=true;topicStatus()}
      else renderTopics([...selectedTopics(),name])
      custom.value=""
      custom.focus()
    }else topicStatus("Uncheck a category before adding another.")
  }
  byId("add-topic").onclick=addTopic
  custom.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();addTopic()}}
  const preview=byId("preview")
  let localImage=""
  function thumbnailUrl(row){
    if(row?.thumbnail)return url+"/storage/v1/object/public/wellness-videos/"+encodeURIComponent(row.thumbnail)
    if(row?.kind==="youtube")return "https://i.ytimg.com/vi/"+row.source+"/hqdefault.jpg"
    return ""
  }
  function previewImage(){
    if(localImage)URL.revokeObjectURL(localImage)
    const file=fields.thumbnailFile.files[0]
    localImage=file?URL.createObjectURL(file):""
    let src=localImage||thumbnailUrl(rows.find(r=>r.id===editing))
    if(!src&&!editing&&fields.kind.value==="youtube"){
      try{src=thumbnailUrl({kind:"youtube",source:youtubeId(fields.link.value)})}catch{}
    }
    preview.hidden=!src
    if(src)preview.src=src
    else preview.removeAttribute("src")
  }
  preview.onerror=()=>{preview.hidden=true}
  fields.thumbnailFile.onchange=previewImage
  let lookupTimer,lookupVersion=0,loadingDetails=false
  const imported=new Map()
  const lookup=byId("lookup")
  function clearLookup(){
    clearTimeout(lookupTimer);lookupVersion++;loadingDetails=false
    for(const [field,value] of imported)if(field.value===value)field.value=""
    imported.clear();lookup.textContent=""
  }
  fields.link.oninput=()=>{
    previewImage()
    clearLookup()
    const version=lookupVersion
    if(!fields.link.value)return
    let source
    try{source=youtubeId(fields.link.value)}catch{lookup.textContent="Paste a full YouTube video or Shorts link.";return}
    loadingDetails=true
    lookup.textContent="Getting video details…"
    lookupTimer=setTimeout(async()=>{
      let data
      try{data=await call("youtube-details",{source})}catch{data={}}
      if(version!==lookupVersion)return
      loadingDetails=false
      const notes=[]
      for(const name of ["title","description"]){
        const field=fields.namedItem(name)
        if(field.value)continue
        const text=data[name]?.trim()
        if(!text){notes.push("No "+name+" available. Enter it manually.");continue}
        const short=text.length>field.maxLength
        field.value=short?text.slice(0,field.maxLength-1).replace(/[\uD800-\uDBFF]$/,"").trimEnd()+"…":text
        imported.set(field,field.value)
        if(short || /(?:\.\.\.|…)$/.test(text))notes.push("Review the shortened "+name+".")
      }
      lookup.textContent=notes.join(" ")||"Review the video details below before publishing."
    },300)
  }
  function updateSource() {
    clearLookup()
    const mp4 = fields.kind.value==="mp4"
    byId("media").hidden = Boolean(editing)
    byId("youtube").hidden = mp4
    byId("upload").hidden = !mp4
    fields.file.required = !editing && mp4
    fields.link.required = !editing && !mp4
    if (mp4) fields.link.value=""
    else fields.file.value=""
    previewImage()
  }
  function reset() {
    byId("new-video").textContent="+ Add video"
    editing = null
    clearLookup()
    editor.reset()
    renderTopics()
    byId("notice").hidden = false
    byId("cancel").hidden = true
    byId("heading").textContent="Add a video"
    byId("save").textContent="Publish video"
    updateSource()
  }
  function edit(row) {
    reset()
    editing = row.id
    pane("compose");byId("new-video").textContent="Edit video"
    for (const name of ["title","description"]) fields.namedItem(name).value=row[name]
    renderTopics(rowTopics(row))
    byId("heading").textContent="Edit video details"
    byId("save").textContent="Save changes"
    byId("notice").hidden = true
    byId("cancel").hidden = false
    tell("")
    updateSource()
    byId("heading").scrollIntoView()
    fields.namedItem("title").focus()
  }
  function button(label, fn) {
    const el=document.createElement("button")
    el.type="button";el.textContent=label;el.className="secondary";el.onclick=fn
    return el
  }
  function moveButton(step, title, fn) {
    const b=button(step<0?"↑":"↓",fn)
    b.classList.add("move")
    b.setAttribute("aria-label","Move "+title+(step<0?" up":" down"))
    return b
  }
  const list=byId("list"), stories=byId("review-options"), scope=byId("scope")
  const order=box=>Array.from(box.children,n=>n.dataset.id)
  let original=[], featured=[], dragging=false
  const changed=()=>!byId("video-actions").hidden
  const selected=()=>Array.from(stories.querySelectorAll("select"),s=>s.value)
  const storyDirty=()=>featured.length && selected().join()!==featured.join()
  let displaySettings
  function pane(id){
    for(const b of document.querySelectorAll("[data-pane]")){
      const active=b.dataset.pane===id
      b.setAttribute("aria-pressed",String(active))
      byId(b.dataset.pane).hidden=!active
    }
    tell("")
    if(id==="display")run(async()=>{
      if(!displaySettings){
        const module=await import("./settings.js?v=1")
        displaySettings=module.setup({call,run,url,key})
      }
      await displaySettings.open()
    })
  }
  document.querySelectorAll("[data-pane]").forEach(b=>b.onclick=()=>pane(b.dataset.pane))
  window.addEventListener("beforeunload",e=>{
    if(changed()||storyDirty()||displaySettings?.dirty()){e.preventDefault();e.returnValue=""}
  })
  function renumber(box){
    Array.from(box.children).forEach((row,i)=>{
      row.querySelector(".number").textContent=i+1
      if(box===stories){
        row.querySelector(".slot").textContent="Featured story "+(i+1)
        row.querySelector(".grip").setAttribute("aria-label","Drag story "+(i+1)+" or use arrow keys")
        row.querySelectorAll(".move").forEach((b,j)=>b.setAttribute("aria-label","Move story "+(i+1)+(j?" down":" up")))
      }
    })
    if(box===list)byId("video-actions").hidden=JSON.stringify(original)===JSON.stringify(order(list))
    else byId("save-featured").textContent=storyDirty()?"Save changes":"Save testimonials"
  }
  function sortable(box,row,title){
    row.classList.add("entry")
    const grip=button("⠿",()=>{}), number=document.createElement("span")
    grip.className="grip";number.className="number";grip.append(number)
    grip.setAttribute("aria-label","Drag "+title+" or use arrow keys")
    const actions=document.createElement("div");actions.className="actions"
    row.prepend(grip);row.append(actions)
    function move(index){
      const items=Array.from(box.children),from=items.indexOf(row)
      if(!items[index]||index===from||busy)return
      box.insertBefore(row,index<from?items[index]:items[index].nextSibling)
      renumber(box)
      grip.focus({preventScroll:true})
      row.scrollIntoView({block:"nearest"})
      tell((box===stories?"Story":title)+" moved to position "+(index+1)+". Save to publish.")
    }
    for(const step of [-1,1])actions.append(moveButton(step,title,()=>move(Array.from(box.children).indexOf(row)+step)))
    grip.onkeydown=e=>{
      if(["ArrowDown","ArrowUp"].includes(e.key)){
        e.preventDefault()
        move(Array.from(box.children).indexOf(row)+(e.key==="ArrowUp"?-1:1))
      }
    }
    grip.onpointerdown=e=>{
      if(e.button!==0||busy||dragging||!e.isPrimary)return
      dragging=true
      grip.setPointerCapture(e.pointerId)
      const ghost=document.createElement("div")
      ghost.className="ghost";ghost.textContent=row.querySelector("select")?.selectedOptions[0]?.text||title
      document.body.append(ghost);row.classList.add("lifted")
      let target=row,y=e.clientY,frame
      const locate=()=>{
        const items=Array.from(box.children)
        target.classList.remove("target")
        target=items.reduce((a,b)=>{
          const distance=n=>{const r=n.getBoundingClientRect();return Math.abs(y-r.top-r.height/2)}
          return distance(a)<distance(b)?a:b
        })
      }
      const track=()=>{
        locate()
        if(target!==row)target.classList.add("target")
        ghost.style.top=Math.max(0,y-54)+"px"
        ghost.style.left=Math.min(innerWidth-ghost.offsetWidth-6,Math.max(4,e.clientX-15))+"px"
        if(y<65||y>innerHeight-85)window.scrollBy(0,y<65?-10:10)
        frame=requestAnimationFrame(track)
      }
      function end(commit){
        cancelAnimationFrame(frame)
        dragging=false;ghost.remove();row.classList.remove("lifted");target.classList.remove("target")
        grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null
        window.removeEventListener("keydown",escape)
        if(grip.hasPointerCapture(e.pointerId))grip.releasePointerCapture(e.pointerId)
        if(commit)move(Array.from(box.children).indexOf(target))
      }
      function escape(event){if(event.key==="Escape")end(false)}
      grip.onpointermove=event=>{y=event.clientY}
      grip.onpointerup=event=>{y=event.clientY;locate();end(true)}
      grip.onpointercancel=grip.onlostpointercapture=()=>end(false)
      window.addEventListener("keydown",escape)
      track()
    }
    return actions
  }
  function renderVideos(){
    const series=scope.value
    const current=series?rows.filter(r=>r.series===series).sort((a,b)=>a.series_order-b.series_order):rows
    original=current.map(r=>r.id)
    byId("counts").textContent=current.length+" videos · "+current.filter(r=>r.visible).length+" published · "+current.filter(r=>!r.visible).length+" hidden"
    byId("instructions").textContent=series?"Arrange lessons in "+series+". This changes their series positions only.":"Arrange the public library. New videos appear first."
    list.replaceChildren(...current.map(row=>{
      const item=document.createElement("article"), info=document.createElement("div"), meta=document.createElement("small")
      item.dataset.id=row.id;info.className="info"
      const img=document.createElement("img");img.alt="";img.loading="lazy"
      img.src=thumbnailUrl(row)||"../../images/education/"+row.cover+".webp"
      const name=document.createElement("strong");name.textContent=row.title
      meta.textContent=[row.series&&row.series+" · "+row.series_order,row.topic,row.kind==="demo"?"Demo":row.kind==="mp4"?"MP4":"YouTube"].filter(Boolean).join(" · ")
      const badge=document.createElement("span");badge.className=row.visible?"badge":"badge off"
      badge.textContent=row.visible?"Published":"Hidden"
      info.append(name,meta,badge);item.append(img,info)
      const actions=sortable(list,item,row.title)
      actions.append(button("Edit",()=>{if(!changed() && !editing)edit(row);else tell("Save or reset your order, or finish the current edit first.")}),
        button(row.visible?"Hide":"Show",()=>run(async()=>{
          if(changed())throw Error("Save or reset your order first.")
          await call("visibility",{id:row.id,visible:!row.visible})
          await refresh(row.visible?"Video hidden.":"Video published.")
        })))
      return item
    }))
    renumber(list)
  }
  let activeScope=""
  scope.onchange=()=>{
    if(changed()){scope.value=activeScope;tell("Save or reset your order before switching lists.");return}
    activeScope=scope.value;tell("");renderVideos()
  }
  byId("reset-order").onclick=()=>{renderVideos();tell("Order reset.")}
  byId("save-order").onclick=()=>run(async()=>{
    if(editing)throw Error("Finish your video edit before saving the order.")
    await call("reorder",{series:scope.value,previous:original,ids:order(list)})
    await refresh(scope.value?"Series order saved.":"Library order saved.")
  })
  function renderStories(options){
    stories.replaceChildren(...featured.map((id,i)=>{
      const row=document.createElement("div"),label=document.createElement("label"),select=document.createElement("select")
      const slot=document.createElement("span"),quote=document.createElement("small")
      slot.className="slot";label.className="info";row.className="story"
      select.append(new Option("Choose a testimonial",""),...options.map(h=>new Option(h.textContent+" · "+(h.closest("article").querySelector("figcaption strong")?.textContent||""),h.id)))
      select.value=id
      const preview=()=>{
        const text=options.find(h=>h.id===select.value)?.closest("article").querySelector(".reviews-full p,.reviews-short p")?.textContent||""
        quote.textContent=text.length>130?text.slice(0,127)+"…":text
      }
      select.onchange=()=>{preview();renumber(stories);tell(new Set(selected()).size<5?"Choose five different stories.":"")}
      preview();label.append(slot,select,quote);row.append(label)
      sortable(stories,row,"story "+(i+1))
      return row
    }))
    renumber(stories)
  }
  async function refresh(message="", refreshStories=false) {
    rows=(await call("list")).videos
    renderTopics(selectedTopics())
    scope.replaceChildren(new Option("All videos",""),...Array.from(new Set(rows.map(r=>r.series).filter(Boolean)),s=>new Option(s,s)))
    scope.parentElement.hidden=scope.options.length<2
    scope.value=activeScope
    if(scope.selectedIndex<0)scope.selectedIndex=0
    activeScope=scope.value
    renderVideos()
    show(true)
    tell(message)
    if(!refreshStories && byId("review-options").querySelector("select"))return
    try {
      const [selection, response] = await Promise.all([call("featured"),fetch("../../testimonials/")])
      if(!response.ok)throw Error()
      const doc=new DOMParser().parseFromString(await response.text(),"text/html")
      const options=[...doc.querySelectorAll(".reviews-card h3[id]")]
      featured=[...new Set([...selection.ids,"story-ab","story-sb","story-dg","story-pp","story-ch"])].slice(0,5)
      renderStories(options)
      byId("save-featured").disabled=false
      byId("reset-stories").onclick=()=>{renderStories(options);tell("Selection reset.")}
      byId("save-featured").onclick=()=>run(async()=>{
        const ids=[...byId("review-options").querySelectorAll("select")].map(s=>s.value)
        if(ids.some(id=>!id)||new Set(ids).size!==5)throw Error("Choose five different testimonials.")
        await call("save-featured",{ids});featured=ids;renumber(stories);tell("Homepage testimonials updated.")
      })
    }catch{byId("save-featured").onclick=null;byId("review-options").textContent="Featured selection unavailable. Refresh to retry."}

  }
  function youtubeId(value) {
    const link=new URL(value), host=link.hostname.replace(/^(www|m|music)\./,"")
    const parts=link.pathname.split("/")
    const id=host==="youtu.be"?parts[1]:host==="youtube.com"?
      (parts[1]==="watch"?link.searchParams.get("v"):["shorts","embed","live"].includes(parts[1])?parts[2]:""):""
    if(!/^https?:$/.test(link.protocol) || !/^[\w-]{11}$/.test(id||""))throw Error("Paste the link to an individual YouTube video or Short.")
    return id
  }
  login.onsubmit=e=>{
    e.preventDefault()
    const email=login.elements.email.value.trim(),password=login.elements.password.value
    login.elements.password.value=""
    run(async()=>{
      tell("Signing in…")
      const res=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",
        headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({email,password})})
      if(!res.ok) throw Error("Unable to sign in. Check your publisher email and password.")
      session=(await res.json()).access_token
      try {await refresh()} catch(error){show(false);throw error}
    }).then(()=>{if(session&&location.hash==="#review-settings")pane("display")})
  }
  byId("logout").onclick=()=>run(async()=>{
    const auth=session;show(false);login.reset();tell("Signed out of Video Studio.")
    await fetch(url+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+auth}})
  })
  fields.kind.onchange=updateSource
  byId("cancel").onclick=()=>{reset();pane("videos")}
  byId("refresh").onclick=()=>changed()||storyDirty()?tell("Save or reset changes before refreshing."):run(()=>refresh("Library refreshed.",true))
  editor.onsubmit=e=>{
    e.preventDefault()
    if(changed()){tell("Save or reset the video order first.");return}
    if(loadingDetails){lookup.textContent="Please wait for the video details before publishing.";lookup.scrollIntoView({block:"center"});return}
    if(custom.value.trim()){addTopic();if(custom.value.trim())return}
    const values = Object.fromEntries(new FormData(editor))
    values.cover=rows.find(r=>r.id===editing)?.cover||"breath"
    values.autoThumbnail=true
    values.categories=selectedTopics()
    values.topic=values.categories[0]
    if(!values.topic){topicStatus("Select at least one category.");topics.querySelector("input").focus();return}
    const file=values.file
    delete values.file
    const thumbnail=values.thumbnailFile; delete values.thumbnailFile
    run(async()=>{
      if(!values.title.trim())throw Error("Enter a video title.")
      if(thumbnail?.size){if(thumbnail.size>2*1024*1024||!["image/jpeg","image/png","image/webp"].includes(thumbnail.type))throw Error("Choose a JPG, PNG or WebP under 2 MB.");const upload=await call("upload-thumbnail",{type:thumbnail.type});const uploaded=await fetch(upload.url,{method:"PUT",headers:{"Content-Type":thumbnail.type,"x-upsert":"false"},body:thumbnail});if(!uploaded.ok)throw Error("Thumbnail upload failed.");values.thumbnail=upload.path}
      if(editing) values.id=editing
      else if(values.kind==="youtube") values.source=youtubeId(values.link)
      else {
        if(!file?.size || file.size>25*1024*1024 || !/\.mp4$/i.test(file.name)) throw Error("Choose an MP4 file up to 25 MB.")
        tell("Uploading video…")
        const upload=await call("upload")
        const res=await fetch(upload.url,{method:"PUT",headers:{"Content-Type":"video/mp4","x-upsert":"false"},body:file})
        if(!res.ok) throw Error("Upload failed. Check your MP4 and connection, then try again.")
        values.source=upload.path
      }
      delete values.link
      tell("Saving…")
      await call("save",values)
      const message=editing?"Video details saved.":"Video published. Open the library to watch it."
      reset()
      pane("videos");activeScope=""
      await refresh(message)
    })
  }
  reset()
})()
