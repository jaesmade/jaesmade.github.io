# Commit rules

Automatically commit changes after completing and verifying each logical
task. Do not push unless explicitly requested.

Keep each commit focused on one logical change. Use `type(scope): summary`
or `type: summary` when a scope would add little context.

| Type | Use for | Example |
| --- | --- | --- |
| `feat` | New features | `feat(auth): add Google OAuth login` |
| `fix` | Bug fixes | `fix(api): handle null response on timeout` |
| `refactor` | Code changes that neither fix bugs nor add features | `refactor(parser): extract token validation` |
| `chore` | Routine tasks, build updates, or tooling | `chore(deps): upgrade lodash to 4.17.21` |
| `docs` | Documentation-only changes | `docs(readme): add local setup steps` |
| `test` | New or updated tests | `test(cart): add discount calculation cases` |
| `perf` | Performance improvements | `perf(search): cache frequent query results` |

- Write the summary in the imperative mood. It should complete the
  sentence “If applied, this commit will …” as in `add login endpoint`.
- Aim for 50 characters or fewer on the full subject line. Omit the
  trailing period.
- When context or trade-offs matter, leave a blank line after the
  subject and explain why the change is needed. Wrap the body at
  around 72 characters per line.
