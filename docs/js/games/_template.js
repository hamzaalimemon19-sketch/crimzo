// Copy this file to start a new game, e.g. js/games/mygame.js,
// then add <script src="js/games/mygame.js"></script> in index.html (before js/app.js).
// Helpers you can use: rnd(n) random whole number below n, clamp(v,min,max), frame(id, svgInside) for the card picture.

function mygame(api){
  // api.add(n) adds to the score, api.end() ends the game and saves the best score.
  let x, y;
  return {
    w: 400, h: 600,                      // canvas size in game pixels
    reset(){ x = 200; y = 300; },         // set up a new game
    step(dt){ /* move things; dt = seconds since last frame */ },
    draw(c){                              // c is the canvas 2D context
      c.fillStyle = '#12070a'; c.fillRect(0, 0, 400, 600);
      c.fillStyle = '#ff4757'; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill();
    },
    key(code, down){ /* code like 'ArrowLeft', 'Space'; down = true when pressed */ },
    ptr(type, px, py){ /* type is 'down', 'move' or 'up'; px, py in game pixels */ }
  };
}

// Uncomment to add it to the site:
// CRIMZO.add({id:'mygame', name:'My Game', cat:'Arcade', make:mygame,
//   blurb:'One line about the game.', how:'How to play it.', score:'Score',
//   art:()=>frame('mygame', `<circle cx="160" cy="100" r="40" fill="#ff4757"/>`)});
