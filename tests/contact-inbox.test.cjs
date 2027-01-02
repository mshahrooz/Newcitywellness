const test=require("node:test")
const assert=require("node:assert/strict")
const ts=require("typescript")
const fs=require("node:fs")
const source=ts.transpile(fs.readFileSync("supabase/functions/contact-inbox/index.ts","utf8"),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS})
function fixture(){
  let handler,writes=[]
  const db={auth:{getUser:async token=>({data:{user:{id:token,email_confirmed_at:"yes"}}})},
    rpc:async(name,params)=>{assert.equal(name,"receive_contact");writes.push(params);return {data:true}},
    from(){return {update(patch){writes.push(patch);return this},eq(){return this},select(){return this},maybeSingle(){return {data:null}}}}}
  Function("exports","Deno","require",source)({},{env:{get:()=>"staff"},serve:f=>handler=f},()=>({createClient:()=>db}))
  const call=(body,token="",origin="https://mshahrooz.github.io")=>handler(new Request("https://example.org",{method:"POST",headers:{origin,"content-type":"application/json",authorization:"Bearer "+token},body:JSON.stringify(body)}))
  return {call,writes}
}
test("contact intake validates fields, discards admin data and returns only a receipt",async()=>{
  const {call,writes}=fixture()
  const body={action:"submit",id:crypto.randomUUID(),name:" Jane  Doe ",email:"a@example.invalid",message:"Hi",status:"Closed",notes:"injected"}
  for(const patch of [{message:" "},{message:"a".repeat(1001)},{_honey:"spam"},{email:"bad"},{id:"bad"}])assert.equal((await call({...body,...patch})).status,400)
  assert.equal((await call(body,"","https://example.com")).status,403)
  assert.deepEqual(await (await call(body)).json(),{saved:true})
  assert.deepEqual(writes,[{inquiry_id:body.id,sender_name:"Jane Doe",sender_email:body.email,sender_phone:"",inquiry:"Hi"}])
})
test("private enquiries, notes and CSV require a publisher and reject conflicting edits",async()=>{
  const {call,writes}=fixture()
  const edit={action:"update",id:crypto.randomUUID(),revision:crypto.randomUUID(),status:"Reviewed",notes:"follow up"}
  for(const body of [edit,{action:"list"},{action:"list",export:true}]){
    assert.equal((await call(body)).status,401)
    assert.equal((await call(body,"other")).status,403)
  }
  assert.equal(writes.length,0)
  assert.equal((await call(edit,"staff")).status,409)
  assert.equal(writes.length,1)
})
