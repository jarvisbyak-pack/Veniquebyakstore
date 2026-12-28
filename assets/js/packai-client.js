import { CONFIG } from "./config.js";
export class PackAIClient extends EventTarget {
  constructor(){super();this.ws=null;this.connected=false;this.abort=null;}
  get configured(){return Boolean(CONFIG.apiBase);}
  async request(path,options={}) {
    if(!this.configured) throw new Error("Pack AI gateway URL has not been configured.");
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),CONFIG.requestTimeoutMs);
    try{
      const response=await fetch(new URL(path,CONFIG.apiBase),{...options,signal:controller.signal,headers:{"Content-Type":"application/json",...(options.headers||{})}});
      if(!response.ok) throw new Error("Gateway returned HTTP "+response.status);
      return await response.json();
    } finally {clearTimeout(timer);}
  }
  async connect(){
    if(!this.configured){this.dispatchEvent(new CustomEvent("state",{detail:{connected:false,reason:"not-configured"}}));return;}
    try{
      const health=await this.request(CONFIG.endpoints.health);
      this.connected=true;this.dispatchEvent(new CustomEvent("state",{detail:{connected:true,health}}));
      this.openEvents();return health;
    }catch(error){this.connected=false;this.dispatchEvent(new CustomEvent("state",{detail:{connected:false,reason:error.message}}));}
  }
  openEvents(){
    if(!CONFIG.websocketUrl)return;
    try{
      this.ws=new WebSocket(CONFIG.websocketUrl);
      this.ws.addEventListener("open",()=>this.dispatchEvent(new CustomEvent("state",{detail:{connected:true}})));
      this.ws.addEventListener("message",e=>{try{this.dispatchEvent(new CustomEvent("event",{detail:JSON.parse(e.data)}));}catch{}});
      this.ws.addEventListener("close",()=>{this.connected=false;this.dispatchEvent(new CustomEvent("state",{detail:{connected:false,reason:"websocket-closed"}}));});
    }catch(error){this.dispatchEvent(new CustomEvent("state",{detail:{connected:false,reason:error.message}}));}
  }
  async overview(){return this.request(CONFIG.endpoints.overview);}
  async command(text,personality){return this.request(CONFIG.endpoints.command,{method:"POST",body:JSON.stringify({message:text,personality})});}
  disconnect(){this.ws?.close();this.connected=false;}
}
