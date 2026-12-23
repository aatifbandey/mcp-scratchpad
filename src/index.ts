import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

const SAMPLE_JSON_PATH = join(import.meta.dirname, "data", "sample.json");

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

const transport = new StdioServerTransport();
await server.connect(transport);
