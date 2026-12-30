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
  }
  function edit(row) {
    reset()
    editing = row.id
    for (const name of ["title","topic","description","cover"]) fields.namedItem(name).value=row[name]
    fields.topic.value=(row.categories?.length?row.categories:[row.topic]).join(", ")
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
    el.textContent=label;el.className="secondary";el.onclick=fn
    return el
  }
  async function refresh(message="") {
    rows=(await call("list")).videos
    byId("topics").replaceChildren(...Array.from(new Set(["Qigong & Movement","Breathing Exercises","Acupressure & Self-Care","Chinese Medicine Education","Nutrition & Lifestyle","Mindfulness & Personal Growth",...rows.flatMap(r=>r.categories?.length?r.categories:[r.topic])]),t=>new Option(t,t)))
    byId("list").replaceChildren(...rows.map(row=>{
      const item=document.createElement("article"), name=document.createElement("div"), meta=document.createElement("small")
      name.textContent=row.title
      meta.textContent=row.topic+" · "+(row.kind==="demo"?"Demo":row.kind==="mp4"?"MP4":"YouTube")+" · "+(row.visible?"Published":"Hidden")
      name.append(meta)
      item.append(name,button("Edit",()=>edit(row)),button(row.visible?"Hide":"Show",()=>run(async()=>{
        await call("visibility",{id:row.id,visible:!row.visible})
        await refresh(row.visible?"Video hidden from the library.":"Video is now public.")
      })))
      return item
    }))
    show(true)
    tell(message)
    try {
      const [selection, response] = await Promise.all([call("featured"),fetch("../../testimonials/")])
      if(!response.ok)throw Error()
      const doc=new DOMParser().parseFromString(await response.text(),"text/html")
      const options=[...doc.querySelectorAll(".reviews-card h3[id]")]
      const choices=Array.from({length:3},(_,i)=>{
        const label=document.createElement("label"), select=document.createElement("select")
        label.textContent="Featured story "+(i+1)
        select.append(new Option("Choose a testimonial",""),...options.map(h=>new Option(h.textContent+" · "+(h.closest("article").querySelector("figcaption strong")?.textContent||""),h.id)))
        select.value=selection.ids[i]||["story-ab","story-sb","story-dg"][i]
        label.append(select);return label
      })
      byId("review-options").replaceChildren(...choices)
      byId("save-featured").onclick=()=>run(async()=>{
        const ids=[...byId("review-options").querySelectorAll("select")].map(s=>s.value)
        if(ids.some(id=>!id)||new Set(ids).size!==3)throw Error("Choose three different testimonials.")
        await call("save-featured",{ids});tell("Homepage testimonials updated.")
      })
    }catch{byId("review-options").textContent="Featured selection unavailable. Refresh to retry."}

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
  byId("refresh").onclick=()=>run(()=>refresh("Library refreshed."))
  editor.onsubmit=e=>{
    e.preventDefault()
    const values = Object.fromEntries(new FormData(editor))
    const file=values.file
    delete values.file
    const thumbnail=values.thumbnailFile; delete values.thumbnailFile
    run(async()=>{
      if(!values.topic.trim() || !values.title.trim())throw Error("Enter a title and a folder.")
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
