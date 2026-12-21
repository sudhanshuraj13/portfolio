"use client";

import { useState } from "react";
import { search, type Statement } from "../../../server/src/search";
import { useLogStore } from "@/store/useLogStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { SystemLogPanel } from "./SystemLogPanel";
import type { Demo } from "./Playground";

function Traces(){
  useWebSocket();
  return <SystemLogPanel/>;
}

const good='{"A":["B"], "B":["C"], "C":[]}';
const bad='{"A":["B"], "B":["C"], "C":["B"]}';
const options={
  argus:["Approval simulation","Find a blue shirt and buy it","Open YouTube","argus/execute"],
  "hr-workflow-designer":["Cycle detection",good,bad,"graph/validate"],
  "sih-rag-assistant":["Dataset ID or keywords","water quality","246","rag/search"],
  "edu-filter":["Provider failover simulation","Summarize event-driven microservices","","llm-gateway/route"]
};
function validate(input:string){
  const graph=JSON.parse(input);
  const keys=Object.keys(graph);
  if(!keys.length || keys.length>30 || Array.isArray(graph) || keys.some(k=>!k || k.length>50 || !Array.isArray(graph[k]) || graph[k].length>12 || graph[k].some((v:unknown)=>typeof v!=="string" || !Object.hasOwn(graph,v)))) throw Error();
  const path=new Set<string>(), done=new Set<string>();
  function visit(k:string):boolean{
    if(path.has(k)) return true;
    if(done.has(k)) return false;
    path.add(k);
    if(graph[k].some(visit)) return true;
    path.delete(k);
    done.add(k);
    return false;
  }
  return {graph,valid:!keys.some(visit)};
}

async function dispatch(route:string,body:object,channel:string) {
  const signal=AbortSignal.timeout(12000);
  const res=await fetch("/api/"+route,{method:"POST",headers:{"Content-Type":"application/json","x-console-channel":channel},body:JSON.stringify(body),signal});
  if(!res.ok) throw Error();
  const {trace_id}=await res.json();
  if(!trace_id) throw Error();
  while(!signal.aborted){
    const artifact=useLogStore.getState().artifacts[trace_id];
    if(artifact) return artifact;
    await new Promise(resolve=>setTimeout(resolve,120));
  }
  throw Error();
}

export function Lab({slug,statements,remote}:{slug:Demo;statements:Statement[];remote:boolean}){
  const [label,first,second,route]=options[slug];
  const [value,setValue]=useState(first);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [pending,setPending]=useState(false);
  const [mode,setMode]=useState("");
  const channel=useLogStore(s=>s.channel);
  const graph=slug==="hr-workflow-designer",rag=slug==="sih-rag-assistant",argus=slug==="argus";
  function change(v:string){setValue(v);setPending(false);setMessage("");setMode("")}
  async function run(approve=false){
    if(busy||!value.trim()) return;
    setPending(false);setMessage("");setMode("");
    let parsed;
    try{if(graph) parsed=validate(value)}
    catch{setMessage("Enter a JSON object with an array of valid destination nodes for each step.");return}
    setBusy(true);
    let result;
    if(remote && channel){
      try{
        result=await dispatch(approve?"argus/approve":route,approve?{}:graph?{adjacencyList:parsed?.graph}:rag?{query:value}:argus?{command:value}:{prompt:value},channel);
        setMode("Worker result");
      }catch{setMode("Worker unavailable. Showing the local example. Run again to retry.")}
    }else setMode(remote?"Local example · Worker disconnected":"Local example");
    if(graph) setMessage((result?.valid??parsed?.valid)?"Valid workflow. No cycle found.":"Cycle detected. A step leads back to an active node.");
    else if(rag){
      const matches:ReturnType<typeof search>=result?.results??search(statements,value);
      setMessage(matches.slice(0,4).map(m=>"#"+m.id+" · "+m.title).join("\n\n")||"No matches. Try 246 or water quality.");
    }else if(argus){
      const risk=result?result.status==="APPROVAL_REQUIRED":/\b(buy|order|purchase|checkout|delete|remove)\b/i.test(value);
      setPending(!approve && risk);
      setMessage(approve?"Simulated approval complete. No real action was taken.":risk?"Paused before a sensitive action. Allow this simulated step?":"No sensitive keyword detected. The simulation ends here.");
    }else setMessage("Primary provider → HTTP 429 rate limit\nFallback provider → sample response\n\n"+(result?.response_text??"Events let independent services react to changes without waiting for one another."));
    setBusy(false);
  }
  return <div className="lab">
    <label className="eyebrow" htmlFor="example">{label}</label>
    <p>{graph?"Edit the outgoing connections or compare the two graphs.":rag?"Search 525 titles or enter a local record number. The worker also searches descriptions.":argus?"This keyword demo never controls your browser or places an order.":"Fixed example using simulated providers."}</p>
    <textarea id="example" rows={graph?3:2} maxLength={1500} disabled={busy} readOnly={!second} value={value} onChange={e=>change(e.target.value)}/>
    <div className="actions">
      <button className="btn primary" disabled={busy||!value.trim()} onClick={()=>run()}>{busy?"Running…":rag?"Search":graph?"Validate":"Run simulation"}</button>
      {second && <button className="textlink" disabled={busy} onClick={()=>change(value===first?second:first)}>{graph?value===first?"Load cycle":"Load valid graph":rag?value===first?"Try record 246":"Try keywords":value===first?"Try navigation":"Try purchase"}</button>}
    </div>
    {message && <div className="readout" role="status"><small>{mode}</small>{message}
      {pending && <div className="actions"><button className="btn" onClick={()=>run(true)}>Allow simulation</button><button className="btn" onClick={()=>{setPending(false);setMessage("Cancelled. The agent stopped before acting.")}}>Cancel</button></div>}
    </div>}
    {remote && <Traces/>}
  </div>;
}
