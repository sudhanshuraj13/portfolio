import { Site } from "@/components/Site";
import { CopyEmail } from "@/components/CopyEmail";
import { ArrowUpRight } from "lucide-react";
import profile from "@/profile";

export const metadata={title:"Contact",description:"Contact Sudhanshu Raj about AI engineering and backend roles or collaborations."};
export default function Contact(){
  return <Site><div className="wrap section page">
    <div className="eyebrow">{profile.location} · Remote friendly</div>
    <h1>Get in touch<em>.</em></h1>
    <p className="lead">I’m open to AI and backend engineering roles, internships and collaborations.</p>
    <div className="contact-list">
      {[["Email",profile.email,"mailto:"+profile.email],["Phone",profile.phone,"tel:"+profile.phone.replaceAll(" ","")],["LinkedIn","Sudhanshu Raj",profile.linkedin],["GitHub","sudhanshuraj13",profile.github]].map(([k,v,url])=>
        <div className="tool" key={k}><span>{k}</span><a href={url}>{v} <ArrowUpRight size={17}/></a>{k==="Email" && <CopyEmail/>}</div>)}
    </div>
  </div></Site>
}
