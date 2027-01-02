const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const ts=require('typescript')
function compile(path){
  return ts.transpile(fs.readFileSync(path,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS})
}
test('Google display preferences require a confirmed publisher, valid options and current revision',async()=>{
  const render={}
  Function('exports',compile('public/homepage-studio/review-display.js').replace('import.meta.url','"https://example.org/"'))(render)
  let handler,approved=false,row={revision:crypto.randomUUID(),settings:{}}
  const db={auth:{getUser:async()=>({data:{user:{id:approved?'publisher':'other',email_confirmed_at:'yes'}}})},
    from(name){
      assert.equal(name,'wellness_review_display')
      let patch,revision
      return {update(data){patch=data;return this},eq(k,v){if(k==='revision')revision=v;return this},
        select(){return this},maybeSingle(){return {data:revision===row.revision?(row=patch):null}}}
    }}
  Function('exports','Deno','require',compile('supabase/functions/wellness-videos/index.ts'))({},
    {serve:f=>handler=f,env:{get:()=>'publisher'}},()=>({createClient:()=>db}))
  const revision=row.revision
  const save=(changes={})=>handler(new Request('https://example.org',{method:'POST',headers:{
    origin:'https://mshahrooz.github.io',authorization:'Bearer test'},
    body:JSON.stringify({action:'save-review-display',revision,settings:{...render.defaults,...changes}})}))
  assert.equal((await save()).status,403)
  approved=true
  assert.equal((await save({columns:60})).status,400)
  assert.equal((await save({layout:'carousel',sort:'old',unknown:true})).status,200)
  assert.deepEqual(row.settings,{...render.defaults,layout:'carousel',sort:'old'})
  assert.equal((await save()).status,409)
})
