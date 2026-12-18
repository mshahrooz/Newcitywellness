"use client"

import { useEffect, useRef, useState } from "react"

type Clip = {
  id: string
  title: string
  topic: string
  description: string
  kind: "demo" | "youtube" | "mp4"
  source: string
  cover: string
  transcript: string
}

const base = process.env.BASE_PATH || ""
const project = "https://wiwujlfmqqirswhbvvyy.supabase.co"
const apikey = "sb_publishable_p3fPRgdxoULE3ul161X9kQ_UMC0R_za"
const poster = (clip: Clip) => base + "/images/education/" + clip.cover + ".webp"
const file = (clip: Clip) => clip.kind === "demo"
  ? base + "/videos/" + clip.source + ".mp4"
  : project + "/storage/v1/object/public/wellness-videos/" + clip.source

function Player({clip, close}: {clip: Clip, close: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [copy, setCopy] = useState("Copy video link")
  const [failed,setFailed] = useState(false)
  useEffect(() => {
    const node = dialog.current!
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    node.showModal()
    return () => { node.close(); document.body.style.overflow = overflow }
  }, [])
  async function share() {
    const link = new URL(location.pathname,location.origin)
    link.searchParams.set("video",clip.id)
    try { await navigator.clipboard.writeText(link.href); setCopy("Link copied") }
    catch { window.prompt("Copy this video link",link.href) }
  }
  return <dialog ref={dialog} className="edu-dialog" aria-labelledby="playing-title"
    onCancel={close} onClick={e=>{ if(e.target===dialog.current) close() }}>
    <div>
      <header><h2 id="playing-title">{clip.title}</h2><button type="button" aria-label="Close video" onClick={close}>×</button></header>
      {clip.kind === "youtube" ?
        <iframe src={"https://www.youtube-nocookie.com/embed/"+clip.source+"?autoplay=1&rel=0"} title={clip.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        : <video src={file(clip)} controls autoPlay playsInline aria-label={clip.title} onError={()=>setFailed(true)} />}
      <div className="edu-extras">
        {failed && <p role="alert">Playback failed. <a href={file(clip)}>Open the MP4 directly</a></p>}
        {clip.transcript && <details><summary>Read the on-screen text</summary><p>{clip.transcript}</p></details>}
        {clip.kind==="youtube" && <a href={"https://www.youtube.com/watch?v="+clip.source} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>}
        <button type="button" onClick={share} aria-live="polite">{copy}</button>
      </div>
    </div>
  </dialog>
}

export function VideoLibrary() {
  const [clips,setClips] = useState<Clip[]>([])
  const [status,setStatus] = useState("loading")
  const [attempt,retry] = useState(0)
  const [topic,choose] = useState("")
  const [query,search] = useState("")
  const [playing,play] = useState<Clip | null>(null)
  const [missing,setMissing] = useState(false)
  useEffect(()=>{
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),12000)
    let active = true
    async function load() {
      setStatus("loading")
      try {
        const response = await fetch(project+"/rest/v1/wellness_videos?select=*&order=created_at.desc", {
          headers:{apikey}, signal:controller.signal, cache:"no-store", referrerPolicy:"no-referrer"
        })
        if (!response.ok) throw new Error()
        const list: Clip[] = await response.json()
        if (!active) return
        setClips(list)
        const id = new URLSearchParams(location.search).get("video")
        const match = list.find(item=>item.id===id)
        if (match) play(match)
        else if (id) setMissing(true)
        setStatus("ready")
      } catch { if(active) setStatus("failed") }
      finally { clearTimeout(timer) }
    }
    void load()
    return () => {active=false;clearTimeout(timer);controller.abort()}
  },[attempt])
  const topics = Array.from(new Set(clips.map(c=>c.topic)))
  const words = query.toLowerCase().trim().split(/\s+/)
  const results = clips.filter(c=>(!topic || c.topic===topic) && words.every(word=>
    [c.topic,c.title,c.description,c.transcript].join(" ").toLowerCase().includes(word)))
  function close() {
    play(null)
    const url = new URL(location.href)
    if(url.searchParams.has("video")){
      url.searchParams.delete("video")
      history.replaceState(history.state,"",url)
    }
  }
  return <section className="container edu-shelf" aria-label="Wellness video library">
    <div className="edu-top">
      <h2>Browse by topic</h2>
      <label className="edu-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Search videos" placeholder="Search videos" value={query} onChange={e=>search(e.target.value)} />
      </label>
    </div>
    {status==="loading" && <p role="status">Loading videos…</p>}
    {status==="failed" && <p role="alert">The video library couldn’t load. <button className="edu-retry" onClick={()=>retry(attempt+1)}>Try again</button></p>}
    {missing && <p role="status">That video is no longer listed. You can browse the other videos below.</p>}
    {status==="ready" && (clips.length ? <>
      <div className="edu-folders" role="group" aria-label="Video folders">
        {["",...topics].map(t=><button key={t} type="button" aria-pressed={t===topic} onClick={()=>choose(t)}>
          <svg viewBox="0 0 24 24" strokeWidth="1.65" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
            <path d={t ? "M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20" : "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"}/>
          </svg>{t || "All videos"} <small>{t?clips.filter(c=>c.topic===t).length:clips.length}</small>
        </button>)}
      </div>
      <div role="status" className="edu-result">{results.length ? <span className="sr-only">{results.length} videos shown</span> :
        <>No videos match this search. <button className="edu-retry" onClick={()=>{choose("");search("")}}>Show all videos</button></>}</div>
      <div className="edu-grid">
        {results.map(c=><article key={c.id}>
          <button type="button" className="edu-card" onClick={()=>play(c)} aria-label={"Play "+c.title+(c.kind==="demo"?" (demo)":"")}>
            <span className="edu-cover">
              <img width={720} height={405} src={poster(c)} alt="" loading="lazy" />
              <span className="edu-play" aria-hidden="true"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M5 2l13 8-13 8z"/></svg></span>
              {c.kind==="demo" && <small>Demo · 0:24</small>}
            </span>
            <span className="edu-caption"><span>{c.topic}</span><strong>{c.title}</strong>{c.description}</span>
          </button>
        </article>)}
      </div>
    </> : <p>Join our WhatsApp group for new videos and wellness tips.</p>)}
    {playing && <Player clip={playing} close={close}/>}
    <noscript>Enable JavaScript to browse the collection, or watch the clinic interview below.</noscript>
  </section>
}
