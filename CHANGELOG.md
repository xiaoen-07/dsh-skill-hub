# Changelog

## 0.4.3

- A bundle installed from a local directory (`source: link:…`) is marked in its row, and its removal confirmation now warns that removing it empties that source directory — which pnpm does do.
- Package prepared for publishing: publishable name `dsh-skill-hub`, MIT licence, README, CHANGELOG, English and Chinese detail pages with one feature image.

## 0.4.2

- Bundle presence is judged by `availability`, not `installed`: bundles shipped with the installation no longer show a false "not installed" badge.
- Official on-demand packages that are not installed stay behind a "show not installed" switch, and searches only cover the visible set.
- `unsupported-platform` bundles (for example the macOS-only Computer Use) are labelled and get no enable button.

## 0.4.1

- Keyword search across skills and plugins, with a literal tier first and a tokenized/bilingual-expansion tier second.

## 0.4.0

- Enable/disable for bundle rows via `pluginManager/setBundleEnabled`; host-managed and not-installed bundles show why they cannot switch.

## 0.3.0

- Remove a bundle from the panel with a two-step confirmation, through `pluginManager/removeBundle`.

## 0.2.0

- Re-detect button: rereads skills, plugins and the session selection, and reports the difference with a timestamp.
- Search entry point and the per-section match counts.

## 0.1.0

- First version: a sidebar entry between Context insights and More, listing the session's skills and the profile's plugins.
- Per-conversation skill checkboxes that inline the skill body into that conversation's system prompt through an agent-scoped section.
- Local recommendation scoring with apply-in-one-click, and a preview of the exact injected block.
