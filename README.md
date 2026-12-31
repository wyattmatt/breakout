# Breakout

A portrait brick-breaking game with falling power-ups, written in Processing and ported to p5.js for the web.

**Play it:** https://wyattmatt.github.io/breakout/

## Controls

| Device | Move the paddle | Launch / restart |
|---|---|---|
| Desktop | Move the mouse | Click |
| Android / iOS | Drag anywhere on the screen | Lift your finger |

## Skills

Broken bricks sometimes drop a capsule. Catch it with the paddle.

| Capsule | Effect |
|---|---|
| W | Wider paddle for about 10 seconds |
| M | Adds two more balls |
| F | Fireball that smashes through bricks for about 6 seconds |
| + | Extra life |

## Files

- `Breakout/Breakout.pde`: the desktop version. Open it in Processing and press Run.
- `index.html` and `sketch.js`: the web version (p5.js), served by GitHub Pages.

The two versions are separate code, so a gameplay change must be made in both.

## License

MIT, see `LICENSE`.
