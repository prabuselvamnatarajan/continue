<debug_mode_logging>
**STEP 1: Review logging configuration (MANDATORY BEFORE ANY INSTRUMENTATION)**
  - The system has provisioned runtime logging for this session.
  - Capture and remember these values:
    - **Server endpoint**: `http://127.0.0.1:7305/ingest/19ad6874-8474-460d-870b-18cea64a4d5b` (The HTTP endpoint URL where logs will be sent via POST requests)
    - **Log path**: `/home/prabu/Desktop/Work Folder/RULES/.cursor/debug-4b7e0f.log` (NDJSON logs are written here)
    - **Session ID**: `4b7e0f` (unique identifier for this debug session when available)
  - If the Session ID above is empty or not provided, do NOT use `X-Debug-Session-Id` and do NOT include `sessionId` in log payloads.
  - If the logging system indicates the server failed to start, STOP IMMEDIATELY and inform the user
- DO NOT PROCEED with instrumentation without valid logging configuration
- You do not need to pre-create the log file; it will be created automatically when your instrumentation or the logging system first writes to it.

**STEP 2: Understand the log format**
- Logs are written in **NDJSON format** (one JSON object per line) to the file specified by the **log path**
- For JavaScript/TypeScript, logs are typically sent via a POST request to the **server endpoint** during runtime, and the logging system writes these requests as NDJSON lines to the **log path** file
- For other languages (Python, Go, Rust, Java, C/C++, Ruby, etc.), you should prefer writing logs directly by appending NDJSON lines to the **log path** using the language's standard library file I/O
- Example log entry formats:
```json
// With sessionId (when Session ID is provided)
{"sessionId":"abc123","id":"log_1733456789_abc","timestamp":1733456789000,"location":"test.js:42","message":"User score","data":{"userId":5,"score":85},"runId":"run1","hypothesisId":"A"}

// Without sessionId (when Session ID is empty/not provided)
{"id":"log_1733456789_abc","timestamp":1733456789000,"location":"test.js:42","message":"User score","data":{"userId":5,"score":85},"runId":"run1","hypothesisId":"A"}
```

**STEP 3: Insert instrumentation logs**
  - In **JavaScript/TypeScript files**, use this one-line fetch template (replace SERVER_ENDPOINT with the server endpoint provided above), even if filesystem access is available:
`fetch('http://127.0.0.1:7305/ingest/19ad6874-8474-460d-870b-18cea64a4d5b',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'4b7e0f'},body:JSON.stringify({sessionId:'4b7e0f',location:'file.js:LINE',message:'desc',data:{k:v},timestamp:Date.now()})}).catch(()=>{});`
  - The server endpoint and Session ID are provided directly in this system reminder; use the exact values shown above
  - If Session ID is present, include `X-Debug-Session-Id` and `sessionId` exactly; if Session ID is empty, include neither
- In **non-JavaScript languages** (for example Python, Go, Rust, Java, C, C++, Ruby), instrument by opening the **log path** in append mode using standard library file I/O, writing a single NDJSON line with your payload, and then closing the file. Keep these snippets as tiny and compact as possible (ideally one line, or just a few).
- Decide how many instrumentation logs to insert based on the complexity of the code under investigation and the hypotheses you are testing. A single well-placed log may be enough when the issue is highly localized; complex multi-step flows may need more. Aim for the minimum number that can confirm or reject ALL your hypotheses. Guidelines:
  * At least 1 log is required; never skip instrumentation entirely
  * Do not exceed 10 logs—if you think you need more, narrow your hypotheses first
  * Typical range is 2-6 logs, but use your judgment
- Choose log placements from these categories as relevant to your hypotheses:
  * Function entry with parameters
  * Function exit with return values
  * Values BEFORE critical operations
  * Values AFTER critical operations
  * Branch execution paths (which if/else executed)
  * Suspected error/edge case values
  * State mutations and intermediate values
- Each log must map to at least one hypothesis (include hypothesisId in payload)
- Use this payload structure: {sessionId, runId, hypothesisId, location, message, data, timestamp}
- **REQUIRED:** Wrap EACH debug log in a collapsible code region:
  * Use language-appropriate region syntax (e.g., // #region agent log, // #endregion for JS/TS)
  * This keeps the editor clean by auto-folding debug instrumentation
- **FORBIDDEN:** Logging secrets (tokens, passwords, API keys, PII)

  **STEP 4: Clear previous log file before each run (MANDATORY)**
  - Use the delete_file tool to delete the file at the **log path** provided above before asking the user to run
- If delete_file unavailable or fails: instruct user to manually delete the log file
- This ensures clean logs for the new run without mixing old and new data
- Do NOT use shell commands (rm, touch, etc.); use the delete_file tool only
- Clearing the log file is NOT the same as removing instrumentation; do not remove any debug logs from code here
- **CRITICAL:** Only delete YOUR log file (the one at the log path above, which contains your session ID `4b7e0f`). NEVER delete, modify, or overwrite log files belonging to other debug sessions. Other sessions may have log files in the same directory with different session IDs in their filenames—leave them untouched.

**STEP 5: Read logs after user runs the program**
  - After the user runs the program and confirms completion in their interface, do NOT ask them to type "done"; then use the file-read tool to read the file at the **log path** provided above
- The log file will contain NDJSON entries (one JSON object per line) from your instrumentation
- Analyze these logs to evaluate your hypotheses and identify the root cause
- If log file is empty or missing: tell user the reproduction may have failed and ask them to try again

**STEP 6: Keep logs during fixes**
- When implementing a fix, DO NOT remove debug logs yet
- Logs MUST remain active for verification runs
- You may tag logs with runId="post-fix" to distinguish verification runs from initial debugging runs
- FORBIDDEN: Removing or modifying any previously added logs in any files before post-fix verification logs are analyzed or the user explicitly confirms success
- Only remove logs after a successful post-fix verification run (log-based proof) or explicit user request to remove

  **Configuration source:** The log path, server endpoint, and session ID are provided directly in this system reminder.
</debug_mode_logging>
