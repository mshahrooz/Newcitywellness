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
    if (!signed) {session = ""; rows = []; byId("list").replaceChildren(); byId("review-options").replaceChildren(); reset()}
  }
  async function run(operation) {
    if (busy) return
    busy = true
    document.querySelectorAll("button, input, select").forEach(el=>el.disabled=true)
    try { await operation() }
    catch(error) {tell(error.message || "Please try again.")}
    finally {
      busy = false
      document.querySelectorAll("button, input, select").forEach(el=>el.disabled=false)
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
  function updateSource() {
    const mp4 = fields.kind.value==="mp4"
    byId("media").hidden = Boolean(editing)
    byId("youtube").hidden = mp4
    byId("upload").hidden = !mp4
    fields.file.required = !editing && mp4
    fields.link.required = !editing && !mp4
    if (mp4) fields.link.value=""
    else fields.file.value=""
  }
  function reset() {
    editing = null
    editor.reset()
    byId("notice").hidden = false
    byId("cancel").hidden = true
    byId("heading").textContent="Add a video"
    byId("save").textContent="Publish video"
    updateSource()
    seriesFields()
  }
  function edit(row) {
    reset()
    editing = row.id
    for (const name of ["title","topic","description","cover"]) fields.namedItem(name).value=row[name]
    fields.topic.value=(row.categories?.length?row.categories:[row.topic]).join(", ")
    fields.series.value=row.series||""
    fields.series_order.value=row.series_order||""
    seriesFields()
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
  function seriesFields() {
    const series=fields.series.value.trim()
    fields.series_order.required=!!series
    if (!series) fields.series_order.value=""
    else if (!fields.series_order.value || !editing) {
      const used=rows.filter(r=>r.series===series&&r.id!==editing).map(r=>r.series_order)
      fields.series_order.value=1+Math.max(0,...used)
    }
  }
  fields.series.oninput=seriesFields
  fields.series_order.onfocus=()=>fields.series_order.select()
  async function refresh(message="", refreshStories=false) {
    rows=(await call("list")).videos
    byId("topics").replaceChildren(...Array.from(new Set(["Qigong & Movement","Breathing Exercises","Acupressure & Self-Care","Chinese Medicine Education","Nutrition & Lifestyle","Mindfulness & Personal Growth",...rows.flatMap(r=>r.categories?.length?r.categories:[r.topic])]),t=>new Option(t,t)))
    byId("series-names").replaceChildren(...Array.from(new Set(["Ba Duan Jin",...rows.map(r=>r.series).filter(Boolean)]),s=>new Option(s,s)))
    rows.sort((a,b)=>(a.series||"").localeCompare(b.series||"") || a.series_order-b.series_order)
    byId("list").replaceChildren(...rows.map((row,i)=>{
      const item=document.createElement("article"), name=document.createElement("div"), meta=document.createElement("small")
      name.textContent=(row.series?row.series+" · "+row.series_order+". ":"")+row.title
      meta.textContent=row.topic+" · "+(row.kind==="demo"?"Demo":row.kind==="mp4"?"MP4":"YouTube")+" · "+(row.visible?"Published":"Hidden")
      name.append(meta)
      item.append(name)
      if(row.series) for(const step of [-1,1]){
        const other=rows[i+step]
        if(other?.series!==row.series)continue
        item.append(moveButton(step,row.title,()=>run(async()=>{
          if(editing)throw Error("Save or cancel your video edit before reordering.")
          await call("swap",{id:row.id,other:other.id,series:row.series,position:row.series_order,otherPosition:other.series_order})
          await refresh("Series order updated.")
        })))
      }
      item.append(button("Edit",()=>edit(row)),button(row.visible?"Hide":"Show",()=>run(async()=>{
        await call("visibility",{id:row.id,visible:!row.visible})
        await refresh(row.visible?"Video hidden from the library.":"Video is now public.")
      })))
      return item
    }))
    show(true)
    tell(message)
    if(!refreshStories && byId("review-options").querySelector("select"))return
    try {
      const [selection, response] = await Promise.all([call("featured"),fetch("../../testimonials/")])
      if(!response.ok)throw Error()
      const doc=new DOMParser().parseFromString(await response.text(),"text/html")
      const options=[...doc.querySelectorAll(".reviews-card h3[id]")]
      const ids=[...new Set([...selection.ids,"story-ab","story-sb","story-dg","story-pp","story-ch"])].slice(0,5)
      const choices=ids.map((id,i)=>{
        const label=document.createElement("label"), select=document.createElement("select")
        label.textContent="Featured story "+(i+1)
        select.append(new Option("Choose a testimonial",""),...options.map(h=>new Option(h.textContent+" · "+(h.closest("article").querySelector("figcaption strong")?.textContent||""),h.id)))
        select.value=id
        label.append(select)
        const row=document.createElement("div")
        row.className="story";row.append(label)
        for(const step of [-1,1]) {
          if(i+step<0||i+step>=ids.length)continue
          row.append(moveButton(step,"story "+(i+1),()=>{
            const other=choices[i+step].querySelector("select")
            const value=other.value;other.value=select.value;select.value=value
            other.focus()
          }))
        }
        return row
      })
      byId("review-options").replaceChildren(...choices)
      byId("save-featured").onclick=()=>run(async()=>{
        const ids=[...byId("review-options").querySelectorAll("select")].map(s=>s.value)
        if(ids.some(id=>!id)||new Set(ids).size!==5)throw Error("Choose five different testimonials.")
        await call("save-featured",{ids});tell("Homepage testimonials updated.")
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
  for(const [i,name] of ["breath","listen","tea","walk","color","evening"].entries()){
    const label=document.createElement("label"), radio=document.createElement("input"), img=document.createElement("img")
    radio.type="radio";radio.name="cover";radio.value=name;radio.defaultChecked=i===0
    img.alt=["Peach hills","Green lake","Golden sunset","Green forest","Pink sky","Blue evening"][i]
    img.src="../../images/education/"+name+".webp"
    label.append(radio,img);byId("covers").append(label)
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
    })
  }
  byId("logout").onclick=()=>run(async()=>{
    const auth=session;show(false);login.reset();tell("Signed out of Video Studio.")
    await fetch(url+"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+auth}})
  })
  fields.kind.onchange=updateSource
  byId("cancel").onclick=reset
  byId("refresh").onclick=()=>run(()=>refresh("Library refreshed.",true))
  editor.onsubmit=e=>{
    e.preventDefault()
    const values = Object.fromEntries(new FormData(editor))
    const file=values.file
    delete values.file
    const thumbnail=values.thumbnailFile; delete values.thumbnailFile
    run(async()=>{
      if(!values.topic.trim() || !values.title.trim())throw Error("Enter a title and a folder.")
      if(values.series.trim()&&!values.series_order)throw Error("Choose a position in the series.")
      values.categories=[...new Set(values.topic.split(",").map(t=>t.trim()).filter(Boolean))];values.topic=values.categories[0]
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
      await refresh(message)
    })
  }
  reset()
})()
