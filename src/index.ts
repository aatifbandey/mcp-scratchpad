import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js"
import { readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { z } from "zod"

// Works from both src/ (dev) and dist/ (build): data/ sits at the project root.
const SAMPLE_JSON_PATH = join(import.meta.dirname, "..", "data", "sample.json");

const server = new McpServer({
  name: "file-editor",
  version: "1.0.0",
});

server.registerTool("read", {
    title: "read content from file",
    description: "Read the JSON content of data/sample.json and return it as pretty-printed JSON.",
    inputSchema : {}
}, async () => {
    try {
        const raw = await readFile(SAMPLE_JSON_PATH, "utf-8");
        const pretty = JSON.stringify(JSON.parse(raw), null, 2);
        return {
            content: [{ type: "text", text: pretty }],
        };
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
            content: [{ type: "text", text: `Failed to read ${SAMPLE_JSON_PATH}: ${message}` }],
            isError: true,
        };
    }
});

// Serialize edits so concurrent calls don't read the same file state and lose writes.
let editQueue: Promise<unknown> = Promise.resolve();

server.registerTool("edit", {
    title: "edit content of the file",
    description: "Append JSON content to the array in data/sample.json. The content must be valid JSON: an object (added as one item) or an array (its items are added). The file is saved pretty-printed.",
    inputSchema : {
        content: z.string().describe("The JSON to append to data/sample.json, as a JSON string"),
    }
}, ({ content }) => {
    const run = editQueue.then(() => appendToSample(content));
    editQueue = run.catch(() => undefined);
    return run;
});

async function appendToSample(content: string): Promise<CallToolResult> {
    try {
        const rawText = await readFile(SAMPLE_JSON_PATH, "utf-8");
        const existing = JSON.parse(rawText);
        const incoming = JSON.parse(content);

        if (!Array.isArray(existing)) {
            throw new Error("existing file is not a JSON array; cannot append");
        }

        const merged = [...existing, ...(Array.isArray(incoming) ? incoming : [incoming])];
        const pretty = JSON.stringify(merged, null, 2);
        await writeFile(SAMPLE_JSON_PATH, pretty + "\n", "utf-8");
        return {
            content: [{ type: "text", text: `Appended to ${SAMPLE_JSON_PATH}:\n${pretty}` }],
        };
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
            content: [{ type: "text", text: `Failed to edit ${SAMPLE_JSON_PATH}: ${message}` }],
            isError: true,
        };
    }
}


const transport = new StdioServerTransport();
await server.connect(transport);
