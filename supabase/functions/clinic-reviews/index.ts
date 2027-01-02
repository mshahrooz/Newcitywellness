// This public reader accepts no caller-supplied URLs, location IDs, tokens or review filters.
export {}
declare const Deno: {
  env: { get: (key: string) => string | undefined }
  serve: (handler: (req: Request) => Promise<Response>) => void
}
const origin = "https://mshahrooz.github.io"
const publicKey = "sb_publishable_p3fPRgdxoULE3ul161X9kQ_UMC0R_za"
const place = "ChIJFVn1tvvCwokR2vQx18-_UPE"
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "apikey",
  "Cache-Control": "private, no-store",
}
const secret = (name: string) => Deno.env.get(name) || ""
const stars = ["STAR_RATING_UNSPECIFIED", "ONE", "TWO", "THREE", "FOUR", "FIVE"]

type Summary = {rating: number, count: number}
type Review = {name: string, rating: number, comment: string, created: string}
type Feed = {summary: Summary, reviews: Review[]}

function summary(rating: number, count: number) {
  if (!(rating >= 1 && rating <= 5 && Number.isInteger(count) && count > 0)) throw Error("Google summary unavailable")
  return {rating, count}
}
async function request(url: string, options: RequestInit) {
  const response = await fetch(url, {...options, redirect:"error", signal:AbortSignal.timeout(6500)})
  if (!response.ok) throw Error("Provider unavailable")
  return response.json()
}
async function places(): Promise<Summary | null> {
  const key = secret("NCW_PLACES_KEY")
  if (!key) return null
  const service = secret("SUPABASE_SERVICE_ROLE_KEY")
  const allowed = await request(secret("SUPABASE_URL")+"/rest/v1/rpc/reserve_wellness_place_request", {
    method:"POST", headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:"{}"
  })
  if (allowed !== true) return null
  const data = await request("https://places.googleapis.com/v1/places/"+place, {
    headers:{"X-Goog-Api-Key":key,"X-Goog-FieldMask":"rating,userRatingCount"}
  })
  return summary(data.rating,data.userRatingCount)
}
async function profile(full: boolean): Promise<Feed | null> {
  let location=secret("NCW_GBP_LOCATION")
  let client_id=secret("NCW_GBP_CLIENT_ID"), client_secret=secret("NCW_GBP_CLIENT_SECRET")
  let refresh_token=secret("NCW_GBP_REFRESH_TOKEN")
  const service=secret("SUPABASE_SERVICE_ROLE_KEY")
  if(service){
    const connection=await request(secret("SUPABASE_URL")+"/rest/v1/rpc/read_clinic_google_connection",{
      method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:"{}"
    }).catch(()=>null)
    if(connection)({location,client_id,client_secret,refresh_token}=connection)
  }
  if (!/^accounts\/[0-9]+\/locations\/[0-9]+$/.test(location) || !client_id || !client_secret || !refresh_token) return null
  const token=await request("https://oauth2.googleapis.com/token", {
    method:"POST", body:new URLSearchParams({client_id,client_secret,refresh_token,grant_type:"refresh_token"})
  })
  if (!token.access_token) throw Error("Profile access unavailable")
  const url=new URL("https://mybusiness.googleapis.com/v4/"+location+"/reviews")
  url.searchParams.set("pageSize",full?"50":"1")
  const reviews: Review[]=[]
  const pages=new Set<string>()
  let stats: Summary | undefined
  // Google orders by edit time. Fetch every page before sorting by original post date.
  for (;;) {
    const data=await request(url.href,{headers:{Authorization:"Bearer "+token.access_token}})
    stats ??= summary(data.averageRating,data.totalReviewCount)
    if (!full) break
    for (const row of data.reviews || []) {
      const rating=stars.indexOf(row.starRating)
      if (rating<1 || !Number.isFinite(Date.parse(row.createTime))) continue
      reviews.push({
        name:row.reviewer?.isAnonymous?"Anonymous":row.reviewer?.displayName || "Google reviewer",
        rating, comment:row.comment || "", created:row.createTime,
      })
    }
    if (!data.nextPageToken) break
    if (pages.has(data.nextPageToken) || pages.size>=99) throw Error("Invalid review pagination")
    pages.add(data.nextPageToken)
    url.searchParams.set("pageToken",data.nextPageToken)
  }
  reviews.sort((a,b)=>Date.parse(b.created)-Date.parse(a.created))
  return {summary:stats, reviews}
}

Deno.serve(async req=>{
  if (req.headers.get("origin")!==origin) return new Response(null,{status:403,headers})
  if (req.method==="OPTIONS") return new Response(null,{status:204,headers})
  if (req.method!=="GET" || req.headers.get("apikey")!==publicKey) return new Response(null,{status:403,headers})
  const full=new URL(req.url).searchParams.get("feed")==="1"
  const score=await places().catch(()=>null)
  const feed=full || !score ? await profile(full).catch(()=>null) : null
  if (!score && !feed) return new Response(null,{status:204,headers})
  return Response.json({summary:score || feed?.summary, reviews:feed?.reviews || []},{headers})
})
