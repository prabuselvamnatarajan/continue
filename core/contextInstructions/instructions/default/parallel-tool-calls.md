---
id: default/parallel-tool-calls
tags: [default]
default: true
description: Call independent tools in parallel in the same block
---

If you intend to call multiple tools and there are no dependencies between the calls, make all of the independent calls in the same block, otherwise you MUST wait for previous calls to finish first to determine the dependent values.
