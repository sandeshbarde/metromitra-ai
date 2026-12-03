# MetroMitra AI — Accessibility & Responsive Report

**Test Date:** 2026-12-02

| Check | Scope | Result | Status |
| --- | --- | --- | --- |
| **Responsive Viewports (Playwright Chromium)** | `1920x1080`, `1366x768`, `1024x768`, `768x1024`, `430x932`, `390x844`, `360x800` | `0` horizontal overflow across all 7 viewports; mobile drawer verified `< 1024px` | **PASS** |
| **Keyboard & Screen-Reader Controls** | Skip-to-content link, `role="button"` + `tabIndex={0}` + Enter/Space on 53 SVG map markers, `aria-label` on inputs/buttons | Verified in `PinkLineMap.tsx`, `Layout.tsx`, and `app.test.tsx` | **PASS** |
| **Touch Targets** | `min-h-[44px]` on primary buttons/inputs and `16px` radius SVG hit targets | Verified in UI and Playwright mobile flow (`TEST K`) | **PASS** |
| **Reduced Motion** | `@media (prefers-reduced-motion: reduce)` in `frontend/src/index.css` | Disables non-essential animations | **PASS** |

