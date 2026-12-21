"use client";
import {useState} from "react";
import profile from "@/profile";
export function CopyEmail(){
  const [label,setLabel]=useState("Copy email");
  return <button className="textlink" aria-live="polite" onClick={async()=>{
    try {await navigator.clipboard.writeText(profile.email);setLabel("Copied");}
    catch {setLabel("Select email to copy");}
    setTimeout(()=>setLabel("Copy email"),2400);
  }}>{label}</button>;
}
