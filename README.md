# Webkit WordPress

Classic WordPress theme (`webkit-wordpress`) with a paved-road layout and a verification gate. The repository root is the theme. Design tokens live only in `theme.json`. CSS and JavaScript are loaded only through `inc/enqueue.php`. Templates must not query the database.

Phase 0 and Phase 1 lock the checkers before feature work: code owners, PHPCS (WordPress Coding Standards), a cross-platform `$wpdb` guard, a comment-marker guard, and Playwright behaviour plus performance checks against a real WordPress install.

## Layout

- `inc/` — theme logic (setup, enqueue)
- `template-parts/` — markup only (no `$wpdb`)
- `assets/` — static files
- `tools/` — verification scripts (locked)
- `feature-map.json`, `perf-budget.json` — what “passing” means (locked)

## Verify locally

Requires PHP 8.1+, Composer, Node.js 20+, MySQL 8, and WP-CLI. Playwright opens the origin in `feature-map.json` (`baseUrl` is `http://localhost:8888`). That is the continuous-integration site. Set `VERIFY_BASE_URL` to open a different site; when the variable is unset or blank, the map value is used. Either value must be an absolute `http` or `https` URL (`http://webkit.local` is accepted, `localhost:8888` is rejected). The theme must be active at that origin.

```bash
composer install
composer audit
npm install
npm audit --audit-level=low
npx playwright install chromium
npm run verify
```

LocalWP at `http://webkit.local`:

```bash
export VERIFY_BASE_URL=http://webkit.local
npm run verify
```

`npm run verify` runs, in order:

1. `lint:php` — PHPCS with `phpcs.xml.dist` (WPCS, text domain `webkit-wordpress`, WordPress 6.4+, PHP 8.1+)
2. `lint:db` — `tools/lint-db.mjs` fails if any PHP file under `template-parts/` contains `$wpdb`
3. `lint:comments` — `tools/lint-comments.mjs` fails on `todo`, `hack`, `fixme`, or `workaround` comments in PHP, JS, and CSS
4. `verify:behaviour` — Playwright walks `feature-map.json` and writes `.verify/behaviour.json` plus `.verify/shots/`
5. `verify:perf` — writes `.verify/perf.json` and `.verify/trace.json`

`behaviour.json` and `perf.json` both record `baseUrl`, `commit` (`git rev-parse HEAD`), and `dirty` (`git status --porcelain` was non-empty). A pass is still `behaviour.json` `"ok": true` and an empty `perf.json` `fails` list.

Viewports covered by the feature map: **390×844**, **768×1024**, and **1440×900**.

Performance budget in `perf-budget.json`: heap 30 MB, long tasks 2, LCP 2500 ms, CLS 0.1.

`.verify/` is gitignored. Continuous integration uploads it as the `verify-evidence` artifact (kept 14 days, including on failure). `actions/upload-artifact` skips dot-directories unless `include-hidden-files` is true, so the workflow sets that and fails the job if the directory is missing.

## Windows (cmd.exe, PowerShell, LocalWP)

`npm run verify` is the same command in cmd.exe and in PowerShell. npm runs scripts with cmd.exe on Windows, including when you start it from PowerShell. `lint:php` is `php vendor/bin/phpcs`, so the program token is `php`. A script that starts with `vendor/bin/phpcs` makes cmd.exe take `vendor` as the program (`'vendor' is not recognized`).

`.gitattributes` checks text files out as LF, including when Git `core.autocrlf` is `true`. PHPCS (`Generic.Files.LineEndings.InvalidEOLChar`) rejects CR. On a clone that already has CRLF working copies, rewrite the tree after pulling (this discards uncommitted changes):

```bat
git restore --source=HEAD --worktree -- .
```

`php`, `node`, and `npm` must be on `PATH`. Local's site shell provides its PHP 8.2. If that shell does not include Node.js 20, copy the PHP directory (`where php` in the site shell) onto `PATH` in the prompt you use for npm.

From the theme directory in cmd.exe:

```bat
composer install
composer audit
npm install
npm audit --audit-level=low
npx playwright install chromium
set VERIFY_BASE_URL=http://webkit.local
npm run verify
```

PowerShell, after the same install commands:

```powershell
$env:VERIFY_BASE_URL = "http://webkit.local"
npm run verify
```

Leave `feature-map.json` at `http://localhost:8888`. `VERIFY_BASE_URL` must include the scheme (`http://` or `https://`). A trailing slash is ignored.

## Required status check

The pull-request workflow is `.github/workflows/verify.yml`.

| Field | Value |
| --- | --- |
| Workflow `name` | `verify` |
| Job id | `verify` |
| Job `name` | `verify` |
| **Branch protection status check** | **`verify`** |

Select **`verify`** under “Require status checks to pass before merging”. GitHub’s sidebar sometimes renders that check as `verify / verify` (workflow name, slash, job name). That is the same check. The workflow used to be easy to miss when its display name (`Verify WordPress Theme`) did not match the job id the docs told you to require.

