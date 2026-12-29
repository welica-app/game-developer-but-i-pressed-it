// Reads the keys, and plays the game 60 steps a second.
const $ = id => document.getElementById(id), picture = makePicture($("view")), keys = { left: false, right: false, jump: false };
let lamps, game = null, rest = 0, before = 0, falls = 0, best = 1, wait = 0, done = false;

function newGame() {
  game = null; done = false; wait = 0; rest = 0; keys.jump = false; picture.reset();
  if (typeof makeGame !== "function") { $("say").textContent = CANNOT_READ; return; }
  try {
    if ($("level").value === "my" && typeof MY_LEVEL === "undefined") throw new Error("The page cannot read my_level.js. Press F12, open the Console and read the red line.");
    lamps = buildLamps($("level").value === "my" ? MY_LEVEL : LEVEL_1); game = makeGame(lamps, { oneHand: $("hand").checked });
  } catch (e) { $("say").textContent = e.message; }
}
function tell() { $("say").textContent = `Farthest lamp: ${best} of ${lamps.length}. Falls: ${falls}.`; }
function restart() { falls = 0; best = 1; newGame(); if (game) tell(); document.activeElement.blur(); }

// The browser tells us when a key goes down and when it goes up.
addEventListener("keydown", e => {
  if (e.code === "ArrowLeft") keys.left = true; else if (e.code === "ArrowRight") keys.right = true;
  else if (e.code === "Space") { if (!e.repeat) keys.jump = true; } else return;
  e.preventDefault();
});
addEventListener("keyup", e => { if (e.code === "ArrowLeft") keys.left = false; if (e.code === "ArrowRight") keys.right = false; if (e.code === "Space") e.preventDefault(); });
addEventListener("blur", () => { keys.left = keys.right = keys.jump = false; });

function frame(now) {
  const gone = Math.min(.1, (now - before) / 1000); before = now;
  if (game) {
    if (!done) rest += gone * ($("slow").checked ? .2 : 1);
    while (rest >= 1 / 60 && !done) {
      rest -= 1 / 60; if (!game.clock.over) game.playOneStep(keys); keys.jump = false;
      if (game.moth.lamp + 1 > best) { best = game.moth.lamp + 1; tell(); }
      if (game.clock.over) { falls++; tell(); newGame(); break; }
      if (game.moth.lamp === lamps.length - 1 && lamps.length > 1) { done = true; $("say").textContent = `The last lamp! You needed ${(game.clock.step / 60).toFixed(1)} seconds. Falls: ${falls}.`; }
    }
    if (game) picture.draw(game.moth, lamps, now / 1000);
  }
  requestAnimationFrame(frame);
}
$("again").onclick = $("level").onchange = $("hand").onchange = restart; $("slow").onchange = () => document.activeElement.blur();
$("handBox").hidden = typeof makeGame !== "function" || !/\boneHand\b/.test(makeGame.toString());
restart(); requestAnimationFrame(t => { before = t; frame(t); });
