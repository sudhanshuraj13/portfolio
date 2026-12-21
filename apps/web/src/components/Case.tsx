import { Stack } from "./Stack";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Terminal } from "lucide-react";
import { projects, source, overview } from "@/profile";
import { Site, Tags } from "./Site";
import { Playground } from "./Playground";
import { AtsExample } from "./AtsExample";

const studies = {
  argus: [
    ["Where should an agent stop?", "“Find a blue shirt and buy it” sounds like one instruction. Searching is reversible. Spending money is a different decision. The browser agent checks the proposed action and pauses at checkout until the user confirms."],
    ["From speech to a browser action", "The early prototype below uses voice to navigate the web. In the wider Argus assistive glasses project, a Raspberry Pi processes speech and forwards commands over a WebSocket to a Chrome extension. Site-specific routines and a risk classifier guide the next browser action."],
    ["What stays on the device?", "Obstacle alerts run on a dedicated ESP32 so a network delay doesn’t block the local buzzer. The backend test report shows the alert flag switching from true at 80 cm to false at 81 cm. These are software boundary tests. Physical calibration and participant trials are separate steps."],
  ],
  "sih-rag-assistant": [
    ["Two ways to find a problem", "A team might know a specific problem ID or just have an idea about monitoring river water. In the full app, recognized IDs go directly to the source records. Vector search also finds passages related to the wording of the question."],
    ["Grounding the answer", "Playwright collects problem statements. Transformers.js generates local embeddings for a Vectra index. The chat route combines exact matches and semantic sources into the model context before streaming a response."],
    ["Try the retrieval step", "This lightweight demo ranks keywords with extra weight for title matches. Enter a local dataset number such as 246 to retrieve that record directly. The full application adds semantic retrieval and generation and requires your own API key."],
  ],
  "nextgen-ats": [
    ["What counts as evidence of a skill?", "A job asks for FastAPI. A résumé describes a Django service. That is useful evidence of Python web experience, but the framework itself remains unverified. The example below shows how the same evidence leads to two different next steps."],
    ["Inside the Python engine", "The pipeline checks required criteria, computes vector similarity, then uses Laya’s ModernBERT decision models to assess fit. It produces interview questions for recruiters and skill-gap feedback for candidates. When model dependencies are unavailable the engine can use heuristic scoring."],
  ],
  "edu-filter": [
    ["Filtering a changing feed", "Edu-filter reads video titles as YouTube loads recommendations. The Chrome extension uses a study goal and keyword preferences to guide classification, then hides distracting items. A title can be ambiguous, so the preferences are editable."],
    ["What the console demonstrates", "The recording shows the extension itself. The separate console simulates a rate limit and a fallback provider using a fixed example. It does not send video titles to an AI model."],
  ],
  "hr-workflow-designer": [
    ["Spotting a loop before execution", "A hiring workflow can accidentally send a task back to an earlier approval. The editor validates the graph before running it. The demo isolates the cycle check so you can change one connection and see which node causes the loop."],
    ["Why track the active path?", "Two branches can join at a shared task without creating a cycle. Depth-first search distinguishes a previously completed task from a node still on the current path. Only the second case closes a loop."],
  ],
};

export type Study = keyof typeof studies;
export const projectFor = (slug: Study) => projects.find(p=>p.slug===slug)!;
export const metadataFor = (slug: Study) => {
  const p=projectFor(slug);
  return { title:p.name, description:p.summary, alternates:{canonical:overview(p)} };
};

export function Case({slug}:{slug:Study}){
  const p=projectFor(slug);
  return <Site><article className="wrap section page case">
    <Link href="/projects" className="textlink"><ArrowLeft size={17}/> All projects</Link>
    <h1>{p.name}<em>.</em></h1>
    <p className="lead">{p.summary}</p><Tags items={p.stack}/>
    <div className="actions">
      <a className="btn primary" href="#try">Try the example ↓</a>
      {p.video && <a className="btn" href="#recording">Watch demo</a>}
      <a className="textlink" href={source(p)}>Source code <ArrowUpRight size={16}/></a>
    </div>
    {studies[slug].map(([heading,text],i)=><section key={heading}>
      <h2>{heading}</h2><p>{text}</p>
      {slug==="argus" && i===1 && <Stack/>}
      {i===0 && <div id="try">{slug==="nextgen-ats"?<AtsExample/>:<Playground slug={slug}/>}</div>}
    </section>)}
    {slug==="argus" && <a className="textlink" href={source(p)+"/blob/main/docs/REPORT_TEST_RESULTS.md"}>Read the test report <ArrowUpRight size={15}/></a>}
    {p.video && <section id="recording">
      <h2>Demo recording</h2>
      <video controls playsInline preload="none" src={p.video} poster={`/${slug}-poster.jpg`} aria-label={p.name+" demo"}>
        <track kind="captions" src={`/${slug}.vtt`} srcLang="en" label="English" default/>
      </video>
      <p>{slug==="argus"?"In this prototype, saying “Hey Argus, open YouTube” changes the active browser tab.":"The extension applies the configured keyword preferences as the YouTube feed changes."}</p>
    </section>}
    <div className="actions">
      {p.console && <Link className="btn" href={overview(p)+"/console"}><Terminal size={16}/>Open console</Link>}
      {p.live && <a className="textlink" href={p.live}>Full app · API key required <ArrowUpRight size={15}/></a>}
      {slug==="nextgen-ats" && <a className="textlink" href={source(p)+"/blob/main/examples/quickstart.py"}>Read the Python example <ArrowUpRight size={15}/></a>}
    </div>
  </article></Site>;
}