This repository does not change GitHub settings from automation. To enforce the gate on `main`, the owner adds one branch protection rule:

1. Settings → Branches → Add branch protection rule.
2. Branch name pattern: `main`.
3. Require a pull request before merging, and require review from Code Owners.
4. Require status checks to pass before merging, and select **`verify`**.
5. Save.

`CODEOWNERS` assigns `* @geensport80` and repeats the lock on `tools/`, `feature-map.json`, `perf-budget.json`, `phpcs.xml.dist`, `package.json`, `AGENTS.md`, and `.github/`.

## What continuous integration runs

On every pull request to `main` or `chore/phase-0-1-setup`, the `verify` job:

- starts MySQL 8.0 (`wordpress_test`, user `root`, password `root` — ephemeral job credentials only)
- installs PHP 8.2 with `shivammathur/setup-php@v2` (extensions `mysqli, gd, mbstring, xml, zip, curl`; tools `composer`, `wp-cli`) and Node.js 20
- runs `composer install`, `composer audit`, `npm ci`, and `npm audit --audit-level=low` (both audits must report zero vulnerabilities)
- runs the static gates
- installs WordPress with WP-CLI into `/tmp/wp-site`, symlinks this repo to `wp-content/themes/webkit-wordpress`, and activates it
- serves the site with `php -S 0.0.0.0:8888` (WordPress is installed at `http://localhost:8888`, pinned to 7.1.5) and runs the behaviour and performance checks
- uploads `.verify/` even when the job fails

`WP_CLI_ALLOW_ROOT=1` is set because GitHub-hosted runners execute as root. `DISABLE_WP_CRON` is set because PHP’s built-in server is single-threaded and a loopback cron request deadlocks it. The admin user created for that install is `admin` / `admin` and exists only inside the job.

## Deviations from the source guides

The starter files follow the WordPress action plan, with these corrections:

- Theme slug and text domain are `webkit-wordpress` (PHP prefix `webkit_wordpress`), not `your-theme-slug`. The theme lives at the repository root.
- `feature-map.json` includes `home-tablet-render` at 768×1024. The starter map only had 390 and 1440, while the guide still required a 768px capture.
- `mobile-menu-toggle` and `contact-form-validation` assert `expectHidden` before the click and `expectVisible` after it. A step that only checks the state after the click stays green when the control is already showing and the script does nothing.
- The `$wpdb` check is `tools/lint-db.mjs` (Node, `path.join`, directory walk). The guide’s `node -e` one-liner is the same rule, but it was line-wrapped in the PDF and concatenates paths, which breaks on Windows.
- ESLint and TypeScript are not part of this PHP theme. `tools/lint-comments.mjs` enforces the same forbidden comment markers (`todo`, `hack`, `fixme`, `workaround`) and `npm run verify` runs it.
- `behaviour.json` keeps `"ok": true` as the pass field, and also records `baseUrl`, `commit`, and `dirty`. `perf.json` records those three fields beside `report`, `budget`, and `fails`. Per-feature `ok` values are unchanged.
- The mobile drawer includes a home link. With no menu saved in the database, `wp_nav_menu( ..., 'fallback_cb' => false )` prints nothing, and Playwright treats an empty box as not visible.
- Workflow and job are both named `verify` so the required check name is unambiguous.
- PHPCS is limited to `.php` files. `assets/main.js` is not a PHP sniff target. `WordPress.NamingConventions.PrefixAllGlobals` is set to `webkit_wordpress`.
- `style.css` records `Tested up to: 7.1`. The guide's starter said 6.6. `wp core download` on 4 Dec 2026 installed WordPress 7.1.5 (core still allows PHP 7.4; this theme requires 8.1). Continuous integration pins `--version=7.1.5` so the job matches the run that produced the evidence. `Requires at least` stays 6.4, matching `minimum_wp_version`. `theme.json` version 3 is applied in full from WordPress 6.6 onward.
- The PHP built-in server listens on `0.0.0.0:8888` so `http://localhost:8888` (the feature-map `baseUrl`) connects whether the runner resolves localhost to IPv4 or IPv6. `DISABLE_WP_CRON` is set because that server handles one request at a time and a loopback cron request deadlocks it.
- `lint:php` is `php vendor/bin/phpcs --standard=phpcs.xml.dist`. cmd.exe treats a script whose first token is `vendor/bin/phpcs` as the program `vendor`.
- `.gitattributes` sets LF line endings for text files so `core.autocrlf=true` does not check out CR, which PHPCS rejects.
- A non-blank `VERIFY_BASE_URL` replaces `feature-map.json` `baseUrl` for Playwright. The map stays `http://localhost:8888`, which is what continuous integration uses. The chosen value must be an absolute http(s) URL. `localhost:8888` is rejected.
