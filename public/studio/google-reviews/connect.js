(() => {
  "use strict"
  const el=id=>document.getElementById(id)
  const tell=message=>el("message").textContent=message
  const query=new URLSearchParams(location.search)
  if(query.has("code") || query.has("error")){
    history.replaceState(null,"",location.pathname)
    const state=query.get("state")||""
    if(!/^[a-f0-9]{64}$/.test(state))return tell("Restart the connection in Studio.")
    const channel=new BroadcastChannel("ncw-"+state)
    channel.onmessage=()=>{channel.close();tell("Return to the original Studio tab to check the result.");window.close()}
    channel.postMessage({code:query.get("code")})
    return tell("Return to your original Studio tab. If you closed it, restart the connection.")
  }
  if(window.top!==window.self)return tell("Open Studio in its own tab.")
  el("intro").hidden=false
  const {url,key}=STUDIO_AUTH
  let token,channel
  const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,"0")).join("")
  const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
  el("login").onsubmit=async event=>{
    event.preventDefault()
    const button=el("login").querySelector("button")
    button.disabled=true
    try{
      const res=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},
        body:JSON.stringify({email:el("email").value.trim(),password:el("password").value})})
      if(!res.ok)throw Error()
      token=(await res.json()).access_token
      el("login").hidden=true
      el("client").hidden=false
      tell("")
    }catch{tell("Sign-in failed. Check your Studio credentials.")}
    finally{el("password").value="";button.disabled=false}
  }
  const link=el("authorize"), file=el("file")
  file.onchange=async()=>{
    channel?.close()
    link.hidden=true
    link.removeAttribute("href")
    tell("")
    const selected=file.files[0]
    if(!selected)return
    file.disabled=true
    try{
      if(selected.size>65536)throw Error()
      const {client_id,client_secret,redirect_uris}=JSON.parse(await selected.text()).web
      const redirect_uri=location.origin+location.pathname
      if(!/^[\w-]+\.apps\.googleusercontent\.com$/.test(client_id)||!client_secret)throw Error()
      if(!redirect_uris?.includes(redirect_uri))return tell("Add the exact redirect URI shown above to the web client, then download its updated JSON.")
      const state=random(),code_verifier=random()
      const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code_verifier))
      const code_challenge=btoa(String.fromCharCode(...new Uint8Array(digest))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"")
      const params=new URLSearchParams({client_id,redirect_uri,response_type:"code",scope:"https://www.googleapis.com/auth/business.manage",
        state,access_type:"offline",prompt:"consent select_account",code_challenge,code_challenge_method:"S256"})
      channel=new BroadcastChannel("ncw-"+state)
      channel.onmessage=async({data})=>{
        channel.postMessage("received")
        channel.close()
        link.hidden=true
        file.value=""
        if(!data?.code)return tell("Google access was cancelled. Select the file again to retry.")
        file.disabled=true
        tell("Checking the clinic listing and review access…")
        try{
          const result=await fetch(url+"/functions/v1/connect-clinic-reviews",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+token,"Content-Type":"application/json"},
            body:JSON.stringify({client_id,client_secret,code:data.code,code_verifier})})
          const body=await result.json()
          if(!result.ok)return tell(body.error||"Sign in again and retry.")
          token=null
          el("intro").hidden=true
          tell("Connected · "+body.rating.toFixed(1)+" stars from "+body.count+" Google reviews.")
          el("done").hidden=false
        }catch{tell("Could not verify the connection. Select the file again to retry.")}
        finally{file.disabled=false}
      }
      link.href="https://accounts.google.com/o/oauth2/v2/auth?"+params
      link.hidden=false
    }catch{tell("Select the JSON file downloaded from your Google web client.")}
    finally{file.disabled=false}
  }
})()
