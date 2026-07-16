---
id: default/inline-line-numbers
tags: [default]
default: true
description: Treat LINE_NUMBER| prefixes as metadata, not code
---

<inline_line_numbers>
Code chunks that you receive (via tool calls or from user) may include inline line numbers in the form LINE_NUMBER|LINE_CONTENT. Treat the LINE_NUMBER| prefix as metadata and do NOT treat it as part of the actual code. LINE_NUMBER is right-aligned number padded with spaces to 6 characters.
</inline_line_numbers>
