# Find my dog

A search-and-find game made from real photographs: one real dog, hidden in crowds, markets, parades and dog shows, among real lookalike dogs. Works with touch, mouse and keyboard.

- 215 levels in 86 photos; the dog and the lookalikes move each time a photo returns
- The crowds get bigger, the lookalikes more numerous and the dog smaller and more hidden as the levels go on
- Every dog is repainted into its photo by an image model, on real ground and behind whoever is in front, with the light and shadows of that spot. The people are left as they were
- Tapping a lookalike or a wrong spot adds 5 seconds
- Stars for speed, three hints per level, progress saved in the browser

## Files

- `index.html`, `style.css`, `game.js`: the game
- `levels.js`: the photos with their credits, and where every dog is in each level
- `photos/` and `dogs/`: the pictures. They are not in this repository, so the game does not run from a fresh copy

The scenes and the lookalike dogs come from Flickr photos under the [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) licence, found through the Open Images dataset. They were enlarged, cut out, repainted or added to. Each photographer is credited in the game, under All levels.
