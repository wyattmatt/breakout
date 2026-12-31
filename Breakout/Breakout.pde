// BREAKOUT - Processing (Java mode), portrait
// Mouse = move, click = start / launch
// Catch falling capsules: W wide, M multi-ball, F fireball, + life

final int COLS = 8, ROWS = 7;
final color[] COLORS = { #EB5050, #F0913C, #F0D246, #5AC86E, #46AAE6, #A06EE6, #EB6EB4 };

ArrayList<Ball> balls = new ArrayList<Ball>();
ArrayList<Drop> drops = new ArrayList<Drop>();
ArrayList<Brick> bricks = new ArrayList<Brick>();

float paddleX, paddleW, paddleY;
int score, lives, level;
int wideTimer, fireTimer;            // frames left for each skill
boolean waiting, gameOver;

void setup() {
  size(450, 750);
  noStroke();
  textAlign(CENTER, CENTER);
  paddleY = height - 60;
  newGame();
}

void newGame() {
  score = 0;
  lives = 3;
  level = 1;
  gameOver = false;
  buildLevel();
}

void buildLevel() {
  bricks.clear();
  float w = width / float(COLS);
  for (int r = 0; r < ROWS; r++) {
    for (int c = 0; c < COLS; c++) {
      int hits = (r < level - 1) ? 2 : 1;   // more tough rows each level
      bricks.add(new Brick(c * w + 2, 60 + r * 26, w - 4, 22, COLORS[r], hits));
    }
  }
  serve();
}

// Put one new ball on the paddle and cancel all skills
void serve() {
  balls.clear();
  drops.clear();
  wideTimer = fireTimer = 0;
  paddleW = 90;
  balls.add(new Ball(mouseX, paddleY - 8, 0, 0));
  waiting = true;
}

void draw() {
  background(18, 20, 32);

  paddleW = wideTimer > 0 ? 145 : 90;
  paddleX = constrain(mouseX, paddleW / 2, width - paddleW / 2);

  if (waiting) {
    balls.get(0).x = paddleX;
  } else if (!gameOver) {
    updateGame();
  }

  for (Brick b : bricks) b.show();
  for (Drop d : drops) d.show();
  for (Ball b : balls) b.show();

  fill(fireTimer > 0 ? color(255, 140, 40) : color(220));
  rect(paddleX - paddleW / 2, paddleY, paddleW, 14, 7);

  drawText();
}

void updateGame() {
  if (wideTimer > 0) wideTimer--;
  if (fireTimer > 0) fireTimer--;

  // Loop backwards so items can be removed safely
  for (int i = balls.size() - 1; i >= 0; i--) {
    Ball b = balls.get(i);
    for (int step = 0; step < 4; step++) {   // small steps avoid tunnelling
      b.move();
      hitBricks(b);
    }
    if (b.y > height) balls.remove(i);
  }

  for (int i = drops.size() - 1; i >= 0; i--) {
    Drop d = drops.get(i);
    d.y += 3;
    boolean caught = d.y > paddleY - 8 && d.y < paddleY + 22
                     && abs(d.x - paddleX) < paddleW / 2 + 12;
    if (caught) useSkill(d.type);
    if (caught || d.y > height + 20) drops.remove(i);
  }

  if (bricks.isEmpty()) {
    level++;
    buildLevel();
  } else if (balls.isEmpty()) {
    lives--;
    if (lives == 0) gameOver = true;
    else serve();
  }
}

void hitBricks(Ball ball) {
  for (int i = bricks.size() - 1; i >= 0; i--) {
    Brick b = bricks.get(i);
    float nearX = constrain(ball.x, b.x, b.x + b.w);
    float nearY = constrain(ball.y, b.y, b.y + b.h);
    if (dist(ball.x, ball.y, nearX, nearY) >= 7) continue;

    if (fireTimer > 0) {
      b.hits = 0;                     // fireball smashes straight through
    } else {
      b.hits--;
      if (ball.x < b.x || ball.x > b.x + b.w) ball.vx *= -1;
      else ball.vy *= -1;
    }

    if (b.hits <= 0) {
      score += 10;
      bricks.remove(i);
      if (random(1) < 0.2) {          // 20% chance to drop a skill
        drops.add(new Drop(b.x + b.w / 2, b.y, int(random(4))));
      }
    }
    return;
  }
}

void useSkill(int type) {
  if (type == 0) wideTimer = 600;     // about 10 seconds
  if (type == 1 && balls.size() > 0 && balls.size() < 9) {
    Ball b = balls.get(0);
    balls.add(new Ball(b.x, b.y, b.vx + 0.6, -abs(b.vy)));
    balls.add(new Ball(b.x, b.y, b.vx - 0.6, -abs(b.vy)));
  }
  if (type == 2) fireTimer = 360;     // about 6 seconds
  if (type == 3) lives++;
}

void drawText() {
  fill(255);
  textSize(18);
  text("Score " + score, 60, 28);
  text("Level " + level, width / 2, 28);
  text("Lives " + lives, width - 50, 28);

  textSize(24);
  if (gameOver) text("GAME OVER\nClick to restart", width / 2, height / 2);
  else if (waiting) text("Click to launch", width / 2, height / 2);
}

void mousePressed() {
  if (gameOver) {
    newGame();
  } else if (waiting) {
    Ball b = balls.get(0);
    b.vx = random(-3, 3);
    b.vy = -(5 + level * 0.5);
    waiting = false;
  }
}

class Ball {
  float x, y, vx, vy;

  Ball(float x, float y, float vx, float vy) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
  }

  void move() {
    x += vx / 4;
    y += vy / 4;
    if (x < 7) vx = abs(vx);
    if (x > width - 7) vx = -abs(vx);
    if (y < 7) vy = abs(vy);

    // Paddle bounce: the hit position sets the angle
    if (vy > 0 && y > paddleY - 7 && y < paddleY + 7
        && abs(x - paddleX) < paddleW / 2 + 7) {
      vx = (x - paddleX) / (paddleW / 2) * 5;
      vy = -abs(vy);
    }
  }

  void show() {
    fill(fireTimer > 0 ? color(255, 140, 40) : color(255));
    circle(x, y, 14);
  }
}

class Brick {
  float x, y, w, h;
  color col;
  int hits;

  Brick(float x, float y, float w, float h, color col, int hits) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.col = col;
    this.hits = hits;
  }

  void show() {
    fill(col);
    rect(x, y, w, h, 4);
    if (hits == 2) {                  // stripe marks a tough brick
      fill(255, 170);
      rect(x + 6, y + 9, w - 12, 4);
    }
  }
}

class Drop {
  float x, y;
  int type;

  Drop(float x, float y, int type) {
    this.x = x;
    this.y = y;
    this.type = type;
  }

  void show() {
    fill(COLORS[type + 2]);
    rect(x - 15, y - 9, 30, 18, 9);
    fill(0);
    textSize(14);
    text("WMF+".substring(type, type + 1), x, y - 1);
  }
}
