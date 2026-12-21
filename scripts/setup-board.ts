/**
 * setup-board.ts
 *
 * Creates an Agent Board in your Notion workspace:
 *   1. a board page with the rules (template/board-page.<lang>.md),
 *   2. an inline database under it (template/board.schema.<lang>.json),
 *   3. an "Agent Capabilities" child page (template/capabilities-page.<lang>.md).
 *
 * It only creates new pages. It never edits or deletes anything that already exists.
 *
 * Usage:
 *   cp .env.example .env   # fill it in
 *   npm run setup -- --dry-run          # print what would be created
 *   npm run setup                       # create it
 *   npm run setup -- --with-examples    # also add 3 fictional example rows
 */
import { Client, isFullPage, type CreateDatabaseParameters, type CreatePageParameters } from "@notionhq/client";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Lang = "en" | "zh-CN";
type OptionSource = "personal" | "worker" | "user" | "writer-user";

interface SchemaOption { name: string; color?: string; description?: string }
interface SchemaProperty {
  type: "title" | "unique_id" | "multi_select" | "select" | "date" | "rich_text" | "created_time" | "last_edited_time";
  description?: string;
  prefix?: string;
  options?: SchemaOption[];
  optionsFrom?: OptionSource[];
}
interface BoardSchema {
  language: Lang;
  pageTitle: string;
  databaseTitle: string;
  capabilitiesPageTitle: string;
  userOption: string;
  writerUserOption?: string;
  properties: Record<string, SchemaProperty>;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const WITH_EXAMPLES = args.has("--with-examples");

// ---------- config ----------

function loadDotEnv(): void {
  const file = join(ROOT, ".env");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    const key = m[1]!;
    let value = m[2]!;
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function list(name: string): string[] {
  return (process.env[name] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

function required(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  return v;
}

/** Accepts a bare 32-hex id, a dashed UUID, or a Notion page URL, and returns the id. */
function pageIdFrom(input: string): string {
  const m = input.replace(/-/g, "").match(/([0-9a-f]{32})(?:\?|$|#)/i) ?? input.replace(/-/g, "").match(/([0-9a-f]{32})/i);
  if (!m) throw new Error("NOTION_PARENT_PAGE_ID does not look like a Notion page id or URL.");
  return m[1]!;
}

loadDotEnv();
const lang: Lang = (process.env.BOARD_LANG ?? "en") === "zh-CN" ? "zh-CN" : "en";
const ownerName = process.env.OWNER_NAME?.trim() || (lang === "zh-CN" ? "用户" : "the user");
const timezone = process.env.TIMEZONE?.trim() || "UTC";
const personal = list("PERSONAL_AGENTS");
const workers = list("WORKER_AGENTS");
if (personal.length === 0) throw new Error("PERSONAL_AGENTS needs at least one agent, for example: Claude app,ChatGPT");
const defaultAsker = process.env.DEFAULT_ASKER?.trim() || personal[0]!;
if (!personal.includes(defaultAsker)) throw new Error("DEFAULT_ASKER must be one of PERSONAL_AGENTS.");

const schemaFile = join(ROOT, "template", lang === "zh-CN" ? "board.schema.zh-CN.json" : "board.schema.json");
const schema = JSON.parse(readFileSync(schemaFile, "utf8")) as BoardSchema;

// ---------- build payloads ----------

const COLORS = ["blue", "green", "orange", "purple", "pink", "brown", "yellow", "red", "gray"] as const;

function agentOptions(sources: OptionSource[]): SchemaOption[] {
  const names: string[] = [];
  for (const s of sources) {
    if (s === "personal") names.push(...personal);
    if (s === "worker") names.push(...workers);
    if (s === "user") names.push(schema.userOption);
    if (s === "writer-user") names.push(schema.writerUserOption ?? schema.userOption);
  }
  return [...new Set(names)].map((name, i) => ({ name, color: COLORS[i % COLORS.length] }));
}

type PropertyConfig = NonNullable<CreateDatabaseParameters["initial_data_source"]>["properties"];

function buildProperties(): PropertyConfig {
  const out: Record<string, unknown> = {};
  for (const [name, p] of Object.entries(schema.properties)) {
    const base: Record<string, unknown> = p.description ? { description: p.description } : {};
    switch (p.type) {
      case "title":
      case "date":
      case "rich_text":
      case "created_time":
      case "last_edited_time":
        out[name] = { ...base, [p.type]: {} };
        break;
      case "unique_id":
        out[name] = { ...base, unique_id: { prefix: p.prefix ?? null } };
        break;
      case "select":
      case "multi_select": {
        const options = p.optionsFrom ? agentOptions(p.optionsFrom) : (p.options ?? []);
        out[name] = { ...base, [p.type]: { options } };
        break;
      }
    }
  }
  return out as PropertyConfig;
}

function fill(text: string, extra: Record<string, string> = {}): string {
  const vars: Record<string, string> = {
    OWNER_NAME: ownerName,
    TIMEZONE: timezone,
    PERSONAL_AGENTS: personal.join(", "),
    WORKER_AGENTS: workers.length ? workers.join(", ") : lang === "zh-CN" ? "（暂无）" : "(none yet)",
    DEFAULT_ASKER: defaultAsker,
    CAPABILITIES_PAGE: schema.capabilitiesPageTitle,
    ...extra,
  };
  return text.replace(/\{\{([A-Z0-9_]+)\}\}/g, (all, key: string) => vars[key] ?? all);
}

function boardMarkdown(): string {
  return fill(readFileSync(join(ROOT, "template", `board-page.${lang}.md`), "utf8"));
}

function capabilitiesMarkdown(): string {
  const raw = readFileSync(join(ROOT, "template", `capabilities-page.${lang}.md`), "utf8");
  const m = raw.match(/<!-- agent-section:start -->\n([\s\S]*?)<!-- agent-section:end -->\n?/);
  if (!m) throw new Error("capabilities template is missing its agent-section markers");
  const typeLabel = (a: string) =>
    personal.includes(a) ? (lang === "zh-CN" ? "personal agent" : "Personal agent") : lang === "zh-CN" ? "执行 agent" : "Worker agent";
  const agents = [...personal, ...workers];
  const sections = agents.map((a) => fill(m[1]!, { AGENT_NAME: a, AGENT_TYPE: typeLabel(a) })).join("\n");
  const services = lang === "zh-CN"
    ? ["Notion", "邮箱", "日历", "网盘 / 文档", "GitHub", "浏览器"]
    : ["Notion", "Email", "Calendar", "Drive / Docs", "GitHub", "Browser"];
  const head = `| ${lang === "zh-CN" ? "服务" : "Service"} | ${agents.join(" | ")} |`;
  const sep = `|${" --- |".repeat(agents.length + 1)}`;
  const rows = services.map((s) => `| ${s} |${" ? |".repeat(agents.length)}`);
  const table = [head, sep, ...rows].join("\n");
  return fill(raw.replace(m[0], sections), { ACCOUNT_TABLE: table });
}

function titleText(text: string) {
  return [{ type: "text" as const, text: { content: text } }];
}

// ---------- run ----------

async function main(): Promise<void> {
  const parentId = pageIdFrom(DRY_RUN ? process.env.NOTION_PARENT_PAGE_ID || "0".repeat(32) : required("NOTION_PARENT_PAGE_ID"));
  const properties = buildProperties();
  const board = boardMarkdown();
  const capabilities = capabilitiesMarkdown();

  if (DRY_RUN) {
    console.log(`# Dry run (language ${lang}). Nothing is sent to Notion.\n`);
    console.log("## Board page title:", schema.pageTitle);
    console.log("\n## Database properties\n" + JSON.stringify(properties, null, 2));
    console.log("\n## Board page markdown (first 40 lines)\n" + board.split("\n").slice(0, 40).join("\n"));
    console.log("\n## Capabilities page markdown\n" + capabilities);
    return;
  }

  const notion = new Client({ auth: required("NOTION_TOKEN") });

  // 1. Board page with the rules.
  let markdownOk = true;
  let page;
  try {
    page = await notion.pages.create({
      parent: { type: "page_id", page_id: parentId },
      properties: { title: { title: titleText(schema.pageTitle) } },
      markdown: board,
    } as CreatePageParameters);
  } catch (err) {
    // Fallback: create an empty page and ask the user to paste the rules by hand.
    markdownOk = false;
    console.warn("Creating the page from markdown failed, so the rules were not added:", (err as Error).message);
    page = await notion.pages.create({
      parent: { type: "page_id", page_id: parentId },
      properties: { title: { title: titleText(schema.pageTitle) } },
      children: [
        {
          object: "block",
          type: "callout",
          callout: {
            rich_text: titleText(`Paste the contents of template/board-page.${lang}.md here, above the database.`),
          },
        },
      ],
    });
  }

  // 2. Inline database under the rules.
  const db = await notion.databases.create({
    parent: { type: "page_id", page_id: page.id },
    title: titleText(schema.databaseTitle),
    is_inline: true,
    initial_data_source: { properties },
  });

  // 3. Capabilities child page.
  const caps = await notion.pages.create({
    parent: { type: "page_id", page_id: page.id },
    properties: { title: { title: titleText(schema.capabilitiesPageTitle) } },
    markdown: capabilities,
  } as CreatePageParameters).catch(async (err: Error) => {
    console.warn("Creating the capabilities page from markdown failed:", err.message);
    return notion.pages.create({
      parent: { type: "page_id", page_id: page.id },
      properties: { title: { title: titleText(schema.capabilitiesPageTitle) } },
    });
  });

  // 4. Optional example rows.
  if (WITH_EXAMPLES) {
    const dataSourceId = "data_sources" in db ? db.data_sources[0]?.id : undefined;
    if (!dataSourceId) {
      console.warn("Could not find the new database's data source, so no example rows were added.");
    } else {
      await addExamples(notion, dataSourceId);
    }
  }

  const url = (p: typeof page) => (isFullPage(p) ? p.url : p.id);
  console.log("\nDone.");
  console.log("Board page:        ", url(page));
  console.log("Capabilities page: ", url(caps));
  if (!markdownOk) console.log(`Next: paste template/board-page.${lang}.md into the board page.`);
  console.log("Next: paste the snippets in snippets/ into each agent, replacing {{BOARD_URL}} with the board page link.");
}

async function addExamples(notion: Client, dataSourceId: string): Promise<void> {
  const file = JSON.parse(readFileSync(join(ROOT, "template", "example-rows.json"), "utf8")) as Record<string, unknown>;
  const rows = (file[lang] ?? []) as Array<Record<string, unknown>>;
  const vars = { PERSONAL_1: personal[0]!, WORKER_1: workers[0] ?? personal[0]!, TIMEZONE: timezone };
  for (const row of rows) {
    const props: Record<string, unknown> = {};
    let log: string[] = [];
    for (const [key, raw] of Object.entries(row)) {
      if (key === "log") { log = (raw as string[]).map((l) => fill(l, vars)); continue; }
      const def = schema.properties[key];
      if (!def) continue;
      const value = Array.isArray(raw) ? raw.map((v) => fill(String(v), vars)) : fill(String(raw), vars);
      if (def.type === "title") props[key] = { title: titleText(String(value)) };
      if (def.type === "rich_text") props[key] = { rich_text: titleText(String(value)) };
      if (def.type === "select") props[key] = { select: { name: String(value) } };
      if (def.type === "multi_select") props[key] = { multi_select: (value as string[]).map((name) => ({ name })) };
    }
    await notion.pages.create({
      parent: { type: "data_source_id", data_source_id: dataSourceId },
      properties: props as CreatePageParameters["properties"],
      markdown: log.join("\n\n"),
    } as CreatePageParameters);
  }
  console.log(`Added ${rows.length} example rows.`);
}

main().catch((err: unknown) => {
  console.error((err as Error).message ?? err);
  process.exit(1);
});
