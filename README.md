# mcp-scratchpad

A small MCP (Model Context Protocol) server called `file-editor` that lets an MCP client such as Claude Desktop read and append to a JSON file.

## Tools

| Tool   | Input                              | What it does                                                                 |
| ------ | ---------------------------------- | ---------------------------------------------------------------------------- |
| `read` | none                               | Returns `data/sample.json`, pretty-printed.                                  |
| `edit` | `content` (string, JSON text)      | Appends to the array in `data/sample.json`. An object is added as one item; an array adds all its items. |

Edits are serialized, so concurrent calls don't overwrite each other. Invalid JSON, or a data file that isn't an array, returns an error and leaves the file unchanged.

## Setup

Requirements: Node.js 22 or later and pnpm.

```bash
pnpm install
pnpm build
```

`pnpm build` compiles `src/index.ts` to `dist/index.js`. Run it again after any change to `src/`.

## Use with Claude Desktop

1. Build the server (see above) and note the absolute paths to your Node binary and to `dist/index.js`:
   ```bash
   which node
   pwd   # run inside the project folder; the path to dist/index.js is $(pwd)/dist/index.js
   ```
2. Open Claude Desktop's config file:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Or in the app: **Settings → Developer → Edit Config**
3. Add a `file-editor` entry under `mcpServers`. Keep any existing entries and put a comma between them:
   ```json
   "mcpServers": {
     "file-editor": {
       "command": "/absolute/path/to/node",
       "args": ["/absolute/path/to/mcp-scratchpad/dist/index.js"]
     }
   }
   ```
   Use absolute paths. Claude Desktop doesn't run in your shell, so it won't find an nvm-managed `node` on your PATH.
4. Fully quit Claude Desktop (Cmd+Q) and reopen it.
5. Check that `file-editor` appears in the tools list, then ask Claude something like "read the sample data" or "add a book named X to the data".

Each `edit` call asks for approval in Claude Desktop by default. Approving it writes to `data/sample.json` in this project.

## Data file

Tools work on `data/sample.json` at the project root. The file must be a JSON array of objects, for example:

```json
[
  { "name": "book", "chapters": [{ "name": "chap_1_1" }] }
]
```

## Development

| Script            | What it does                                                         |
| ----------------- | -------------------------------------------------------------------- |
| `pnpm build`      | Compile TypeScript to `dist/`.                                       |
| `pnpm start`      | Run the compiled server over stdio (it waits for an MCP client; no output is expected). |
| `pnpm inspect`    | Open MCP Inspector in the browser to try the tools by hand.          |

Running the server directly in a terminal shows nothing, because it speaks MCP over stdin/stdout and waits for a client.
