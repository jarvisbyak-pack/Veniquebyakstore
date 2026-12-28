import { mountOrbit } from "./orbit-core.js";
import { PackAIClient } from "./packai-client.js";
const $=s=>document.querySelector(s);
const screen=$("#jarvis-screen"), client=new PackAIClient(), cleanup=mountOrbit($("#orbit-canvas"));
let personality="approval",toastTimer,clockTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2800);}
function tick(){const d=new Date();$("#clock").textContent=d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});}
tick();clockTimer=setInterval(tick,15000);
function connection(online,reason=""){
 $("#connection-dot").classList.toggle("online",online);
 $("#connection-label").textContent=online?"PACK AI LINKED":reason==="not-configured"?"LINK NOT CONFIGURED":"OFFLINE";
 $("#core-state").textContent=online?"ONLINE":"STANDBY";
 $("#core-status-text").textContent=online?"READY WHEN YOU ARE":"YOUR ECOSYSTEM. ONE INTELLIGENCE.";
 $("#runtime-state").textContent=online?"PACK AI CONNECTION ACTIVE":"PACK AI GATEWAY NOT CONNECTED";
 $("#command-input").disabled=!online;$("#send-command").disabled=!online;
}
client.addEventListener("state",e=>connection(e.detail.connected,e.detail.reason));
client.addEventListener("event",e=>{const d=e.detail||{};if(d.type==="jarvis.response"||d.type==="execution.completed")showResponse(d.title||"JARVIS update",d.message||d.summary||JSON.stringify(d.data||d));});
function showResponse(title,content,kind="RESPONSE"){
 $("#response-title").textContent=title;
 const body=$("#response-body");body.replaceChildren();
 if(typeof content==="string"){
   content.split(/\n{2,}/).forEach(part=>{const p=document.createElement("p");p.textContent=part;body.append(p);});
 }else if(Array.isArray(content)){
   content.forEach(item=>{const row=document.createElement("div");row.className="data-row";const k=document.createElement("span"),v=document.createElement("b");k.textContent=String(item.label??item.name??"");v.textContent=String(item.value??item.status??"");row.append(k,v);body.append(row);});
 }else if(content&&typeof content==="object"){
   Object.entries(content).forEach(([key,value])=>{const row=document.createElement("div");row.className="data-row";const k=document.createElement("span"),v=document.createElement("b");k.textContent=key.replace(/[_-]/g," ");v.textContent=typeof value==="object"?JSON.stringify(value):String(value);row.append(k,v);body.append(row);});
 }else{const p=document.createElement("p");p.textContent=String(content??"");body.append(p);}
 $("#response-kind").textContent=kind;$("#response-time").textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
 $("#response-layer").classList.add("open");$("#response-layer").setAttribute("aria-hidden","false");screen.classList.add("responding");$("#close-response").focus({preventScroll:true});
}
function closeResponse(){$("#response-layer").classList.remove("open");$("#response-layer").setAttribute("aria-hidden","true");screen.classList.remove("responding");}
$("#close-response").addEventListener("click",closeResponse);$("#response-backdrop").addEventListener("click",closeResponse);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeResponse();});
$("#mode-toggle").addEventListener("click",()=>{personality=personality==="approval"?"autonomous":"approval";const b=$("#mode-toggle");b.setAttribute("aria-pressed",String(personality==="autonomous"));$("#mode-name").textContent=personality==="approval"?"APPROVAL":"AUTONOMOUS";toast("Personality preference selected. Server-side permissions remain authoritative.");});
async function sendCommand(message){
 if(!client.connected){toast("Pack AI gateway is not connected.");return;}
 showResponse("Working on it…","JARVIS is sending your request to the Pack AI orchestrator.","PROCESSING");
 try{
  const result=await client.command(message,personality);
  const title=result.title||result.heading||"JARVIS";
  const answer=result.reply??result.response??result.message??result.result??result.data??"The orchestrator accepted the request but returned no display message.";
  showResponse(title,answer,result.status==="error"?"NOTICE":"ORCHESTRATOR RESPONSE");
 }catch(error){showResponse("Unable to complete request",error.message,"CONNECTION ERROR");}
}
$("#command-form").addEventListener("submit",async e=>{e.preventDefault();const input=$("#command-input"),message=input.value.trim();if(!message)return;input.value="";await sendCommand(message);});
$("#info-button").addEventListener("click",()=>showResponse("Connection details",client.connected?"The Pack AI gateway is connected. Live information and commands are routed through the configured gateway.":"The live Pack AI gateway has not been configured or is unreachable. JARVIS will not fabricate device status or pretend commands were executed.","SYSTEM INFORMATION"));
$("#voice-button").addEventListener("click",()=>{
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SpeechRecognition){toast("Voice input is not supported by this browser.");return;}
 const recognition=new SpeechRecognition();recognition.lang="en-IN";recognition.interimResults=false;
 recognition.onresult=e=>{$("#command-input").value=e.results[0][0].transcript;$("#command-input").focus({preventScroll:true});};
 recognition.onerror=()=>toast("Voice recognition could not start.");
 recognition.start();
});
window.addEventListener("beforeunload",()=>{client.disconnect();cleanup();clearInterval(clockTimer);});
client.connect();
