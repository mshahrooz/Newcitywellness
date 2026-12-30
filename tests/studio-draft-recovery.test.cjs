'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const studio=fs.readFileSync('public/studio/studio.js','utf8');
const publisher=fs.readFileSync('public/studio/publish.js','utf8');
const backend=fs.readFileSync('supabase/functions/publish-homepage/publisher.mjs','utf8');
const block=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));

test('a saved publication for a replaced baseline must not be treated as active',()=>{
  const old={guard:{'src/app/page.tsx':'a'.repeat(64),'src/app/wellness.css':'b'.repeat(64)}};
  const current={...old.guard,'src/app/page.tsx':'c'.repeat(64)};
  const active=vm.runInNewContext(block(backend,'          const active =','          publication =')+'active',{savedPublication:old,guard:current});
  assert.equal(active,false);
  const matching=vm.runInNewContext(block(backend,'          const active =','          publication =')+'active',{savedPublication:old,guard:old.guard});
  assert.equal(matching,true);
});
test('publisher honors the backend active source without confusing it with an old stored blob',async()=>{
  const sha='a'.repeat(40);
  const ctx={signedIn:()=>true,guardPaths:()=>[],publisher:async()=>({parent:sha,source:sha,activeSource:null,assets:[],guard:{},publication:{active:false,draft:[]}}),VALID_SHA:/^[a-f0-9]{40}$/};
  const status=vm.runInNewContext(block(publisher,'  async function status(','  function canonicalAsset(')+'status;',ctx);
  assert.equal((await status(true)).source,null);
  ctx.publisher=async()=>({parent:sha,source:sha,activeSource:sha,assets:[],guard:{},publication:{active:true}});
  assert.equal((await status(true)).source,sha);
});
test('a failed replay cannot be published even when the active revision is unchanged',async()=>{
  let prepared=false;
  const op={id:'removed-section',kind:'text'};
  const ctx={drag:null,paletteDrag:null,resizeDrag:null,paths:()=>({SOURCE:'source',DRAFT:'draft'}),cursor:1,loadedSource:null,selected:()=>['home'],canvasEpoch:1,draftString:()=>JSON.stringify({operations:[op]}),status:async()=>({source:null}),checkCanvas:()=>{},pendingReplayFailures:()=>[op],prepare:()=>{prepared=true;},replay:()=>{throw Error('unexpected replay');}};
  const checked=vm.runInNewContext(block(publisher,'  async function checkedPackage(','  const crcTable=')+'checkedPackage;',ctx);
  await assert.rejects(checked(()=>{}),e=>e.code==='DRAFT_REPLAY_CONFLICT');
  assert.equal(prepared,false);
});
test('recovering incompatible operations backs up the complete original before saving the visible edits',async()=>{
  const first={id:'old',kind:'text'},second={id:'new',kind:'text'};let saved, backup;
  const ctx={list:[first,second],cursor:2,replayFailures:[first],gesture:null,replay:()=>true,StudioWorkflow:{schedule(){}},recoverLater:async raw=>{backup=raw;return true;},save:async()=>{saved=JSON.stringify(ctx.list);return true;},draftString:()=>JSON.stringify(ctx.list.slice(0,ctx.cursor))};
  const recover=vm.runInNewContext(block(studio,'function pendingReplayFailures()','function stepHistory(')+'recoverCompatibleDraft;',ctx);
  await recover();
  assert.deepEqual(JSON.parse(backup),[first,second]);
  assert.deepEqual(JSON.parse(saved),[second]);
  assert.equal(ctx.cursor,1);
});
test('a backup failure leaves every operation in the original draft',async()=>{
  const op={id:'old',kind:'text'};
  const ctx={list:[op],cursor:1,replayFailures:[op],recoverLater:async()=>false,draftString:()=>'original'};
  const recover=vm.runInNewContext(block(studio,'function pendingReplayFailures()','function stepHistory(')+'recoverCompatibleDraft;',ctx);
  await assert.rejects(recover(),/Could not save the original draft/);
  assert.equal(ctx.list[0],op);
});

test('only the cancelled test document and the removed therapies subtitle are retired on the redesigned homepage',()=>{
  const migrate=vm.runInNewContext(block(studio,'function retiredHomeEdits(','function replay(')+'retiredHomeEdits;',{});
  const id='new-ca720dcb-935f-4000-b9dc-1a6eb5b58298';
  const add={kind:'palette-add',id,target:'therapies-2',type:'document',side:'before'};
  const remove={kind:'remove',id};
  const subtitle={kind:'rich-text',id:'therapies-2',value:'<strong>Traditional practices, thoughtfully personalized</strong>'};
  const newEdit={kind:'rich-text',id:'therapies-2',value:'My new content'};
  const ops=[add,remove,subtitle,newEdit];
  const baseline='<section data-builder-section="therapies"><h2>Explore Our Therapies</h2></section>';
  assert.deepEqual(Array.from(migrate(ops,'home',baseline)),[add,remove,subtitle]);
  assert.equal(migrate(ops,'about-us',baseline).size,0);
  assert.equal(migrate(ops,'home',baseline+'Traditional practices, thoughtfully personalized').size,0);
  assert.deepEqual(Array.from(migrate([...ops,{kind:'text',id,value:'Still referenced'}],'home',baseline)),[subtitle]);
});
