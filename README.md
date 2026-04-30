# oh-my-claude-skills

A collection of [Claude Code](https://docs.claude.com/claude-code) skills.

## Skills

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
