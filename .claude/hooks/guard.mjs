#!/usr/bin/env node
// PreToolUse guard. Enforces three things for every agent, the orchestrator included:
//   1. .env files are never read or written (.env.example is allowed)
//   2. nothing reaches production
//   3. each of the 20 agents writes only where its role allows
// It catches normal and careless use. It is not a sandbox: a shell can always be made to
// hide what it does, so keep production credentials off the machine the agents run on.
import { readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CODE = [
  "src/**", "public/**", "messages/**", "content/**", "evals/**", "scripts/**",
  "supabase/**", "drizzle/**", "prisma/**", ".env.example", ".gitignore",
  "package.json", "package-lock.json", "components.json", "tsconfig.json",
  "*.config.{ts,mjs,js}",
];

// Paths are relative to apps/<app>/. A leading "/" means relative to the repo root.
// bash: "full" | "readonly" (allowlist below). Agents without Bash ignore it.
export const POLICY = {
  "product-manager": { write: ["docs/spec.md", "docs/product/**"] },
  "market-researcher": { write: ["docs/research/**"] },
  "software-architect": { write: ["docs/architecture.md", "docs/tasks.md", "docs/adr/**"], bash: "readonly" },
  "ux-ui-designer": {
    write: ["docs/design/**", "src/components/ui/**", "src/app/globals.css", "components.json"],
    bash: "readonly",
  },
  "ux-writer": { write: ["messages/**", "docs/copy/**"] },
  "senior-dev-frontend": { write: CODE, bash: "full" },
  "senior-dev-backend": { write: CODE, bash: "full" },
  "senior-dev-integrations": { write: CODE, bash: "full" },
  "database-engineer": { write: [...CODE, "docs/db/**"], bash: "full" },
  "ai-engineer": { write: [...CODE, "docs/adr/**"], bash: "full" },
  "code-reviewer": { write: [], bash: "readonly" },
  "qa-engineer": {
    write: ["docs/qa/**", "tests/**", "src/**/*.test.{ts,tsx}", "vitest.config.{ts,mts}"],
    bash: "full",
  },
  "e2e-test-engineer": { write: ["e2e/**", "playwright.config.ts"], bash: "full" },
  "security-agent": { write: [], bash: "readonly" },
  "gdpr-agent": { write: ["docs/gdpr/**"] },
  "performance-accessibility": {
    write: [],
    bash: "readonly",
    alsoRun: [/^npx (--yes |-y )?(lighthouse|@axe-core\/cli)(@\S+)? /, /^(npm run start|npx next start)\b/, /^kill \d+$/],
  },
  "devops-engineer": {
    write: [
      "/.github/**", "docs/ops/**", "vercel.json", ".env.example", ".gitignore", ".nvmrc",
      "package.json", "package-lock.json", "next.config.ts", "scripts/**", "Dockerfile", ".dockerignore",
    ],
    bash: "full",
  },
  sre: {
    write: ["docs/ops/**", "src/instrumentation*.ts", "src/app/api/health/**", "src/lib/logger*", "sentry.*.config.ts"],
    bash: "full",
  },
  "seo-growth": {
    write: [
      "docs/growth/**", "content/**", "messages/**", "src/lib/seo/**", "src/app/sitemap.ts", "src/app/robots.ts",
      "src/app/manifest.ts", "src/app/**/opengraph-image.tsx",
    ],
    bash: "readonly",
  },
  "technical-writer": { write: ["README.md", "CHANGELOG.md", "docs/guides/**"], bash: "readonly" },
};

const READONLY_COMMANDS = [
  /^(cd|ls|pwd|cat|head|tail|wc|jq|grep|rg|diff|echo|uniq|cut|test|sleep|true|ps|lsof)\b/,
  /^sort\b(?!.*\s(-\w*o|--output))/,
  /^(node|npm) (-v|--version)$/,
  /^sed -n ('\d+(,\d+)?p'|"\d+(,\d+)?p"|\d+(,\d+)?p) /,
  /^find(?!.*\s-(delete|exec|execdir|ok|okdir|fprint\S*|fls)\b)/,
  /^git (-C \S+ )?((status|diff|log|show|blame|grep|ls-files|rev-parse|merge-base|check-ignore)\b(?!.*(--output|--open-files-in-pager|\s-O))|branch (--show-current|--list|-a)\b)/,
  /^npm (ls|audit|outdated|view|explain)\b(?!.*\bfix\b)/,
  /^npm (test|run (typecheck|lint|test|test:unit|test:e2e|e2e|build))\b(?!.*--fix)/,
  /^npx (tsc --noEmit|vitest run|playwright test|eslint)\b(?!.*(--fix|--output-file|\s-o\b|--update))/,
  /^curl(?!.*\s(-[a-zA-Z]*[oOTK]|--output\S*|--remote-name\S*|--upload-file|--config)\b)\s[^|]*\bhttps?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|\s|["']|$)/,
];

const globToRegExp = (glob) => {
  const source = glob
    .replace(/[.+^$()|[\]\\]/g, "\\$&")
    .replace(/\{([^}]+)\}/g, (_, list) => `(?:${list.split(",").join("|")})`)
    .replace(/\*\*\/|\*\*|\*/g, (m) => (m === "**/" ? "(?:.*/)?" : m === "**" ? ".*" : "[^/]*"));
  return new RegExp(`^${source}$`);
};

const isSecretEnvPath = (p) => /^\.env(?!\.example$)/i.test(path.basename(p));

// A ".env" file name anywhere in a command, but not process.env and not .env.example.
const ENV_IN_COMMAND = /(?<![\w)\]])\.env(?!\.example(?![\w-]|\.\w))(?=rc\b|[^a-z]|$)/i;

