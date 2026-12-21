# Sudhanshu Raj | AI & Backend Engineer

[Portfolio](https://sudhanshuraj.vercel.app/) · [Projects](https://sudhanshuraj.vercel.app/projects)

The site features an Argus voice automation case study, an SIH search demo and a NextGen ATS walkthrough. Edu-filter and HR Workflow Designer also have interactive examples.

## Local development

Use Node.js 22.12+ and pnpm. Run `pnpm install`, then `pnpm dev:web` for the standalone site on port 3000. Run `pnpm build` to compile both apps. Next.js fetches Inter and JetBrains Mono during compilation.

The frontend works without credentials. The project pages use local examples. Consoles can also dispatch jobs to Fastify on port 4000. Run `pnpm dev:server` with the Redis and Prisma database settings in the root .env. Set GROQ_API_KEY for chat. For separate deployments configure NEXT_PUBLIC_API_URL and NEXT_PUBLIC_WS_URL in the web build. Deploy the server and web together. Use a single Fastify instance with its embedded BullMQ worker because socket routing is process-local.

## Maintenance

- Edit apps/server/src/profile.json for the shared contact, experience and project data. Build from the monorepo root with both apps available.
- Replace apps/web/public/Sudhanshu-Raj-Resume.pdf to refresh the résumé.
- The assistant uses Groq when available and a local profile summary otherwise. Chat history lives in the current tab. Only aggregate usage metrics are stored for chat.
- Run `node --test apps/server/test/portfolio.test.mjs` after compiling the server to test isolated delivery and search.
