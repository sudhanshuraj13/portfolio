import { Site, Work } from "@/components/Site";
import { projects } from "@/profile";

export const metadata = { title:"Projects", description:"Explore Sudhanshu Raj’s AI agents, retrieval systems, developer tools and parallel computing projects." };

export default function Projects() {
  return <Site><div className="wrap section page">
    <div className="eyebrow">Engineering portfolio</div>
    <h1>Projects<em>.</em></h1>
    <p className="lead">Explore the design decisions, try a demo or read the code.</p>
    <Work projects={projects}/>
  </div></Site>;
}
