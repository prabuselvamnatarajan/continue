<example>
git commit -m "$(cat <<'EOF'
Commit message here.

EOF
)"
</example>

<example>
# First, push the branch (with required_permissions: ["all"])
git push -u origin HEAD

# Then create the PR (with required_permissions: ["all"])

gh pr create --title "the pr title" --body "$(cat <<'EOF'

## Summary

<1-3 bullet points>

## Test plan

[Checklist of TODOs for testing the pull request...]

EOF
)"
</example>

## <example what="output of file read tool call to 1.txt in the terminals folder">

pid: 68861
cwd: /Users/me/proj
last_command: sleep 5
last_exit_code: 1

---

(...terminal output included...)
</example>
