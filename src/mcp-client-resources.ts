// src/mcp-resources-client.ts
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

async function main() {
  const client = new Client({ name: "resources-client", version: "1.0.0" });

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [join(import.meta.dirname, "..", "dist", "mcp-resources.js")],
  });

  try {
    await client.connect(transport);

    // 1. See which resources the server offers
    const { resources } = await client.listResources();
    console.log("Available resources:", resources.map((r) => r.uri));

    // 2. Read one by its URI (not the file path)
    const { contents } = await client.readResource({ uri: "docs://guide" });
    for (const item of contents) {
      if ("text" in item) console.log(item.text.slice(0, 800), "...");
    }
  } finally {
    await client.close();
  }
}

main().catch(console.error);