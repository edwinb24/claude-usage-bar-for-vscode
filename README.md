# Usage Bar for VS Code

A Claude Code plugin that keeps your plan usage in view. It draws one short line above the prompt:

```
5h ◑ 42% 2h 10m   W ◔
```

- **5h**: your 5-hour usage limit, as a circle, a percentage and the time until it resets
- **W**: your weekly usage limit, as a circle only

The circle fills as the usage grows: `○ ◔ ◑ ◕ ●`.

It was made for and tested in the Claude Code panel in VS Code. It should also show in the terminal and in the Code tab of the Claude desktop app, but it was not tested there.

## Requirements

- Claude Code with mod support (v2.1.287 or later)
- A Claude plan that reports 5-hour and weekly limits

## Install

Run these commands in a terminal:

```
claude plugin marketplace add edwinb24/claude-usage-bar-for-vscode
claude plugin install usage-bar-for-vscode@edwinb24
```

Then open a new Claude chat. In VS Code, if the line does not show, run **Developer: Reload Window** from `Ctrl+Shift+P`.

The line stays empty until Claude finishes its first reply in a session, because the usage values arrive with each reply.

## Update

```
claude plugin update usage-bar-for-vscode@edwinb24
```

## Remove

```
claude plugin uninstall usage-bar-for-vscode@edwinb24
```

## What it reads and sends

The plugin reads only the usage values that Claude Code already has (`$.session.usage()` and the `session.measure` event). It keeps them in memory for the session. It sends no data, makes no network requests, runs no commands and makes no model calls.

## Limits

- In VS Code, the text uses the normal text size, and the row keeps the panel's border. A plugin cannot change these.

## Develop

```
claude plugin validate --strict .
claude plugin test .
```

## License

MIT. See [LICENSE.md](LICENSE.md).
