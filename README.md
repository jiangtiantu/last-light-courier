# Last Light Courier

**Low Orbit Workshop** · An original storm-harbor browser game.

Recover three lantern cores, one trip at a time, and carry them into the lighthouse ring before the three-minute storm clock expires. Tidal channels push your boat; a collision drops any core aboard without destroying it. Finish all three deliveries to see the beacon come back. Pause, restart, or play again.

[Play Last Light Courier](https://courier.sora-harbor.de5.net/)

## Controls and local play

Steer with arrow keys, WASD, or the on-screen direction pad. Tap Launch boat to begin. Sound is optional and synthesized locally; no signup, service, framework, external assets, or dependencies are required.

```sh
python -m http.server 8080 --directory site
node --test
```

Open http://localhost:8080.

## Technical provenance

Written from scratch in HTML5, JavaScript modules and Canvas 2D. The harbor art, weather, effects, icons and audio are drawn or synthesized in the browser from original code. The selected AI-generated concept image guided the visual design; it is not used as a gameplay screenshot or a bundled asset. No third-party game was forked.

- `site/world.mjs`: harbor geometry, docks, lanterns, and current zones
- `site/engine.mjs`: movement, collisions, pickup, deliveries, and timer
- `site/render.mjs`: layered artwork and animation
- `site/app.mjs`: browser controls, audio, pause, HUD, and run flow
- `tests/`: deterministic rules tests

## Next build

Add a rising-tide map variant where the two tidal lanes change strength halfway through the run. Keep the original map playable, telegraph the flood before it reaches the boat, and cover both the changeover and recovery at the new tide. Other candidates: a time-trial ghost, a larger touch-control layout, and bilingual UI.
