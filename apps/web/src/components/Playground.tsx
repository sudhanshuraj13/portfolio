import data from "../../../server/data/sih_problems.json";
import { Lab } from "./Lab";

export type Demo = "argus"|"sih-rag-assistant"|"edu-filter"|"hr-workflow-designer";

export function Playground({slug,remote=false}:{slug:Demo;remote?:boolean}){
  const statements = slug==="sih-rag-assistant" ? data.data.map(({title,ps_number})=>({title,ps_number:String(ps_number)})) : [];
  return <Lab slug={slug} statements={statements} remote={remote}/>;
}
