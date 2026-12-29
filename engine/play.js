// Builds the lamps, and plays the game without pictures for the pages that count.
const PIECES = { lantern: 40, street: 60, window: 90, sign: 120 };      // how wide each piece is, in points
const CANNOT_READ = "The page cannot read your game.js. Press F12, open the Console and read the red line. It names the line of the code. Then mend it, save, and load this page again.";

function buildLamps(list) {
  let x = 0, y = 300;
  return list.map((row, i) => {
    const [kind, gap, up] = Array.isArray(row) ? row : [];
    if (!PIECES[kind]) throw new Error(`Row ${i + 1} of the level: "${kind}" is no piece. The pieces are lantern, street, window and sign.`);
    if (!Number.isFinite(gap) || !Number.isFinite(up) || gap < 0) throw new Error(`Row ${i + 1} of the level needs two numbers after the piece, and the gap is 0 or more.`);
    x += gap; y -= up; const lamp = { x, y, width: PIECES[kind], kind }; x += lamp.width; return lamp;
  });
}
const isJump = (before, m) => m.lamp < 0 && m.speedY < -1 && m.speedY <= before + .1;

// right: a list of [first step, last step] in which the right key is down. presses: the steps in which the jump key goes down.
function playKeys(make, lamps, settings, right, presses, steps, until) {
  const game = make(lamps, settings), m = game.moth, r = { jumps: 0, trace: [], lands: [], left: 0, game };
  for (let s = 1; s <= steps && !game.clock.over; s++) {
    const before = m.speedY, on = m.lamp;
    game.playOneStep({ right: right.some(([a, b]) => s >= a && s <= b), left: false, jump: presses.includes(s) });
    if (isJump(before, m)) r.jumps++;
    if (on < 0 && m.lamp >= 0) r.lands.push(m.lamp);
    if (on >= 0 && m.lamp < 0 && !r.left) r.left = s;
    r.trace.push(m.x.toFixed(4) + "," + m.y.toFixed(4) + "," + m.lamp);
    if (until && until(r)) break;
  }
  return r;
}

// One lamp, built so that the moth lands on it in the step `landed` and walks over its edge in the step `left`.
function makeScene(old, record) {
  const presses = [].concat(record.pressed), fall = Math.max(40, record.landed - Math.min(...presses) + 15), stay = record.left - record.landed;
  let v = 0, d = 0, last = 0; for (let i = 0; i < fall; i++) { v += .16; last = d; d += v; }
  const wide = old([{ x: 0, y: 0, width: 1e6 }], {}); let a = 10, b = 10;
  for (let i = 0; i < stay; i++) { a = wide.moth.x; wide.playOneStep({ right: true }); b = wide.moth.x; }
  const lamps = [{ x: 0, y: 300, width: (a + b) / 2, kind: "sign" }], first = record.landed - fall;
  return { lamps, first, presses, last: Math.max(record.left, ...presses) + 60,
    start(make) { const g = make(lamps, {}); g.moth.y = 300 - (d + last) / 2; g.moth.lamp = -1; g.clock.step = first; return g; },
    keys: s => ({ right: s > record.landed, left: false, jump: presses.includes(s) }) };
}
function playRecord(make, old, record) {
  const scene = makeScene(old, record), g = scene.start(make); let jumps = 0;
  for (let s = scene.first + 1; s <= scene.last && !g.clock.over; s++) { const before = g.moth.speedY; g.playOneStep(scene.keys(s)); if (isJump(before, g.moth)) jumps++; }
  return jumps;
}

const fromLamp = (lamps, i) => lamps.slice(i).map(l => ({ ...l, x: l.x - lamps[i].x }));
const ALL = [[1, 9999]];

function countJumps(make, old) {
  const n = { fair: 0, allFair: 0, bad: 0, allBad: 0, same: 0, all: ORDINARY.length }, lamps = buildLamps(LEVEL_1);
  for (const [landed, pressed, left, must] of ROBOT_PRESSES) {
    const jumps = playRecord(make, old, { landed, pressed, left });
    if (must === "jump") { n.allFair++; if (jumps === 1) n.fair++; }
    else { n.allBad++; if (jumps > [].concat(pressed).length - 1) n.bad++; }
  }
  for (const [lamp, step] of ORDINARY) { const l = fromLamp(lamps, lamp), f = g => playKeys(g, l, {}, ALL, [step], 200).trace.join(); if (f(make) === f(old)) n.same++; }
  return n;
}

