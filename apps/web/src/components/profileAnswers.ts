import profile from "@/profile";

const normalize = (text: string) => text.toLowerCase().replace(/[.?!]/g, "").replace(/[-\s]+/g, " ").trim();

export const suggestions = [
  "What are his core skills?",
  "Tell me about Argus",
  "What did he build at Clinixs?",
];

// Only answer specific, unambiguous questions locally. Comparisons and follow-ups go to AI.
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

export function relatedFact(message: string) {
  const question = normalize(message);
  const project = profile.projects.find(p => question.includes(normalize(p.name)) || question.includes(normalize(p.slug)));
  if (project) return project.name + " — " + project.summary;
  if (/ocr|medical document/.test(question)) return profile.experience[1];
  if (/clinixs|internship|meera/.test(question)) return profile.experience[0];
  if (/graduat|thapar|education/.test(question)) return profile.education;
  return "You can also reach Sudhanshu at " + profile.email + ".";
}
