// Web port of Breakout/Breakout.pde. The game always runs on a 450 x 750
// playfield, which is scaled to fit whatever screen it is on.
const W = 450, H = 750;
const COLS = 8, ROWS = 7;
const STEP = 1000 / 60;   // same speed on 60, 90 and 120 Hz screens
const COLORS = ['#EB5050', '#F0913C', '#F0D246', '#5AC86E', '#46AAE6', '#A06EE6', '#EB6EB4'];

let balls = [], drops = [], bricks = [];
let paddleX = W / 2, paddleW = 90;
const paddleY = H - 60;
let pointerX = W / 2;
let score, lives, level, wideTimer, fireTimer, waiting, gameOver;
let elapsed = 0;

function setup() {
  const canvas = createCanvas(W, H);
  canvas.parent('stage');
  noStroke();
  textAlign(CENTER, CENTER);
  textFont('sans-serif');
  frameRate(240);         // draw on every screen refresh
  setupInput(canvas.elt);
  new ResizeObserver(fitCanvas).observe(document.getElementById('stage'));
  fitCanvas();
  newGame();
}

function fitCanvas() {
  const stage = document.getElementById('stage');
  const style = getComputedStyle(stage);
  const availW = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const availH = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const scale = Math.min(availW / W, availH / H);
  if (scale <= 0) return;
  pixelDensity(Math.min(window.devicePixelRatio * scale, 3));   // keeps it sharp
  const c = document.querySelector('canvas');
  c.style.width = W * scale + 'px';
  c.style.height = H * scale + 'px';
}

// Mouse, touch and pen. The whole screen is the control area, so on a
// phone your finger can stay below the paddle.
function setupInput(canvasElement) {
  let activePointer = null;
  const track = e => {
    const box = canvasElement.getBoundingClientRect();
    pointerX = (e.clientX - box.left) * W / box.width;
  };
  window.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    activePointer = e.pointerId;
    track(e);
  });
  window.addEventListener('pointermove', e => { if (e.isPrimary) track(e); });
  window.addEventListener('pointerup', e => {
    if (e.pointerId !== activePointer) return;
    activePointer = null;
    track(e);
    action();
  });
  window.addEventListener('pointercancel', () => { activePointer = null; });
  window.addEventListener('contextmenu', e => e.preventDefault());
}

function newGame() {
  score = 0;
  lives = 3;
  level = 1;
  gameOver = false;
  buildLevel();
}

function buildLevel() {
  bricks = [];
  const w = W / COLS;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const hits = r < level - 1 ? 2 : 1;
      bricks.push(new Brick(c * w + 2, 60 + r * 26, w - 4, 22, COLORS[r], hits));
    }
  }
  serve();
}

function serve() {
  drops = [];
  wideTimer = fireTimer = 0;
  paddleW = 90;
  balls = [new Ball(paddleX, paddleY - 8, 0, 0)];
  waiting = true;
}

function draw() {
  background(18, 20, 32);

  paddleW = wideTimer > 0 ? 145 : 90;
  paddleX = constrain(pointerX, paddleW / 2, W - paddleW / 2);

  elapsed = Math.min(elapsed + deltaTime, 100);   // no jump after switching tabs
  while (elapsed >= STEP) {
    if (!waiting && !gameOver) updateGame();
    elapsed -= STEP;
  }
  if (waiting) balls[0].x = paddleX;

  for (const b of bricks) b.show();
  for (const d of drops) d.show();
  for (const b of balls) b.show();

  fill(fireTimer > 0 ? color(255, 140, 40) : color(220));
  rect(paddleX - paddleW / 2, paddleY, paddleW, 14, 7);

  drawText();
}

