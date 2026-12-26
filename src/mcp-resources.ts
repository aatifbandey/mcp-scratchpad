import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"

const server = new McpServer({
    name: "docs-server",
    version: "1.0.0",
})

const readmePath = join(import.meta.dirname, "..", "README.md")

server.registerResource('guide', "docs://guide", 
    { 
        title: "Project guide", 
        description: "The project README", 
        mimeType: "text/markdown" 
    },
  async (uri) => ({
    contents: [{
      uri: uri.href,
      mimeType: "text/markdown",
      text: await readFile(readmePath, "utf-8"),
    }],
  }),
);
await server.connect(new StdioServerTransport())
