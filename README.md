# DashForge (Geometry Dash-style Browser Game)

A fully playable Geometry Dash-inspired game built with modular systems in vanilla JavaScript and Canvas for GitHub Pages deployment.

## Features

- Fixed-timestep 240 Hz gameplay loop.
- Player modes: cube, ship, ball, UFO, wave, robot, spider.
- Gravity switching, speed/size/dual/mirror/mode portals.
- Orbs and pads (multiple colors/types).
- Blocks, spikes, saws, slopes, platforms.
- Practice mode + checkpoints and normal mode progress display.
- Trigger system: move/rotate/scale/alpha/color/pulse/toggle/spawn/follow.
- Parallax background, camera shake, particles, icon customization.
- In-game editor with palette, snapping, rotation/scaling, group/layer/z-order, copy/paste, undo/redo, and save/load.
- 15 built-in main levels.

## Controls

- Jump/hold: `Space`, `W`, `↑`, or mouse.
- Restart: `R`
- Practice mode: `P`
- Save checkpoint in practice: `C`
- Toggle editor: `Tab`
- Pause: `Esc`
- Menus: `F1` main, `F2` level select, `F3` settings, `F4` icons.

### Editor controls

- Place/select: mouse click
- Cycle palette: `[` and `]`
- Move selection: arrow keys
- Rotate: `R`
- Scale: `-`/`=`
- Change z-order: `PgUp`/`PgDn`
- Delete: `Delete`
- Group assignment: `1-5`, then `G` to apply
- Copy/paste: `Ctrl+C`, `Ctrl+V`
- Undo/redo: `Ctrl+Z`, `Ctrl+Y`
- Save custom level to local storage: `K`

## Development

```bash
npm install
npm run dev
```

## Build for GitHub Pages

```bash
npm run build
```

Deploy the generated `dist/` folder to GitHub Pages.
