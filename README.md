# THE LAST SUMMER

A mobile-first, first-person narrative horror game set around Lake Everpine.

## Project structure

- `index.html` — lightweight page shell and module entry point.
- `src/style.css` — game, HUD, dialogue, and touch-control styling.
- `src/game.js` — Three.js scene, player controls, interactions, and Chapter I gameplay.
- `.github/workflows/static.yml` — GitHub Pages deployment workflow.

## Run / publish

The project is served as static ES modules. GitHub Pages publishes the repository root through the existing `static.yml` workflow. Three.js and its addon loader are imported through the import map in `index.html`.

## Troubleshooting

If the game cannot initialize, check the browser console and network requests for the Three.js CDN. Character GLB loading is separate from renderer initialization; a missing character asset should not prevent the scene from starting.
