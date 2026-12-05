# Pull request

## Commit SHA

Full `HEAD` sha:

## `npm run verify` exits 0 (PHPCS, the template `$wpdb` guard, the comment guard, behaviour, and perf).

Paste the command output.

Command: `npm run verify`

Exit code:

## CI run

Link to the GitHub Actions `verify` run for the head sha:

Conclusion:

## The pull request includes evidence from `.verify/`: screenshots in `shots/`, `behaviour.json`, and `perf.json`.

## `.verify/` summary (behaviour.json ok, perf.json fails, screenshot list)

- behaviour.json ok:
- perf.json fails:
- screenshot list:

## npm audit and composer audit

When a new package is added, paste `npm audit --audit-level=low` and `composer audit`. Both must report 0 vulnerabilities. When no package is added, write "no new package".

`npm audit --audit-level=low` exit code:

`composer audit` exit code:

## Screenshots at 390/768/1440

When UI is touched, attach screenshots at widths 390, 768, and 1440. When UI is not touched, write "UI not touched".

## LocalWP

Result on LocalWP:

## Say what was not exercised on a running site.

### What was not tested

## Locked files

Confirm that no locked file was touched (`tools/`, `feature-map.json`, `perf-budget.json`, `.github/`, `phpcs.xml.dist`, plus CODEOWNERS paths `package.json` and `AGENTS.md`), or paste SK approval with a link.