// Flags, with or without a value, that may stand between a program and its subcommand.
const FLAGS = String.raw`(?:\s+-{1,2}[\w-]+(?:[= ](?!-)\S+)?)*?\s+`;
const program = (name, rest) => new RegExp(String.raw`(?<![\w.-])(?:${name})(?:@\S+)?${rest}`);

const PRODUCTION = [
  [program("vercel|vc", String.raw`(?=\s)[^;&|\n]*\s(?:--prod|--production|--target[= ]production)\b`), "objava v produkcijo"],
  [program("vercel|vc", `${FLAGS}(?:promote|rollback|redeploy|rolling-release|alias|domains|dns|certs|env|remove|rm)\\b`), "sprememba produkcije na Vercelu"],
  [program("gh", `${FLAGS}(?:pr\\s+merge|workflow\\s+run|release\\s+create|secret|variable)\\b`), "združitev ali objava na GitHubu"],
  [program("gh", `${FLAGS}api\\b[^;|\\n]*/(?:merge|dispatches|deployments|releases)\\b`), "združitev ali objava na GitHubu"],
  [program("npm|pnpm|yarn|bun", `${FLAGS}publish\\b`), "objava paketa"],
  [program("supabase", `${FLAGS}(?:db\\s+push|functions\\s+deploy|secrets|link|config\\s+push)\\b`), "sprememba oddaljene baze"],
  [program("supabase", `${FLAGS}(?:db|migration)\\b[^;&|\\n]*\\s--(?:linked|db-url)\\b`), "sprememba oddaljene baze"],
  [program("netlify|fly|flyctl|railway|wrangler", String.raw`(?=\s)[^;&|\n]*\s(?:deploy|up|publish)\b`), "objava v produkcijo"],
  [/(?:^|[;&|(\n]\s*|\bsudo\s+)(?:ssh|scp|sftp|hcloud|kamal)\s/, "dostop do strežnika"],
  [/(?:^|[;&|(\n]\s*)rsync\b[^;&|\n]*\s[\w.@-]+::?[\w/~.]/, "dostop do strežnika"],
  [program("docker", `${FLAGS}(?:push|stack\\s+deploy)\\b`), "objava slike"],
  [program("terraform|tofu|pulumi", `${FLAGS}(?:apply|destroy|up)\\b`), "sprememba infrastrukture"],
  [program("kubectl", `${FLAGS}(?:apply|delete|rollout)\\b`), "sprememba infrastrukture"],
];

// Commit messages may mention anything, so they are not checked as commands.
const withoutCommitMessages = (command) =>
  command.replace(
    /(\bgit\b[^;&|\n]*\bcommit\b[^;&|\n]*?\s(?:-\w*m|--message)[= ]?\s*)("\$\(cat <<'(\w+)'\n[\s\S]*?\n\s*\3\n?\s*\)"|'[^']*'|"(?:\\.|[^"\\$`])*")/g,
    '$1""',
  );

function checkPush(command) {
  const plain = command.replace(/\s*(?:\d|&)?>{1,2}(?:&\d|\s*[^\s;&|)]+)/g, "").replace(/[(){}]/g, " ");
  for (const [, args] of plain.matchAll(/\bgit\s+(?:-\S+\s+(?:[^-\s]\S*\s+)?)*push\b([^;&|\n]*)/g)) {
    const words = args.trim().split(/\s+/).filter(Boolean).map((w) => w.replace(/["']/g, ""));
    if (words.some((w) => /^(-[a-zA-Z]*[fd][a-zA-Z]*|--force.*|--mirror|--all|--delete|--tags)$/.test(w))) {
      return "git push s prisilo, brisanjem ali vsemi vejami ni dovoljen";
    }
    const refs = words.filter((w) => !w.startsWith("-")).slice(1);
    if (refs.length === 0) return "v git push navedi vejo, npr. `git push -u origin feat/ime`";
    for (const ref of refs) {
      const target = ref.split(":").pop().replace(/^refs\/heads\//, "");
      if (ref.startsWith("+") || /^(main|master|production|HEAD|@|)$/.test(target) || /[$`*]/.test(target)) {
        return `git push na "${ref}" ni dovoljen; main je produkcija`;
      }
    }
  }
  return null;
}

function checkReadonly(command, extra = []) {
  const hint = "tvoja vloga sme poganjati samo ukaze za branje in preverjanje";
  if (/`|\$\(|<\(|>\(/.test(command.replace(/'[^']*'/g, "''"))) return `${hint} (brez vgnezdenih ukazov)`;
  const bare = command
    .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, (q) => q.replace(/[;&|<>\n]/g, "_"))
    .replace(/\s*(\d|&)?>\s*\/dev\/null|\s*\d>&\d|\s-o \/dev\/null/g, "");
  if (/>/.test(bare)) return `${hint} (brez pisanja v datoteke)`;
  for (const segment of bare.split(/&&|\|\||[;&|\n]/).map((s) => s.trim()).filter(Boolean)) {
    if (![...READONLY_COMMANDS, ...extra].some((re) => re.test(segment))) return `${hint}; zavrnjeno: ${segment}`;
  }
  return null;
}

function checkWrite(filePath, agent, input, root) {
  const policy = POLICY[agent];
  if (!policy) return null;
  const absolute = path.resolve(input.cwd ?? root, filePath);
  const scratch = [input.scratchpad_dir, tmpdir()].filter(Boolean);
  const inside = (dir) => !path.relative(dir, absolute).startsWith("..") && !path.isAbsolute(path.relative(dir, absolute));
  if (inside(root)) {
    const relative = path.relative(root, absolute).split(path.sep).join("/").replace(/^\.claude\/worktrees\/[^/]+\//, "");
    const inApp = relative.match(/^apps\/[^/]+\/(.+)$/)?.[1];
    const allowed = policy.write.some((glob) =>
      glob.startsWith("/") ? globToRegExp(glob.slice(1)).test(relative) : inApp && globToRegExp(glob).test(inApp),
    );
    if (allowed) return null;
    return policy.write.length === 0
      ? `${agent} samo bere; najdbo vrni v poročilu`
      : `${agent} ne sme pisati v ${relative}; dovoljeno v aplikaciji: ${policy.write.join(", ")}`;
  }
  return scratch.some(inside) ? null : `${agent} ne sme pisati zunaj repozitorija`;
}

/** Returns the reason to block the call, or null to leave it to the normal permission flow. */
export function check(input, root) {
  const { tool_name: tool = "", tool_input: args = {}, agent_type: agent } = input;
  const target = args.file_path ?? args.notebook_path ?? args.path;

  if (typeof target === "string" && isSecretEnvPath(target)) return ".env datoteke so zaprte; uporabi .env.example";
  if (tool === "Grep" && typeof args.glob === "string" && ENV_IN_COMMAND.test(args.glob)) {
    return ".env datoteke so zaprte; uporabi .env.example";
  }

  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool)) return target ? checkWrite(target, agent, input, root) : null;

  if (/^(Bash|PowerShell|Monitor)$/.test(tool)) {
    const command = withoutCommitMessages(String(args.command ?? "").replace(/\\\r?\n/g, " "));
    if (ENV_IN_COMMAND.test(command.replace(/\bgit check-ignore\b[^;&|\n]*/g, ""))) return ".env datoteke so zaprte; uporabi .env.example";
    if (/(^|[;&|\n]\s*)(printenv\b|env\s*($|[;&|\n]))/.test(command)) return "izpis okoljskih spremenljivk ni dovoljen";
    if (/(?<!\bgit(?: -C \S+)? )\bgrep\b[^;&|\n]*\s(-[a-zA-Z]*[rR][a-zA-Z]*|--recursive)\b/.test(command) || /\brg\s[^;&|\n]*(--hidden|-uu|-\.)/.test(command)) {
      return "rekurzivno iskanje v lupini lahko izpiše .env; uporabi orodje Grep ali git grep";
    }
    for (const [pattern, reason] of PRODUCTION) {
      if (pattern.test(command)) return `${reason} ni dovoljena; to stori uporabnik`;
    }
    return checkPush(command) ?? (POLICY[agent]?.bash === "readonly" ? checkReadonly(command, POLICY[agent].alsoRun) : null);
  }

  // Connectors: reading is fine, changing a remote environment or reading its secrets is not.
  const [, service, action] = tool.match(/^mcp__.*?(vercel|supabase|github).*?__(.+)$/i) ?? [];
  if (!action) return null;
  const reads = /^(get|list|search|query|find|count|aggregate|read|check)[_-]/i.test(action);
  if (/(^|[_-])(envs?|secrets?)([_-]|$)/i.test(action)) return `${action} bere ali spreminja skrivnosti; to stori uporabnik`;
  if (/github/i.test(service)) {
    return !reads && /merge|push_files|create_or_update_file|delete|workflow|release/i.test(action)
      ? `${action} lahko spremeni main; to stori uporabnik`
      : null;
  }
  if (!reads) return `${action} spreminja oddaljeno okolje; to stori uporabnik`;
  return null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const reason = check(input, process.env.CLAUDE_PROJECT_DIR ?? input.cwd);
    if (reason) {
      console.error(`Varovalo: ${reason}.`);
      process.exit(2);
    }
  } catch (error) {
    console.error(`Varovalo ni moglo preveriti klica, zato je zavrnjen: ${error.message}`);
    process.exit(2);
  }
}
