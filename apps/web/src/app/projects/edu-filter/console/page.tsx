import Link from "next/link";
import { Site } from "@/components/Site";
import { Playground } from "@/components/Playground";
import { projectFor } from "@/components/Case";

const project=projectFor("edu-filter");
export const metadata={ title:project.name+" console" };

export default function ConsolePage(){
  return <Site><div className="wrap section page case">
    <Link href="/projects/edu-filter" className="textlink">← {project.name}</Link>
    <h1>{project.console}</h1>
    <Playground slug="edu-filter" remote/>
  </div></Site>;
}
