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
    const videos = () => db.from("wellness_videos")
    const files = db.storage.from(bucket)
    if (body.action === "list") {
      const {data,error} = await videos().select("*").order("created_at",{ascending:false})
      if (error) throw error
      return reply({videos:data})
    }
    if (body.action === "upload") {
      const check = await db.storage.getBucket(bucket)
      if (!check.data) {
        const result = await db.storage.createBucket(bucket,{public:true,fileSizeLimit: 25*1024*1024,allowedMimeTypes:["video/mp4"]})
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
    const fields = {title, topic, description, cover}
    if (body.id) {
      const {data,error} = await videos().update(fields).eq("id",clean(body.id)).select("id").single()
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
    if (saveError?.code==="23505") return reply({error:"That video is already in the library. Check hidden videos too."},409)
    if (saveError) throw saveError
    return reply(data)
  } catch {
    return reply({error:"Could not complete this change. Refresh the video list and try again."},500)
  }
})
