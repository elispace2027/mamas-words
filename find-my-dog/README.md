# Find my dog

A cartoon search-and-find game in the style of a seek-and-find book: one dog, hidden in crowded drawn pages among lookalike dogs. Works with touch, mouse and keyboard.

- 240 pages in 16 worlds, such as a market, a funfair, a snow day and a castle; every page is different
- The crowds get bigger, the lookalikes more numerous and the dog smaller and more hidden as the levels go on
- Tapping a lookalike or a wrong spot adds 5 seconds
- Stars for speed, three hints per level, progress saved in the browser

## Files

- `index.html`, `style.css`, `game.js`: the game. A page is put together in the browser from small see-through pictures on a drawn ground
- `levels.js`: where every picture goes on every page, made by a script, and the credits
- `art/`: the pictures. They are not in this repository, so the game does not run from a fresh copy

The pictures were drawn with an image model. The lookalike dogs were drawn from Flickr photos under the [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) licence, found through the Open Images dataset. Each photographer is credited in the game, under All levels.