// For each jump of a level: in how many steps does a press take the moth to the next lamp, with the right key held down?
function timeForJumps(make, lamps) {
  return lamps.slice(1).map((_, i) => {
    const l = fromLamp(lamps, i), edge = playKeys(make, l, {}, ALL, [], 400, r => r.left).left; let n = 0;
    for (let p = 2; p < edge + 40; p++) if (playKeys(make, l, {}, ALL, [p], 400, r => r.lands.length).lands.includes(1)) n++;
    return n;
  });
}
// A player with one finger: right, 15 steps later jump, 15 steps later right again. The robot tries every moment to let go.
function reachWithOneKey(make, lamps, settings) {
  for (let i = 0; i < lamps.length - 1; i++) {
    const l = fromLamp(lamps, i); let ok = false;
    for (let go = 2; go < 130 && !ok; go++) ok = playKeys(make, l, settings, [[1, go], [go + 30, 9999]], [go + 15], 400, r => r.lands.length).lands.includes(1);
    if (!ok) return i + 1;
  }
  return lamps.length;
}
function countPart4(make, old) {
  const on = { oneHand: true }, n = { lamp: reachWithOneKey(make, buildLamps(LEVEL_1), on), lamps: LEVEL_1.length, rests: 0, allRests: 0, same: 0, all: HOPS.length };
  for (const width of [60, 70, 90, 120]) for (let go = 5; go <= (width / 2 - 10) / 2 + 4; go++) { n.allRests++; if (playKeys(make, [{ x: 0, y: 300, width }], on, [[1, go]], [], go + 120).game.moth.lamp === 0) n.rests++; }
  const far = g => { const m = g([{ x: 0, y: 300, width: 120 }, { x: 5000, y: 300, width: 50 }], on); let from = 0; for (let s = 1; s < 300; s++) { m.playOneStep({ right: true, left: false, jump: s === 50 }); if (s === 50) from = m.moth.x; if (s > 52 && m.moth.y >= 300) return Math.round(m.moth.x - from); } return 0; };
  n.far = far(make); n.farOld = far(old);
  const lamps = buildLamps(LEVEL_1);
  for (const [lamp, go, press] of HOPS) { const l = fromLamp(lamps, lamp), f = g => playKeys(g, l, {}, [[1, go]], [press], 120).trace.join(); if (f(make) === f(old)) n.same++; }
  return n;
}

function checkLevel(make, list) {
  const lamps = buildLamps(list), rows = [], add = (rule, good, found) => rows.push({ rule, good, found }), kinds = new Set(list.map(r => r[0])).size;
  const up = list.slice(1).filter(r => r[2] > 0).length, down = list.slice(1).filter(r => r[2] < 0).length;
  add("8 to 12 lamps", list.length >= 8 && list.length <= 12, list.length + " lamps");
  add("At least three kinds of pieces", kinds >= 3, kinds + " kinds");
  add("The way goes up at least once and down at least once", up > 0 && down > 0, "up: " + up + ", down: " + down);
  const times = timeForJumps(make, lamps), rest = times.slice(1);
  add("Each jump leaves at least 12 steps in which a press works. So a slow player can make it", times.length > 0 && times.every(t => t >= 12), "steps for each jump: " + times.join(", "));
  add("After the first jump, at least one jump leaves fewer than 20 steps. So a quick player is not bored", rest.some(t => t < 20), rest.length ? "smallest: " + Math.min(...rest) + " steps" : "no jump");
  const lamp = reachWithOneKey(make, lamps, { oneHand: true });
  add("The robot from part 4 reaches the last lamp", lamps.length > 1 && lamp === lamps.length, "it reaches lamp " + lamp + " of " + lamps.length);
  const first = LEVEL_1.slice(1).map(String), copied = list.slice(1).filter(r => first.includes(String(r))).length;
  add("It is your own: at most two rows are the same as in the first level, with the same piece, gap and height", copied <= 2, copied + " the same");
  return rows;
}
