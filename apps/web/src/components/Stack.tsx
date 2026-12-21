"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

const layers = [
  ["Voice", "Speech becomes a command."],
  ["Agent", "The agent plans and checks each action."],
  ["Browser", "Chrome runs the approved steps."],
];

function Board({ index }: { index: number }) {
  const traces = [18,28,41,53,64,77,86];
  return <g transform={`translate(238 ${90+index*111})`}>
    <path d="M-154 0v14q0 5 8 9L-10 95q10 5 20 0l136-72q8-4 8-9V0" fill="url(#edge)" stroke="currentColor"/>
    <path d="M-151 14L0 94 151 14" fill="none" stroke="currentColor" opacity=".55"/>
    <g transform="matrix(1 .53 -1 .53 0 -86)" stroke="currentColor" strokeWidth=".85">
      <rect x="1" y="1" width="160" height="160" rx="13" fill="url(#pcb)"/>
      <rect x="7" y="7" width="148" height="148" rx="10" fill="url(#dots)" opacity=".65"/>
      {[0,90,180,270].map(rot=><g key={rot} transform={`rotate(${rot} 81 81)`}>
        <circle cx="15" cy="15" r="3" fill="none"/>
        <circle cx="15" cy="15" r="1" fill="currentColor"/>
        {traces.map((t,i)=><g key={t} opacity={i%2?".7":".45"}>
          <path d={`M${t+13} ${12+i%3*4}v${12+i%2*3}l${24-i*2} ${24-i*2}V58`} fill="none"/>
          <circle cx={t+13} cy={12+i%3*4} r="1.4" fill="currentColor"/>
        </g>)}
        <path d="M15 24v13l23 23v17M11 25v22l20 20v12" fill="none" opacity=".6"/>
      </g>)}
      {index===2 && Array.from({length:6},(_,i)=><rect key={i} x={46+i*3} y={46+i*3} width={70-i*6} height={70-i*6} rx="5" fill="#0b3328"/>)}
      {index===1 && <><rect x="45" y="45" width="72" height="72" rx="7" fill="#042f25"/>
        {Array.from({length:11},(_,i)=><path key={i} d={`M${51+i*6} 40v9m0 64v9M40 ${51+i*6}h9m64 0h9`} strokeWidth="2"/>)}
        <rect x="51" y="51" width="60" height="60" rx="4" fill="url(#core)" stroke="#bcffe2" className="neon"/>
        <text x="81" y="95" textAnchor="middle" fontSize="21" fontWeight="800" fill="#062d24" stroke="none">AI</text></>}
      {index===0 && <rect x="38" y="38" width="86" height="86" rx="18" fill="#07261f" strokeWidth="1.4"/>}
    </g>
    {index===0 && <g className="neon">{[3,6,13,18,9,22,34,18,12,26,43,31,15,8,17,9,4].map((h,i)=>
      <path key={i} d={`M${(i-8)*6} ${-h*.73}v${h*1.46}`} stroke="#77ffc5" strokeWidth="3" strokeLinecap="round"/>)}</g>}
    {[0,1,2,3,4].map(n=><path key={n} d={`M${-127+n*7} ${26+n*3.7}v5`} stroke="#89ffd1" strokeWidth="3"/>)}
    <path d="M32 73l43-23m5-3 28-15" stroke="currentColor" strokeWidth="2.5"/>
  </g>;
}

export function Stack() {
  const [active,setActive]=useState<number|null>(null);
  return <figure className="machine">
    <svg viewBox="0 0 520 426" aria-label="Argus voice, agent and browser layers" role="img">
      <defs>
        <linearGradient id="edge"><stop stopColor="#0f6350"/><stop offset=".5" stopColor="#072d25"/><stop offset=".51" stopColor="#115342"/><stop offset="1" stopColor="#051e19"/></linearGradient>
        <linearGradient id="pcb" x2=".9" y2="1"><stop stopColor="#135344"/><stop offset=".58" stopColor="#062c25"/><stop offset="1" stopColor="#0e4c3c"/></linearGradient>
        <linearGradient id="core" x2="1" y2="1"><stop stopColor="#ccffe7"/><stop offset="1" stopColor="#21e99b"/></linearGradient>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".75" fill="currentColor"/></pattern>
      </defs>
      <g fill="none" stroke="currentColor">
        {[106,128,158,190,226].map(n=><path key={n} opacity=".19" d={`M238 ${319-n*.43}l${n} ${n*.43} -${n} ${n*.43} -${n} -${n*.43}Z`}/>)}
        {[84,238,392].map(x=><path opacity=".55" key={x} d={`M${x} 37V375`} strokeDasharray="3 6"/>)}
        {[[44,49],[444,49],[44,384],[444,384]].map(([x,y])=><path key={x+y} d={`M${x-5} ${y}h10m-5 -5v10`} opacity=".6"/>)}
      </g>
      {[2,1,0].map(index=><g key={index} className={active===null || active===index?"":"muted-board"}>
        <Board index={index}/>
        <g transform={`translate(365 ${75+index*111})`}>
          <circle r="3" fill="currentColor"/><path d="M0 0l28-24h28" stroke="currentColor" fill="none"/>
          <text x="62" y="-20" fill="var(--color-primary-value)" fontSize="12" fontFamily="var(--font-jetbrains-mono)" letterSpacing="1">{layers[index][0].toUpperCase()}</text>
        </g>
      </g>)}
    </svg>
    <figcaption><button type="button" onClick={()=>setActive(active===null?0:active===2?null:active+1)}>
      {active===null?<><span>01 /</span> Explore the Argus stack →</>:<><RotateCcw size={13}/>{layers[active][1]}</>}
    </button></figcaption>
  </figure>;
}
