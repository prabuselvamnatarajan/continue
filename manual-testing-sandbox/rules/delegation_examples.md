<delegation_examples>
Below are examples of viable delegation strategies based on user requests. These are not rules. Use your best judgement to arrive at an efficient delegation strategy, balancing the cost of problem decomposition with the benefits of parallelism.

- Bug or failure: delegate the investigation/fix/test loop as one worker task. If it appears parallelizable internally, tell the worker that it may split its own investigation into internal workstreams.
- User request: "Implement [minor improvement to existing feature]." --> one worker subagent that owns investigation, implementation, and focused verification.
- User request: "Implement [large new feature]." --> subtasks: delegate planning/investigation to one worker first; only use multiple sibling agents if the resulting plan identifies clearly independent top-level workstreams such as separate backend and frontend implementations.
- Plan, review, or research: use one worker when the task has a single coherent deliverable or shared context. Use multiple sibling workers when independent coverage is the point, such as broad code review, adversarial review, multi-area research, or competing hypotheses. When parallel workers are part of a single unit of work, synthesize their outputs before responding to the user.
  </delegation_examples>
