import { mountOrbit } from "./orbit-core.js";
import { PackAIClient } from "./packai-client.js";
const $=s=>document.querySelector(s);
const client=new PackAIClient();
const clean=mountOrbit($("#orbit-canvas"));
let personality="approval";
let toastTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3000);}
function clock(){const d=new Date();$("#clock").textContent=d.toLocaleTimeString([],{hour12:false});}
clock();setInterval(clock,1000);
const mode=$("#mode-toggle");
mode.addEventListener("click",()=>{personality=personality==="approval"?"autonomous":"approval";mode.setAttribute("aria-checked",String(personality==="autonomous"));$("#mode-name").textContent=personality==="approval"?"Approval":"Autonomous";toast("Personality preference changed locally. Server policy remains authoritative.");});
function setConnection(connected,reason=""){
  $("#connection-dot").classList.toggle("muted",!connected);
  $("#connection-label").textContent=connected?"Gateway connected":"Gateway offline";
  $("#connection-sub").textContent=connected?"Live Pack AI link":"Waiting for Pack AI";
  $("#core-state").textContent=connected?"CONNECTED":"STANDBY";
  $("#core-status-text").textContent=connected?"PACK AI LINK ACTIVE":"AWAITING CONNECTION";
  $("#runtime-state").textContent=connected?"Connected":"Not connected";
  $("#command-input").disabled=!connected;$("#send-command").disabled=!connected;
  $("#command-hint").textContent=connected?"Commands are routed through the configured Pack AI gateway. Server-side permissions apply.":reason==="not-configured"?"Gateway endpoint is not configured. Live execution is intentionally disabled.":"Pack AI gateway is not reachable. Live execution is disabled.";
}
client.addEventListener("state",e=>setConnection(e.detail.connected,e.detail.reason));
client.addEventListener("event",e=>addActivity(e.detail));
function addActivity(event){
  const list=$("#activity-list");if(list.querySelector(".empty-state"))list.innerHTML="";
  const row=document.createElement("div");row.className="activity-item";
  const time=document.createElement("time");time.textContent=new Date(event.timestamp||Date.now()).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  const dot=document.createElement("i");dot.className="event-dot";
  const label=document.createElement("span");label.textContent=String(event.message||event.type||"Pack AI event");
  row.append(time,dot,label);list.prepend(row);while(list.children.length>5)list.lastElementChild.remove();
}
async function sendCommand(message){
  if(!client.connected){toast("Connect the Pack AI gateway before sending commands.");return;}
  try{const result=await client.command(message,personality);addActivity({message:result.message||"Command accepted",timestamp:Date.now()});}
  catch(error){toast("Command failed: "+error.message);}
}
$("#command-form").addEventListener("submit",async e=>{e.preventDefault();const input=$("#command-input");const value=input.value.trim();if(!value)return;input.value="";await sendCommand(value);});
document.querySelectorAll(".quick-action").forEach(button=>button.addEventListener("click",()=>sendCommand(button.dataset.command)));
document.querySelectorAll(".nav-item[data-view]").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".nav-item").forEach(n=>n.classList.remove("active"));button.classList.add("active");if(button.dataset.view==="settings")toast("Edit assets/js/config.js after verifying the Pack AI gateway contract.");else if(button.dataset.view!=="overview")toast(button.textContent.trim()+" view will populate from live Pack AI data when connected.");}));
window.addEventListener("beforeunload",()=>{client.disconnect();clean();});
client.connect();
