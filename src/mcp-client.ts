import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { join } from "node:path";



// The new book (or array of books) comes from the first command-line argument.
const newBookArg = process.argv[2];
// if (!newBookArg) {
//   console.error(
//     "Usage: node --experimental-strip-types src/mcp-client.ts '{\"name\":\"book4\",\"chapters\":[]}'"
//   );
//   process.exit(1);
// }
const newBook = newBookArg ? JSON.parse(newBookArg): undefined; // fails early if the JSON is invalid


async function main() {
  // 1. Initialize the client
  const client = new Client({
    name: "my-ts-client",
    version: "1.0.0",
  });

  // 2. Configure the transport (spawns the server as a child process)
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [join(import.meta.dirname, "..", "dist", "index.js")], // Replace with your server path
  });

  try {
    // 3. Connect and complete the initialize handshake
    await client.connect(transport);
    console.log("Connected to MCP server!");

    // 4. List available tools
    const { tools } = await client.listTools();
    console.log(
      "Available tools:",
      tools.map((t) => t.name)
    );

    // 5. Call a specific tool (example: calling a 'read_pdf' tool)
    if (tools.some((t) => t.name === "read")) {
      const result = await client.callTool({
        name: "read",
        arguments: {},
      });
      console.log("Tool result:", result.content);
    }
    if (newBook !== undefined && tools.some((t) => t.name === "edit")) {
      const result = await client.callTool({
        name: "edit",
        arguments: { content: JSON.stringify(newBook) },
      });
      console.log("Edit result:", result.content);
    }
    
    
  } finally {
    // 6. Clean up the transport and child process
    await client.close();
  }
}

main().catch(console.error);