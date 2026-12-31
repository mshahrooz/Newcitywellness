const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash, webcrypto} = require('node:crypto');
const {gzipSync} = require('node:zlib');
const {test} = require('node:test');
const vm = require('node:vm');

const home = ['home', 'Home', ''];
const about = ['about-us', 'About Us', 'about-us'];
const origin = 'https://mshahrooz.github.io';
const prefix = '/Newcitywellness/';
const studio = path.join(__dirname, '../public/studio');
const publisher = fs.readFileSync(path.join(studio, 'publish.js'), 'utf8');
const publication = '12345678-abcd-4000-a000-123456789abc';
const revision = 'f'.repeat(24);
const source = 'c'.repeat(40);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const draft = {version: 1, page: 'new-city-wellness-about-us', operations: [{kind: 'text', id: 'heading', value: 'New live heading'}]};
const portable = Buffer.from(JSON.stringify({encoding: 'gzip-base64', data: gzipSync(JSON.stringify(draft)).toString('base64')}));
function fixture({pageRevision=revision, bytes=portable, state, pagesOrigin=origin, page=home}={}) {
  const calls = [], events = [];
  const manifest = state || {revision, source, publication, draftSha256: digest(portable)};
  const ctx = {
    page, StudioRelease:{set:(_,stage)=>events.push(stage)}, syncLiveCanvas:live=>events.push(live.revision),
    TextEncoder, TextDecoder, URL, AbortSignal, Uint8Array, Response, Blob, DecompressionStream, crypto: webcrypto,
    atob, btoa, $: () => null, location: {origin: pagesOrigin}, fetch: async (addr, options) => {
      const url = new URL(addr);
      calls.push({url, options});
      assert.equal(url.origin, origin);
      if(url.pathname.endsWith('/live-revision.json'))return new Response(JSON.stringify(manifest));
      if(url.pathname.endsWith('/draft.json'))return new Response(bytes);
      return new Response('<meta name="ncw-home-revision" content="'+pageRevision+'">');
    }
  };
  // Expose the private watcher in this VM only, without adding a public Studio method.
  const script=publisher.replace('return {start,details,','return {waitForLivePublication,start,details,');
  const api=vm.runInNewContext(script+'\nStudioPublish;', ctx);
  return {api, calls, events};
}
test('Studio validates the actual page and portable draft before opening a Pages publication', async () => {
  const {api,calls}=fixture();
  const manifest=await api.liveManifest(about);
  assert.equal(manifest.source,source);
  const opened=await api.loadLiveDraft(about,manifest);
  assert.deepEqual(JSON.parse(JSON.stringify(opened)),draft);
  assert.deepEqual(calls.map(call=>call.url.pathname),[
    prefix+'homepage-studio/pages/about-us/live-revision.json',prefix+'about-us/',prefix+'homepage-studio/pages/about-us/draft.json',
  ]);
  assert.ok(calls.every(({options})=>options.cache==='no-store'));
});
test('a newer manifest alone must not replace the canvas while Pages or the draft remains stale', async () => {
  const mismatch=fixture({pageRevision:'a'.repeat(24)});
  await assert.rejects(mismatch.api.loadLiveDraft(about,await mismatch.api.liveManifest(about)),/serving a different version/);
  const invalid=fixture({bytes:Buffer.from('older draft')});
  await assert.rejects(invalid.api.loadLiveDraft(about,await invalid.api.liveManifest(about)),/draft is not ready/);
});
test('the initial baseline is verified without a draft, with no production lookup on local previews', async () => {
  const original=fixture({state:{revision,publication:null}});
  assert.equal(await original.api.loadLiveDraft(home,await original.api.liveManifest(home)),null);
  assert.deepEqual(original.calls.map(({url})=>url.pathname),[prefix+'homepage-studio/live-revision.json',prefix]);
  const local=fixture({pagesOrigin:'http://localhost'});
  assert.equal(await local.api.liveManifest(about),null);
  assert.equal(local.calls.length,0);
});
test('Studio automatically syncs the verified release only on the selected page', async () => {
  assert.doesNotMatch(publisher,/Load published page into editor/i);
  for(const page of [about,home]){
    const {api,calls,events}=fixture({page});
    await api.waitForLivePublication(about,publication,null,source);
    assert.deepEqual(calls.map(({url})=>url.pathname),[
      prefix+'homepage-studio/pages/about-us/live-revision.json',prefix+'about-us/'
    ]);
    assert.equal(calls[1].url.searchParams.get('ncw_rev'),revision);
    assert.deepEqual(events,page===about?['verify','live',revision]:['verify','live']);
  }
});
