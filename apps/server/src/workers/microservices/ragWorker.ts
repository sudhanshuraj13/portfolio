import { recordSystemLog } from "../../broadcast.js";
import { readFileSync } from "node:fs";
import { search, type Statement } from "../../search.js";

let statements: Statement[] | undefined;
export async function ragWorkerLogic(trace_id: string, { query }: { query: string }) {
  await recordSystemLog(trace_id, "SYSTEM", "RAG_SANDBOX", "INIT", "Loading local problem statements", 0, "SUCCESS");
  const data = statements ??= JSON.parse(readFileSync(new URL("../../../data/sih_problems.json", import.meta.url), "utf8")).data as Statement[];
  const start = Date.now();
  const matches = search(data, query);
  const elapsed = Date.now() - start;
  await recordSystemLog(trace_id, "SUCCESS", "RAG_SANDBOX", "COMPLETE",
    `Found ${matches.length} matches in ${data.length} statements`, elapsed, "SUCCESS");
  return { status: "SUCCESS", results_found: matches.length, results: matches.slice(0, 5), execution_time_ms: elapsed };
}
