import profile from "../../server/src/profile.json";

export default profile;
export const projects = profile.projects;
export type Project = typeof projects[number];
export const source = (project: Project) => `${profile.github}/${project.repo}`;
export const overview = (project: Project) => `/projects/${project.slug}`;
