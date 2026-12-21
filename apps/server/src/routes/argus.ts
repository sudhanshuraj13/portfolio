import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { executionQueue } from "../workers/queue.js";

export async function argusRoutes(app: FastifyInstance) {
  app.post("/execute", async (request, reply) => {
    const { command } = request.body as { command: string };

    if (!command?.trim()) {
      return reply.status(400).send({ error: "Command is required" });
    }

    const trace_id = `SR-ARGUS-${randomUUID()}`;

    await executionQueue.add("argus-job", {
      channel: request.headers["x-console-channel"],
      type: "ARGUS",
      trace_id,
      payload: { command }
    });

    return reply.send({
      status: "QUEUED",
      trace_id,
      message: "Job dispatched to ai-execution-queue"
    });
  });

  app.post("/approve", async (request, reply) => {
    const trace_id = `SR-ARGUS-${randomUUID()}`;
    await executionQueue.add("argus-job", {
      channel: request.headers["x-console-channel"],
      type: "ARGUS_APPROVE",
      trace_id,
      payload: {}
    });

    return reply.send({
      status: "QUEUED",
      trace_id,
      message: "Approval job dispatched to ai-execution-queue"
    });
  });
}
