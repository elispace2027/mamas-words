# Find my dog

A search-and-find game: 300 crowded pictures, one dog in a red spotted bandana. Works with touch, mouse and keyboard.

- 12 places, 12 kinds of crowd and 3 times of day; no two levels share the same combination
- Later levels are bigger and busier, hide more of the dog, and add more lookalikes without the red bandana
- The game measures how much of the dog shows, so a level is never impossible
- Stars for speed, three hints per level, progress saved in the browser

## Files

- `dog.js`: the dog. Change `MY_DOG` to match a real one
- `art.js`: people and props
- `scenes.js`: places, difficulty and level building
- `game.js`, `style.css`, `index.html`: the game itself

No build step: run `python3 -m http.server 8000` here and open http://localhost:8000.
