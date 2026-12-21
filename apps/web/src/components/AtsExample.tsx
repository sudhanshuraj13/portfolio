"use client";

import { useState } from "react";

export function AtsExample() {
  const [recruiter,setRecruiter] = useState(false);
  return <div className="lab">
    <div className="eyebrow">Illustrative example · Fictional résumé</div>
    <h3>Python backend developer</h3>
    <p>Role requirements — Python, FastAPI and PostgreSQL</p>
    <p>Experience — “I built a Django API backed by PostgreSQL.”</p>
    <div className="actions">
      {["Candidate","Recruiter"].map((label,i)=><button key={label} className="btn" aria-pressed={recruiter===!!i} onClick={()=>setRecruiter(!!i)}>{label}</button>)}
    </div>
    <div className="readout" aria-live="polite">
      {recruiter?"Interview question — How would you move a Django endpoint to FastAPI while keeping the same validation behavior?":"Skill gap — Your Django work shows related experience. If you have used FastAPI, include a specific example. Otherwise, build a small endpoint to practice request validation."}
    </div>
  </div>
}
