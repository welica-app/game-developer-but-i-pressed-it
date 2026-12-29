// Your tests. Open tests.html to run them.
//
// A test has three things: a name, the numbers of one lamp, and how many jumps there must be.
//   landed   the step in which the moth lands on the lamp
//   left     the step in which it walks over the edge of the lamp
//   pressed  the step in which the jump key goes down. Two presses look like this: [120, 126]
// The steps are like those in records.js. A second has 60 of them.

test("Example: a press in the middle of the visit", { landed: 100, left: 140, pressed: 120 }, 1);
