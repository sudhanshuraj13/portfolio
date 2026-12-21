import Link from "next/link";
import { Site } from "@/components/Site";
import { Playground } from "@/components/Playground";
import { projectFor } from "@/components/Case";

const project=projectFor("hr-workflow-designer");
export const metadata={ title:project.name+" console" };

export default function ConsolePage(){
  return <Site><div className="wrap section page case">
    <Link href="/projects/hr-workflow-designer" className="textlink">← {project.name}</Link>
    <h1>{project.console}</h1>
    <Playground slug="hr-workflow-designer" remote/>
  </div></Site>;
}
