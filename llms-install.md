# Install the toolspace MCP server

toolspace is a remote MCP server: 34 free developer tools (JSON, diff, encoding,
text, regex, cron and more) over Streamable HTTP. There is nothing to install
locally, no API key and no account. The endpoint is:

https://toolspace.tech/mcp

## Add it to a client

Claude Code (one command):

```sh
claude mcp add --transport http toolspace https://toolspace.tech/mcp
```

Cursor (`~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "toolspace": {
      "url": "https://toolspace.tech/mcp"
    }
  }
}
```

VS Code (`.vscode/mcp.json`, or the MCP: Add Server command with HTTP):

```json
{
  "servers": {
    "toolspace": {
      "type": "http",
      "url": "https://toolspace.tech/mcp"
    }
  }
}
```

Clients that only launch a local command (for example Claude Desktop) reach the
same endpoint through a bridge:

```json
{
  "mcpServers": {
    "toolspace": {
      "command": "npx",
      "args": ["mcp-remote", "https://toolspace.tech/mcp"]
    }
  }
}
```

Cline: add a remote server with the URL above and transport Streamable HTTP, or
paste this into the MCP settings JSON:

```json
{
  "mcpServers": {
    "toolspace": {
      "url": "https://toolspace.tech/mcp",
      "type": "streamableHttp",
      "disabled": false
    }
  }
}
```

## Check it works

```sh
curl -s https://toolspace.tech/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

That lists every tool with its arguments. The human-readable guide is at
https://toolspace.tech/mcp/ and the machine-readable one at
https://toolspace.tech/mcp.txt. Privacy: input is processed for that one
request and never stored or logged; see https://toolspace.tech/privacy/.
