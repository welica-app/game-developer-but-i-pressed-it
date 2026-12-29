// The moth: the whole game, without its pictures.
// The game plays 60 steps in a second. All lengths are in points.
// x goes from left to right. y goes DOWN, so a smaller y is higher up.

function makeGame(lamps, settings) {      // settings: what a player may choose. So far there is no choice

  const JUMP = 4;              // how fast the moth goes up when it jumps, in points for each step
  const GRAVITY = 0.16;        // how much faster it falls in each step
  const TOP_SPEED = 2;         // the fastest it can go to the side, in points for each step

  const moth = {
    x: lamps[0].x + 10,        // where the moth is now
    y: lamps[0].y,
    speedX: 0,                 // to the side. Minus is to the left
    speedY: 0,                 // up and down. Minus is up
    lamp: 0                    // the number of the lamp under its feet. -1 means that it is in the air
  };

  const clock = { step: 0, over: false };
  const deepest = Math.max(...lamps.map(lamp => lamp.y));     // the y of the lowest lamp. You can skip this line

  // The arrow keys push the moth to the left or to the right.
  function steer(keys) {
    let way = 0;                                    // -1 is left, 1 is right, 0 is no key
    if (keys.right) { way = way + 1; }
    if (keys.left) { way = way - 1; }

    if (way !== 0) {
      const push = moth.lamp >= 0 ? 0.25 : 0.08;    // on a lamp 0.25, in the air 0.08
      moth.speedX = moth.speedX + way * push;
      moth.speedX = Math.max(-TOP_SPEED, Math.min(TOP_SPEED, moth.speedX));
    } else {
      moth.speedX = moth.speedX * (moth.lamp >= 0 ? 0.8 : 0.97);
    }
  }

  // keys.jump is true only in the one step in which the jump key goes down.
  function tryToJump(keys) {
    if (keys.jump && moth.lamp >= 0) {
      jump();
    }
  }

  function jump() {
    moth.speedY = -JUMP;
    moth.lamp = -1;
  }

  // Move to the side. In the air, also move up or down.
  function move() {
    const oldY = moth.y;
    moth.x = moth.x + moth.speedX;
    if (moth.lamp >= 0) {
      leaveLamp();
    } else {
      moth.speedY = moth.speedY + GRAVITY;
      moth.y = moth.y + moth.speedY;
      if (moth.speedY > 0) { landOnLamp(oldY); }
    }
  }

  function isAbove(lamp) {
    return moth.x >= lamp.x && moth.x <= lamp.x + lamp.width;
  }

  function leaveLamp() {
    if (!isAbove(lamps[moth.lamp])) {
      moth.lamp = -1;
      moth.speedY = 0;
    }
  }

  function landOnLamp(oldY) {
    for (let i = 0; i < lamps.length; i++) {
      if (isAbove(lamps[i]) && oldY <= lamps[i].y && moth.y >= lamps[i].y) {
        moth.y = lamps[i].y;
        moth.speedY = 0;
        moth.lamp = i;
        return;
      }
    }
  }

  // The page calls this 60 times in a second.
  function playOneStep(keys) {
    clock.step = clock.step + 1;
    steer(keys);
    tryToJump(keys);
    move();
    if (moth.y > deepest + 250) { clock.over = true; }     // it fell into the dark street
  }

  return { playOneStep, moth, clock };
}
