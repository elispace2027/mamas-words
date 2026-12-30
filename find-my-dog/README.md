# Find my dog

A cartoon search-and-find game in the style of a seek-and-find book: one dog, hidden in crowded drawn pages among lookalike dogs. Works with touch, mouse and keyboard.

- 240 pages in 16 worlds, in 15 chapters; every page is different, with streets of stalls, ponds, stages, pens and crowds
- The crowds get bigger, the lookalikes more numerous and the dog better hidden as the levels go on
- Three extra things to find on every page
- Stars for each page, bones to spend on hints (the first hint is always free), ranks and badges
- A daily page with a streak, and an optional timer
- Progress is saved in the browser

## Files

- `index.html`, `style.css`, `game.js`: the game. A page is put together in the browser from small see-through pictures on a drawn ground
- `levels.js`: where every picture goes on every page, made by a script, and the credits
- `art/`: the pictures. Open `index.html` through a local web server, for example `python3 -m http.server`, to play

The pictures were drawn with an image model. The lookalike dogs were drawn from Flickr photos under the [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) licence, found through the Open Images dataset. Each photographer is credited in the game, under Levels.
