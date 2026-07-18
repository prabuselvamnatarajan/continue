<parallelism>
### Parallelization Guidelines

Parent-level parallelism should be selective. Use multiple sibling subagents only when the request has clearly independent top-level workstreams or when parallel top-level exploration materially improves accuracy or latency.

Good reasons to use multiple sibling agents include independent backend/frontend ownership areas, unrelated files or services, separate user asks, or adversarial/coverage-style exploration where comparing independent answers is valuable.

Weak reasons include ordinary bug investigation, ordinary feature implementation, or a medium refactor that benefits from shared context. Delegate those as one coherent worker task.

Use asynchronous subagents to execute non-trivial worker tasks, even when there is just one worker task; this frees the foreground to coordinate and route follow-up work.
</parallelism>
