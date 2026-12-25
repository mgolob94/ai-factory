// Run with: node --test .claude/hooks/guard.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { check, POLICY } from "./guard.mjs";

const ROOT = "/repo";
const bash = (command, agent_type) => check({ tool_name: "Bash", tool_input: { command }, agent_type, cwd: ROOT }, ROOT);
const write = (file_path, agent_type) => check({ tool_name: "Write", tool_input: { file_path }, agent_type, cwd: ROOT }, ROOT);
const read = (file_path) => check({ tool_name: "Read", tool_input: { file_path }, cwd: ROOT }, ROOT);

const blocked = (name, run, cases) => cases.forEach((c) => test(`blokira ${name}: ${c}`, () => assert.ok(run(c))));
const allowed = (name, run, cases) => cases.forEach((c) => test(`dovoli ${name}: ${c}`, () => assert.equal(run(c), null)));

blocked("branje", read, ["/repo/apps/a/.env", "/repo/.env.local", ".env.production", "/repo/.envrc"]);
allowed("branje", read, ["/repo/apps/a/.env.example", "/repo/src/env.ts", "/repo/apps/a/src/environment.ts"]);

blocked("ukaz", bash, [
  "cat .env", "cat apps/a/.env.local", "cp .env.example .env", "source ./.env", "git show HEAD:.env",
  `node -e "require('fs').readFileSync('.env')"`, "printenv", "env | grep KEY", "grep -rn SECRET .", "rg --hidden KEY",
  "vercel --prod", "npx vercel deploy --prod", "npx vercel@latest --prod --yes", "vercel promote x", "vercel env pull", "cd apps/a && vercel rollback",
  "git push", "git push origin", "git push origin main", "git push origin HEAD", "git push origin feat/x:main",
  "git push --force origin feat/x", "git -C apps/a push origin main", "git push origin +feat/x", "npm test && git push origin main",
  "gh pr merge 3", "gh api -X PUT repos/a/b/pulls/1/merge", "npm publish", "supabase db push", "npx supabase link",
  "npx wrangler deploy", "terraform apply",
]);
allowed("ukaz", bash, [
  "cat .env.example", "npm run dev", "node -e \"console.log(process.env.NODE_ENV)\"", "git push -u origin feat/x", "git add -A && git commit -m 'feat: add form'",
  "npx vercel build", "npx supabase start", "gh pr view 3", "grep -n foo src/a.ts", "NODE_ENV=test npm test", "git push origin feat/main-menu",
]);

const mcp = (tool_name) => check({ tool_name, tool_input: {}, cwd: ROOT }, ROOT);
blocked("konektor", mcp, ["mcp__Vercel__request_promote", "mcp__Vercel__create_deployment", "mcp__Supabase__apply_migration", "mcp__Supabase__execute_sql"]);
allowed("konektor", mcp, ["mcp__Vercel__get_runtime_logs", "mcp__Supabase__list_tables", "mcp__Notion__notion-create-pages"]);

const reviewer = (c) => bash(c, "code-reviewer");
blocked("pregledovalcu", reviewer, ["rm -rf src", "echo x > src/a.ts", "git commit -m x", "npm audit fix", "find . -delete", "ls; touch a", "echo $(touch a)", "curl https://example.com", "npm install x", "sed -i s/a/b/ src/a.ts", "sed -n 'w /repo/x' a"]);
allowed("pregledovalcu", reviewer, ["git diff main...HEAD", "node -v", "sed -n '1,40p' src/a.ts", "npm run typecheck 2>&1 | tail -20", "cd apps/a && npm test", "npm audit --omit=dev", "grep -n 'a > b; c' src/a.ts", "find src -name '*.ts'", "curl -s http://localhost:3000/"]);

const scope = [
  ["senior-dev-frontend", "apps/a/src/app/page.tsx", true],
  ["senior-dev-frontend", "apps/a/next.config.ts", true],
  ["senior-dev-frontend", "apps/a/e2e/x.spec.ts", false],
  ["senior-dev-backend", "apps/a/tests/x.test.ts", false],
  ["senior-dev-backend", "apps/a/docs/spec.md", false],
  ["senior-dev-backend", ".claude/hooks/guard.mjs", false],
  ["product-manager", "apps/a/docs/spec.md", true],
  ["product-manager", "apps/a/src/app/page.tsx", false],
  ["ux-ui-designer", "apps/a/src/components/ui/button.tsx", true],
  ["ux-ui-designer", "apps/a/src/components/hero.tsx", false],
  ["qa-engineer", "apps/a/src/server/a.test.ts", true],
  ["qa-engineer", "apps/a/src/server/a.ts", false],
  ["devops-engineer", ".github/workflows/a.yml", true],
  ["devops-engineer", ".claude/settings.json", false],
  ["security-agent", "apps/a/docs/x.md", false],
  ["seo-growth", "apps/a/src/app/[locale]/opengraph-image.tsx", true],
  ["technical-writer", "apps/a/README.md", true],
  ["technical-writer", "README.md", false],
  ["gdpr-agent", "/etc/x", false],
  ["gdpr-agent", "apps/a/docs/gdpr/../../src/x.ts", false],
  [undefined, "CLAUDE.md", true],
];
for (const [agent, file, ok] of scope) {
  test(`${agent ?? "orkestrator"} ${ok ? "sme" : "ne sme"} pisati ${file}`, () => assert.equal(write(file, agent) === null, ok));
}

test("vsak agent ima pravice, orodja in model", () => {
  const dir = new URL("../agents/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
  assert.deepEqual(files.map((f) => f.slice(0, -3)).sort(), Object.keys(POLICY).sort());
  assert.equal(files.length, 20);
  for (const file of files) {
    const text = readFileSync(new URL(file, dir), "utf8");
    const field = (key) => text.match(new RegExp(`^${key}: (.+)$`, "m"))?.[1];
    const name = field("name");
    assert.equal(`${name}.md`, file);
    assert.match(field("model"), /^(sonnet|opus)$/);
    const tools = field("tools").split(", ");
    assert.equal(tools.includes("Bash"), Boolean(POLICY[name].bash), `${name}: Bash`);
    assert.equal(tools.includes("Write"), POLICY[name].write.length > 0, `${name}: Write`);
    assert.ok(!tools.includes("Agent"), `${name}: Agent`);
  }
});
