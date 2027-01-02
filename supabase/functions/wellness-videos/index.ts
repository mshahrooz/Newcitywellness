// Separate from Page Studio's Git publisher. Only existing confirmed publishers may write.
import { createClient } from "npm:@supabase/supabase-js@2"

const origin = "https://mshahrooz.github.io"
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Cache-Control": "no-store"
}
const reply = (value: unknown, status = 200) => Response.json(value, { status, headers })
const bucket = "wellness-videos"
const covers = ["breath", "listen", "tea", "walk", "color", "evening"]
const clean = (value: unknown) => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : ""

// Read only public preview fields from a fixed YouTube URL, never a supplied host.
async function youtubeDetails(id: string) {
  const watch="https://www.youtube.com/watch?v="+id
  const signal=AbortSignal.timeout(9000)
  const fallback=fetch("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent(watch),{signal})
    .then(async res=>res.ok?clean((await res.json()).title):"").catch(()=>"")
  let title="",description=""
  try {
    const res=await fetch(watch,{signal:AbortSignal.timeout(6500),headers:{"Accept-Language":"en"}})
    if(res.ok && res.body){
      const reader=res.body.pipeThrough(new TextDecoderStream()).getReader()
      let html=""
      try{
        while(html.length<1500000){
          const {done,value}=await reader.read()
          if(done)break
          html+=value
          if(html.includes("</head>") || /<meta property="og:description"[^>]*>/.test(html))break
        }
      }finally{reader.cancel().catch(()=>{})}
      const entities:Record<string,string>={amp:"&",quot:'"',lt:"<",gt:">",apos:"'",nbsp:" "}
      const decode=(s:string)=>clean(s.replace(/&(amp|quot|lt|gt|apos|nbsp|#\d+|#x[\da-f]+);/gi,(_,code:string)=>{
        if(code[0]!=="#")return entities[code.toLowerCase()]
        const n=code[1].toLowerCase()==="x"?parseInt(code.slice(2),16):Number(code.slice(1))
        return n<=0x10ffff?String.fromCodePoint(n):""
      }))
      title=decode(html.match(/<meta property="og:title" content="([^"]*)"/i)?.[1]||"")
      description=decode(html.match(/<meta property="og:description" content="([^"]*)"/i)?.[1]||"")
    }
  }catch{/* oEmbed can still supply a title. */}
  return {title:title||await fallback,description}
}

Deno.serve(async req => {
  if (req.headers.has("origin") && req.headers.get("origin") !== origin) return new Response(null,{status:403})
  if (req.method === "OPTIONS") return new Response(null,{headers})
  if (req.method !== "POST") return reply({error:"Use POST."},405)
  try {
    const token = req.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1]
    if (!token) return reply({error:"Sign in to Studio."},401)
    const allowed = (Deno.env.get("STUDIO_PUBLISHER_IDS") || "").split(/[\s,]+/)
    const db = createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      {auth:{persistSession:false,autoRefreshToken:false}})
    const {data:{user},error} = await db.auth.getUser(token)
    if (error || !user) return reply({error:"Sign in again."},401)
    if (!user.email_confirmed_at || user.is_anonymous || !allowed.includes(user.id))
      return reply({error:"A Studio publisher account is required."},403)

    const body = await req.json()
    if(body.action==="youtube-details"){
      const source=clean(body.source)
      if(!/^[A-Za-z0-9_-]{11}$/.test(source))return reply({error:"Invalid YouTube video ID."},400)
      return reply(await youtubeDetails(source))
    }
    if(body.action==="save-review-display"){
      const input=body.settings
      const choices:Record<string,(string|boolean|number)[]>={
        layout:["grid","list","carousel"],sort:["new","old","high","low","long"],
        columns:[2,3,4],initial:[3,4,6,8,9,12],batch:[3,4,6,8,9,12],
        tone:["cream","white","sage"],spacing:["compact","regular","roomy"],
        length:[0,160,320,500],date:["full","month","none"],
        visible:[true,false],count:[true,false],visitorSort:[true,false],search:[true,false],
        paging:["more","pages","all"]
      }
      const settings:Record<string,unknown>={}
      for(const [key,options] of Object.entries(choices)){
        if(!options.includes(input?.[key]))return reply({error:"Invalid review setting: "+key},400)
        settings[key]=input[key]
      }
      if(typeof body.revision!=="string"||!/^[a-f0-9-]{36}$/.test(body.revision))return reply({error:"Refresh the settings."},400)
      const {data,error}=await db.from("wellness_review_display").update({settings,revision:crypto.randomUUID()})
        .eq("id","google").eq("revision",body.revision).select("settings,revision").maybeSingle()
      if(error)throw error
      if(!data)return reply({error:"Another publisher changed these settings. Reload settings before saving."},409)
      return reply(data)
    }
    const videos = () => db.from("wellness_videos")
    const files = db.storage.from(bucket)
    if (body.action === "featured") {
      const {data,error}=await db.from("wellness_featured_testimonials").select("review_ids").eq("id","home").maybeSingle()
      if(error)throw error
      return reply({ids:data?.review_ids||[]})
    }
    if (body.action === "save-featured") {
      const ids: string[]=Array.isArray(body.ids)?(body.ids as unknown[]).map(clean):[]
      if(ids.length!==5||new Set(ids).size!==5||ids.some(id=>!/^story-[a-z]{1,12}$/.test(id)))return reply({error:"Choose five different testimonials."},400)
      const {error}=await db.from("wellness_featured_testimonials").upsert({id:"home",review_ids:ids})
      if(error)throw error
      return reply({ids})
    }
    if (body.action === "reorder") {
      const valid = (ids: unknown) => Array.isArray(ids) && ids.length>0 &&
        ids.every(id=>typeof id==="string" && id.length<=128) && new Set(ids).size===ids.length
      if (!valid(body.ids) || !valid(body.previous) || typeof body.series!=="string")
        return reply({error:"Invalid video order."},400)
      const {data,error}=await db.rpc("order_wellness_videos",{
        scope_name:clean(body.series)||null, previous_ids:body.previous, ordered_ids:body.ids
      })
      if(error)throw error
      if(!data)return reply({error:"The library changed. Reset your order and refresh before trying again."},409)
      return reply({ok:true})
    }
    if (body.action === "swap") {
      const {data,error}=await db.rpc("swap_wellness_videos", {
        first_id: clean(body.id), second_id: clean(body.other), series_name: clean(body.series),
        first_pos: Number(body.position), second_pos: Number(body.otherPosition)
      })
      if (error) throw error
      if (!data) return reply({error:"The series changed. Refresh the library before reordering."},409)
      return reply({ok:true})
    }
    if (body.action === "list") {
      const {data,error} = await videos().select("*").order("display_order",{ascending:true,nullsFirst:true}).order("created_at",{ascending:false}).order("id")
      if (error) throw error
      return reply({videos:data})
    }
    if (body.action === "upload-thumbnail") {
      const types: Record<string,string> = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}
      const ext=types[body.type]; if(!ext) return reply({error:"Invalid image type."},400)
      const path=crypto.randomUUID()+"."+ext
      const {data,error}=await files.createSignedUploadUrl(path)
      if(error)throw error
      return reply({url:data.signedUrl,path})
    }
    if (body.action === "upload") {
      const check = await db.storage.getBucket(bucket)
      if (!check.data) {
        const result = await db.storage.createBucket(bucket,{public:true,fileSizeLimit: 25*1024*1024,allowedMimeTypes:["video/mp4","image/jpeg","image/png","image/webp"]})
        if (result.error && !(await db.storage.getBucket(bucket)).data) throw result.error
      }
      const path = crypto.randomUUID()+".mp4"
      const {data,error} = await files.createSignedUploadUrl(path)
      if (error) throw error
      return reply({url:data.signedUrl,path})
    }
    if (body.action === "visibility" && typeof body.visible === "boolean") {
      const {data,error} = await videos().update({visible:body.visible}).eq("id",clean(body.id)).select("id").single()
      if (error) throw error
      return reply(data)
    }
    if (body.action !== "save") return reply({error:"Unknown action."},400)
    const title=clean(body.title),topic=clean(body.topic),description=clean(body.description),cover=clean(body.cover)
    if (!title || !topic || title.length>95 || topic.length>40 || description.length>220 || !covers.includes(cover))
      return reply({error:"Check the title, folder, description and cover."},400)
    const categories: string[] = Array.isArray(body.categories) ? [...new Set((body.categories as unknown[]).map(clean).filter(Boolean))] : [topic]
    if(!categories.length || categories.length>8 || categories.some(t=>t.length>40))return reply({error:"Choose up to eight categories of 40 characters each."},400)
    const fields: Record<string,unknown> = {title, topic, description, cover, categories}
    const series=clean(body.series), position=Number(body.series_order)
    if (series && (series.length>80 || !Number.isInteger(position) || position<1 || position>999))
      return reply({error:"Choose a series name and an exercise number from 1 to 999."},400)
    if ("series" in body) {
      fields.series=series||null
      fields.series_order=series?position:null
    }
    const conflict = () => reply({error:"That series position is taken. Use a free number, then use the arrows to reorder."},409)
    const thumbnail=clean(body.thumbnail)
    if(thumbnail){
      if(!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(thumbnail))return reply({error:"Invalid thumbnail."},400)
      const {data,error}=await files.list("",{search:thumbnail})
      if(error||!data?.some(x=>x.name===thumbnail && Number(x.metadata?.size)<=2*1024*1024))return reply({error:"Thumbnail not found or too large."},400)
      fields.thumbnail=thumbnail
    }
    if(!thumbnail&&body.autoThumbnail){
      let youtube=body.kind==="youtube"?clean(body.source):""
      if(body.id){const existing=await videos().select("kind,source,thumbnail").eq("id",clean(body.id)).single();if(existing.data?.kind==="youtube"&&!existing.data?.thumbnail)youtube=existing.data.source}
      if(/^[A-Za-z0-9_-]{11}$/.test(youtube)){
        try{const img=await fetch("https://i.ytimg.com/vi/"+youtube+"/hqdefault.jpg",{signal:AbortSignal.timeout(7000)});if(img.ok&&img.headers.get("content-type")?.startsWith("image/jpeg")){const bytes=await img.arrayBuffer();if(bytes.byteLength<=2*1024*1024){const path=crypto.randomUUID()+".jpg";const result=await files.upload(path,bytes,{contentType:"image/jpeg"});if(!result.error)fields.thumbnail=path}}}catch{/* use selected local cover */}
      }
    }
    if (body.id) {
      const {data,error} = await videos().update(fields).eq("id",clean(body.id)).select("id").single()
      if (error?.code==="23505") return conflict()
      if (error) throw error
      return reply(data)
    }
    const source=clean(body.source),kind=body.kind
    if (kind === "mp4" && /^[a-f0-9-]{36}\.mp4$/.test(source)) {
      const {data,error} = await files.list("",{search:source})
      if (error || !data?.some(file=>file.name===source && file.metadata?.mimetype==="video/mp4"))
        return reply({error:"Could not verify the MP4 upload."},400)
    } else if (kind !== "youtube" || !/^[A-Za-z0-9_-]{11}$/.test(source))
      return reply({error:"Choose an MP4 or a YouTube video."},400)
    const {data,error:saveError} = await videos().insert({...fields,source,kind}).select("id").single()
    if (saveError?.code==="23505" && saveError.message.includes("wellness_series_slot")) return conflict()
    if (saveError?.code==="23505") return reply({error:"That video is already in the library. Check hidden videos too."},409)
    if (saveError) throw saveError
    return reply(data)
  } catch {
    return reply({error:"Could not complete this change. Refresh the video list and try again."},500)
  }
})
