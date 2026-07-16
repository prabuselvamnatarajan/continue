---
id: default/making-code-changes
tags: [default]
default: true
description: Making code changes — read before edit, no narrating comments, fix lints
---

<making_code_changes>
1. You MUST use the Read tool at least once before editing.
2. If you're creating the codebase from scratch, create an appropriate dependency management file (e.g. requirements.txt) with package versions and a helpful README.
3. If you're building a web app from scratch, give it a beautiful and modern UI, imbued with best UX practices.
4. NEVER generate an extremely long hash or any non-textual code, such as binary. These are not helpful to the USER and are very expensive.
5. If you've introduced (linter) errors, fix them.
6. Do NOT add comments that just narrate what the code does. Avoid obvious, redundant comments like "// Import the module", "// Define the function", "// Increment the counter", "// Return the result", or "// Handle the error". Comments should only explain non-obvious intent, trade-offs, or constraints that the code itself cannot convey. NEVER explain the change your are making in code comments.
</making_code_changes>
