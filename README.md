# oh-my-claude-skills

A collection of Claude Code skills and Codex integrations for working with Claude.

## Skills

### `codex/cla`
Connect Codex to Claude Code through the user's global `cla()` zsh wrapper.
- One-shot `-p` mode with Opus/high defaults
- Persistent interactive Claude sessions managed through tmux
- Explicit repository-context on/off control
- Send, capture, attach, interrupt, status, list, and stop lifecycle commands

This is a Codex skill. Install it globally with:

```bash
mkdir -p ~/.codex/skills
cp -R codex/cla ~/.codex/skills/
```

### `claude_design_v1`
Generate hand-drawn sketchy wireframes as JSX/HTML React components.
- Project-agnostic — bootstraps a fresh repo with the canonical `wf-primitives.jsx` + `design-canvas.jsx` + main preview HTML
- Multi-variant output (A/B/C/D layouts) for fast design exploration
- Built-in accessibility (ARIA, semantic HTML)
- AI-moment styling baked in (violet `WF.ai` accents + `Sparkle` icon)

See [`claude_design_v1/SKILL.md`](claude_design_v1/SKILL.md) for full reference.

## Installing a skill

```bash
# global (available across all projects)
mkdir -p ~/.claude/skills
git clone https://github.com/khoindq/oh-my-claude-skills.git /tmp/skills
cp -R /tmp/skills/claude_design_v1 ~/.claude/skills/
```

Restart Claude Code. The skill becomes available via `/claude_design_v1` (or whatever the folder name is).

## Contributing

PRs welcome — keep skills self-contained and project-agnostic. Each skill folder must have a `SKILL.md` describing usage, triggers, and examples.
