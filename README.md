# mcp-scratchpad

A small MCP (Model Context Protocol) project with three parts:

- **`file-editor` server** (`src/index.ts`): tools that read and append to a JSON file. Use this one with Claude Desktop.
- **`docs-server`** (`src/mcp-resources.ts`): exposes the project README as a resource (`docs://guide`).
- **Test client** (`src/mcp-client.ts`): a script that starts the tools server, calls its tools, and prints the results.

## Tools (file-editor server)

| Tool   | Input                              | What it does                                                                 |
| ------ | ---------------------------------- | ---------------------------------------------------------------------------- |
| `read` | none                               | Returns `data/sample.json`, pretty-printed.                                  |
| `edit` | `content` (string, JSON text)      | Appends to the array in `data/sample.json`. An object is added as one item; an array adds all its items. |

Edits are serialized, so concurrent calls don't overwrite each other. Invalid JSON, or a data file that isn't an array, returns an error and leaves the file unchanged.

## Resources (docs-server)

| URI          | Name    | What it returns                          |
| ------------ | ------- | ---------------------------------------- |
| `docs://guide` | `guide` | The project `README.md` as `text/markdown`. |

## Setup

Requirements: Node.js 22 or later and pnpm.

```bash
pnpm install
pnpm build
```

`pnpm build` compiles everything in `src/` to `dist/`. Run it again after any change to `src/`, because the scripts and Claude Desktop run the compiled files in `dist/`.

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

## Test the tools with the client

The client starts the tools server itself, so you don't need Desktop or Inspector.

```bash
pnpm build
pnpm start:client                                   # prints the file contents only
pnpm start:client '{"name":"book7","chapters":[]}'  # appends the book, then prints the file
```

The JSON argument is optional. Each run with an argument appends again, so use a new name each time.

## Try the tools and resources with Inspector

MCP Inspector is a browser UI for calling tools and reading resources by hand.

```bash
pnpm inspect            # tools server (src/index.ts)
pnpm inspect:resources  # resources server (src/mcp-resources.ts)
```

Open the URL Inspector prints, click Connect, then use the Tools tab (for `read` and `edit`) or the Resources tab (for `docs://guide`).

## Data file

Tools work on `data/sample.json` at the project root. The file must be a JSON array of objects, for example:

```json
[
  { "name": "book", "chapters": [{ "name": "chap_1_1" }] }
]
```

## Scripts

| Script                  | What it does                                                                                  |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm build`            | Compile TypeScript from `src/` to `dist/`.                                                    |
| `pnpm start`            | Run the compiled tools server over stdio. It waits for an MCP client, so no output is expected. |
| `pnpm start:client`     | Run the test client, optionally with a JSON book to append.                                   |
| `pnpm inspect`          | Open MCP Inspector for the tools server.                                                      |
| `pnpm inspect:resources`| Open MCP Inspector for the resources server.                                                  |

Running a server directly in a terminal shows nothing, because it speaks MCP over stdin/stdout and waits for a client.
