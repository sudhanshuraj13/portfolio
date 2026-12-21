import profile from "@/profile";

const normalize = (text: string) => text.toLowerCase().replace(/[.?!]/g, "").replace(/[-\s]+/g, " ").trim();

export const suggestions = [
  "What are his core skills?",
  "Tell me about Argus",
  "What did he build at Clinixs?",
];

// Only answer specific, unambiguous questions locally.
export function profileAnswer(message: string) {
  const question = normalize(message);
  const topic = question.replace(/^(tell me about |what is |describe |explain )/, "");
  const project = profile.projects.find(p => [p.name, p.slug, p.repo].some(name => normalize(name) === topic));
  if (project) return project.name + " — " + project.summary + " Built with " + project.stack.join(", ") + ".";
  if (/^(what are )?((his|your|sudhanshu’s|sudhanshu's) )?(core |technical )?(skills|tech stack)$/.test(question)) {
    return "Sudhanshu builds AI agents and backend services with Python, TypeScript, FastAPI and Node.js. He also works with LangGraph, PostgreSQL and Redis.";
  }
  if (topic === "clinixs" || /^(what did (he|you|sudhanshu) (build|do) at clinixs|((his|your) )?(internship|experience)( at clinixs)?)$/.test(question)) {
    return profile.position + " at " + profile.company + " (" + profile.period + ")\n" + profile.experience.join("\n");
  }
  if (/^((his|your) )?(education|educational background)$/.test(topic)) return profile.education;
  if (/^(how can i (reach|contact) (him|you|sudhanshu)|((his|your) )?(email|contact details))$/.test(question)) return profile.email;
}

// Send only public profile facts in the question to services without history support.
export function relevantFacts(message: string, previous?: string): string {
  const question = normalize(message);
  const facts: string[] = [];
  for (const project of profile.projects) {
    const names = [project.name, project.slug, project.repo];
    if (project.slug === "argus") names.push("assistive glasses", "voice controlled browser");
    if (project.slug === "sih-rag-assistant") names.push("SIH", "Smart India Hackathon");
    if (names.some(name => question.includes(normalize(name)))) {
      facts.push(project.name + " — " + project.summary + " Stack: " + project.stack.join(", ") + ".");
    }
  }
  if (/clinixs|internship|meera|ocr|medical (document|data)/.test(question)) {
    facts.push(profile.company + " (" + profile.period + ") — " + profile.experience.join(" "));
  }
  if (/graduat|thapar|education/.test(question)) facts.push(profile.education);
  if (!facts.length && previous && /\b(it|its|that|this|the project|he use|you use|approval|stack)\b/.test(question)) {
    return relevantFacts(previous);
  }
  return facts.join("\n");
}