function updateGame() {
  if (wideTimer > 0) wideTimer--;
  if (fireTimer > 0) fireTimer--;

  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    for (let step = 0; step < 4; step++) {
      b.move();
      hitBricks(b);
    }
    if (b.y > H) balls.splice(i, 1);
  }

  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.y += 3;
    const caught = d.y > paddleY - 8 && d.y < paddleY + 22 &&
                   abs(d.x - paddleX) < paddleW / 2 + 12;
    if (caught) useSkill(d.type);
    if (caught || d.y > H + 20) drops.splice(i, 1);
  }

  if (bricks.length === 0) {
    level++;
    buildLevel();
  } else if (balls.length === 0) {
    lives--;
    if (lives === 0) gameOver = true;
    else serve();
  }
}

function hitBricks(ball) {
  for (let i = bricks.length - 1; i >= 0; i--) {
    const b = bricks[i];
    const nearX = constrain(ball.x, b.x, b.x + b.w);
    const nearY = constrain(ball.y, b.y, b.y + b.h);
    if (dist(ball.x, ball.y, nearX, nearY) >= 7) continue;

    if (fireTimer > 0) {
      b.hits = 0;
    } else {
      b.hits--;
      if (ball.x < b.x || ball.x > b.x + b.w) ball.vx *= -1;
      else ball.vy *= -1;
    }

    if (b.hits <= 0) {
      score += 10;
      bricks.splice(i, 1);
      if (random(1) < 0.2) {
        drops.push(new Drop(b.x + b.w / 2, b.y, floor(random(4))));
      }
    }
    return;
  }
}

function useSkill(type) {
  if (type === 0) wideTimer = 600;
  if (type === 1 && balls.length > 0 && balls.length < 9) {
    const b = balls[0];
    balls.push(new Ball(b.x, b.y, b.vx + 0.6, -abs(b.vy)));
    balls.push(new Ball(b.x, b.y, b.vx - 0.6, -abs(b.vy)));
  }
  if (type === 2) fireTimer = 360;
  if (type === 3) lives++;
}

function drawText() {
  fill(255);
  textSize(18);
  text('Score ' + score, 60, 28);
  text('Level ' + level, W / 2, 28);
  text('Lives ' + lives, W - 50, 28);

  textSize(24);
  if (gameOver) text('GAME OVER\nTap or click to restart', W / 2, H / 2);
  else if (waiting) text('Tap or click to launch', W / 2, H / 2);
}

function action() {
  if (gameOver) {
    newGame();
  } else if (waiting) {
    const b = balls[0];
    b.x = constrain(pointerX, paddleW / 2, W - paddleW / 2);
    b.vx = random(-3, 3);
    b.vy = -(5 + level * 0.5);
    waiting = false;
  }
}

class Ball {
  constructor(x, y, vx, vy) {
    Object.assign(this, { x, y, vx, vy });
  }

  move() {
    this.x += this.vx / 4;
    this.y += this.vy / 4;
    if (this.x < 7) this.vx = abs(this.vx);
    if (this.x > W - 7) this.vx = -abs(this.vx);
    if (this.y < 7) this.vy = abs(this.vy);

    if (this.vy > 0 && this.y > paddleY - 7 && this.y < paddleY + 7 &&
        abs(this.x - paddleX) < paddleW / 2 + 7) {
      this.vx = (this.x - paddleX) / (paddleW / 2) * 5;
      this.vy = -abs(this.vy);
    }
  }

  show() {
    fill(fireTimer > 0 ? color(255, 140, 40) : color(255));
    circle(this.x, this.y, 14);
  }
}

class Brick {
  constructor(x, y, w, h, col, hits) {
    Object.assign(this, { x, y, w, h, col, hits });
  }

  show() {
    fill(this.col);
    rect(this.x, this.y, this.w, this.h, 4);
    if (this.hits === 2) {
      fill(255, 170);
      rect(this.x + 6, this.y + 9, this.w - 12, 4);
    }
  }
}

class Drop {
  constructor(x, y, type) {
    Object.assign(this, { x, y, type });
  }

  show() {
    fill(COLORS[this.type + 2]);
    rect(this.x - 15, this.y - 9, 30, 18, 9);
    fill(0);
    textSize(14);
    text('WMF+'[this.type], this.x, this.y - 1);
  }
}
