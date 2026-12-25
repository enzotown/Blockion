# BLOCKION

**BLOCKION** is a browser-based 3D physics playground built with Three.js, Vite and cannon-es.

## Play locally
```bash
npm install
npm run dev
``

Open the local URL printed by Vite.

## Mobile controls
- Drag on the game view to look around.
- Use the on-screen arrows to move.
- **BUILD** creates a physics block.
- **DUMMY** adds a test dummy.
- **PULSE** pushes nearby physics objects.
- **JUMP** jumps.

## Desktop controls
- WASD or arrow keys to move.
- Drag the mouse on the game view to look around.
- Use the on-screen action buttons.

## Deploy
This is a Vite project. Build with `npm run build`; the output folder is `dist`. You can import this repository into a static host such as Vercel or Cloudflare Pages.

## Current status
This is the first playable prototype: 3D first-person movement, a physics playground, buildable blocks, test dummies and a force-pulse action. Online multiplayer and full WebXR headset/controller support are not implemented yet.
