const { test } = require("node:test")
const assert = require("node:assert/strict")
const ts = require("typescript")
const code = ts.transpile(require("node:fs").readFileSync("supabase/functions/clinic-reviews/index.ts","utf8"), {target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS})
const origin = "https://mshahrooz.github.io"
const apikey = require("node:fs").readFileSync("public/studio/publisher-config.js","utf8").match(/key: '([^']+)'/)[1]
const profile={NCW_GBP_CLIENT_ID:"client",NCW_GBP_CLIENT_SECRET:"secret",NCW_GBP_REFRESH_TOKEN:"refresh",NCW_GBP_LOCATION:"accounts/23/locations/12"}
function serve(env,fetch) {
  let handler
  Function("exports","Deno","fetch",code)({},{serve:f=>handler=f,env:{get:key=>env[key]}},fetch)
  return (search="",headers={origin,apikey})=>handler(new Request("https://example.org/clinic-reviews"+search,{headers}))
}
test("disabled readers and unauthenticated requests never contact Google",async()=>{
  let requests=0
  const get=serve({},()=>requests++)
  assert.equal((await get()).status,204)
  assert.equal((await get("",{origin})).status,403)
  assert.equal((await get("",{origin:"https://example.com",apikey})).status,403)
  assert.equal(requests,0)
})
test("only the two Place fields are requested and the budget is checked first",async()=>{
  let budget=1, calls=0
  const get=serve({NCW_PLACES_KEY:"test"},(url,options)=>{
    if(url.endsWith("reserve_wellness_place_request"))return Response.json(budget-->0)
    calls++
    assert.equal(options.headers["X-Goog-FieldMask"],"rating,userRatingCount")
    return Response.json({userRatingCount:83,rating:4.9})
  })
  assert.deepEqual((await (await get()).json()).summary,{count:83,rating:4.9})
  assert.equal((await get()).status,204)
  assert.equal(calls,1)
})
test("uses every profile page, sorts by creation and excludes private identifiers and replies",async()=>{
  const get=serve(profile,(url)=>{
    if(url.startsWith("https://oauth2.googleapis.com/"))return Response.json({access_token:"test"})
    const last=new URL(url).searchParams.get("pageToken")==="next"
    return Response.json({totalReviewCount:2,averageRating:5,nextPageToken:last?undefined:"next",
      reviews:[{reviewId:"private",reviewReply:{comment:"reply"},starRating:"FIVE",reviewer:{isAnonymous:last,displayName:"Reader"},comment:last?"Newest":"Older",createTime:last?"2026-12-01T02:00:00Z":"2026-11-01T02:00:00Z"}]})
  })
  const data=await (await get("?feed=1")).json()
  assert.deepEqual(data.reviews.map(r=>r.comment),["Newest","Older"])
  assert.equal(data.reviews[0].name,"Anonymous")
  assert.doesNotMatch(JSON.stringify(data),/private|reply|token/)
  assert.equal((await (await get()).json()).reviews.length,0)
})
