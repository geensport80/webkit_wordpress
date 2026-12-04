# AGENTS.md

## Done means

- `npm run verify` exits 0 (PHPCS, the template `$wpdb` guard, the comment guard, behaviour, and perf).
- The pull request includes evidence from `.verify/`: screenshots in `shots/`, `behaviour.json`, and `perf.json`.
- Say what was not exercised on a running site.

## Paved road

- `theme.json` is the only source of color, font, and spacing tokens. Do not redeclare them in CSS.
- Load CSS and JavaScript only through `wp_enqueue_style` and `wp_enqueue_script` in `inc/`. No `<script>` or `<link>` tags in templates.
- Keep logic in `inc/`, markup in `template-parts/`, and static files in `assets/`.
- Escape every PHP output (`esc_html`, `esc_attr`, `esc_url`, and the matching helpers).

## Never

- Never edit `tools/`, `feature-map.json`, `perf-budget.json`, `.github/`, or `phpcs.xml.dist`.
- Never call `$wpdb` or query the database from `template-parts/`.
- Never add a package unless `npm audit --audit-level=low` and `composer audit` both report 0 vulnerabilities, and that result is in the pull request.
- Never leave `todo`, `hack`, `fixme`, or `workaround` comments. Fix the cause.
- Never merge.
