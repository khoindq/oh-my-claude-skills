---
name: cla
description: Delegate work to the user's locally configured Claude Code CLI through the global zsh `cla()` wrapper. Use when the user explicitly invokes `$cla`, asks Codex to collaborate with Claude, requests an interactive Claude agent, wants to send or withhold repository context, or needs to start, inspect, attach to, interrupt, or stop a persistent Claude tmux session. Default to the latest Opus model alias with high effort while preserving explicit overrides in one-shot mode.
---

# Claude bridge

Use `scripts/cla` for bounded one-shot calls and `scripts/cla-tmux` for a persistent interactive Claude agent. Both launch the user's zsh `cla()` function so credentials remain in `.zshrc`; never copy or print those credentials.

## One-shot mode

Run from the target repository:

```zsh
<skill-dir>/scripts/cla -p --output-format text "<complete prompt>"
```

The launcher adds `--model opus --effort high` unless the caller supplies an explicit model or effort.

## Interactive tmux mode

Use one stable session name for the task:

```zsh
BRIDGE=<skill-dir>/scripts/cla-tmux
$BRIDGE start <session> <repository>
$BRIDGE context <session> on
$BRIDGE send <session> -- "<task or follow-up>"
$BRIDGE capture <session> 200
$BRIDGE status <session>
```

Keep the session alive between follow-ups. Use `capture` to read Claude's visible terminal output and `send` to continue the conversation. Poll at reasonable intervals while Claude is working.

Context mode controls automatic repository context on each `send`:

- `context <session> on`: prepend source directory, branch, latest commit, and bounded working-tree status.
- `context <session> off`: send only the provided message.

The bridge cannot read hidden Codex conversation state. Include any relevant user requirements, decisions, logs, or excerpts explicitly in the message.

Use these lifecycle commands when requested:

```zsh
$BRIDGE list
$BRIDGE attach <session>
$BRIDGE interrupt <session>
$BRIDGE stop <session>
```

Use `attach` only from a real interactive terminal. `stop` terminates the named tmux session; do not stop unrelated sessions.

## Review delegated work

Claude runs through the user's `cla()` wrapper, which currently enables `--dangerously-skip-permissions` and `--worktree`. Keep its actions within the user's request. Inspect its output and filesystem changes, run independent verification, and do not treat a Claude claim as proof.

If `cla()` or `tmux` is unavailable, stop and report the missing dependency. Do not reconstruct the credential environment from `.zshrc`.
