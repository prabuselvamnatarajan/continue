<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/automate/SKILL.md">
Use this skill to create Continue Automations.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/babysit/SKILL.md">
Keep a PR merge-ready by triaging comments, resolving clear conflicts, and fixing CI in a loop.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/canvas/SKILL.md">
A Continue Canvas is a live React app that the user can open beside the chat. You MUST use a canvas when the agent produces a standalone analytical artifact — quantitative analyses, billing investigations, security audits, architecture reviews, data-heavy content, timelines, charts, tables, interactive explorations, repeatable tools, or any response that benefits from visual layout. Especially prefer a canvas when presenting results from MCP tools (Datadog, Databricks, Linear, Sentry, Slack, etc.) where the data is the deliverable — render it in a rich canvas rather than dumping it into a markdown table or code block. If you catch yourself about to write a markdown table, stop and use a canvas instead. You MUST also read this skill whenever you create, edit, or debug any .canvas.tsx file.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/create-hook/SKILL.md">
Create Continue hooks. Use when you want to create a hook, write hooks.json, add hook scripts, or automate behavior around agent events.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/create-rule/SKILL.md">
Create Continue rules for persistent AI guidance. Use when you want to create a rule, add coding standards, set up project conventions, configure file-specific patterns, create RULE.md files, or asks about .Continue/rules/ or AGENTS.md.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/create-skill/SKILL.md">
Guides users through creating effective Agent Skills for Continue. Use when you want to create, write, or author a SKILL.md file.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/loop/SKILL.md">
Run a prompt or skill in this session on a recurring or variable interval (e.g. /loop 5m /foo).
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/review-bugbot/SKILL.md">
Review code changes with Bugbot subagent.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/sdk/SKILL.md">
Guide users building apps, scripts, CI pipelines, or automations on top of the Continue SDK - TypeScript (`@Continue/sdk`) or Python (`Continue-sdk` / `Continue_sdk`). Use when the user mentions integrating, installing, or writing code against the Continue SDK; says Agent.create, Agent.prompt, Agent.resume, agent.send, run.stream, run.messages, ContinueAgentError, `@Continue/sdk`, Continue-sdk, or `Continue_sdk`; asks to run Continue agents programmatically from a script, CI/CD pipeline, GitHub Action, backend service, or other code outside the Continue IDE; wants to pick between local and cloud runtime, configure MCP servers for an SDK agent, or handle streaming, cancellation, or errors; or is wiring Continue into an automation, bot, or REST `/v1/agents` migration. Use eagerly rather than answering from memory; the SDK surface evolves and this skill is the source of truth for the external packages.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/split-to-prs/SKILL.md">
Split current work into small reviewable PRs. Use when the user asks to split a chat, set of changes, branch, or PR.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/statusline/SKILL.md">
Configure a custom status line in the CLI. Use when the user mentions status line, statusline, statusLine, CLI status bar, prompt footer customization, or wants to add session context above the prompt.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/update-Continue-settings/SKILL.md">
Modify Continue/VSCode user settings in settings.json. Use when you want to change editor settings, preferences, configuration, themes, font size, tab size, format on save, auto save, keybindings, or any settings.json values.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/create-rule/SKILL.md">
Create Continue rules for persistent AI guidance. Use when you want to create Continue rules, coding standards, project conventions, file naming patterns, Rule.md files, or asks about .Continue/rules/ or AGENTS.md.
</agent_skill>

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/create-skill/SKILL.md">
Guides users through creating effective Agent Skills for Continue. Use when you want to create, create, or edit a new Agent Skill, or asks about Agent Skill structure, best practices, or SKILL.md format.
</agent_skill>

<agent_skills>
When users ask you to perform tasks, check if any of the available skills below can help complete the task more effectively. Skills provide specialized capabilities and domain knowledge. To use a skill, read the skill file using the instructions to read and follow it IMMEDIATELY as your first action. NEVER just announce or mention a skill without actually reading and following it. Only use skills listed below.

<available_skills description="Skills the agent can use. Use the Read tool with the provided absolute path to fetch full contents.">

<agent_skill fullPath="{{HOME_DIR}}/.continue/skills-Continue/create-skill/SKILL.md">
Create Continue Agent Skills. Use when authoring SKILL.md or skill structure.
</agent_skill>
