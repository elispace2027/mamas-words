# boggle-game-site-for-ipad

Loose Thread is a full-screen word-finding game for iPad, phone and computer. Find words in touching letters, then write them on paper or on the pad beside the board, or trace them for points.

## Files

- `index.html`: the whole game
- `words.csv`: the word list, with everyday words marked `1`
- `word-list-licenses/`: notices for the two word lists used to build `words.csv`

## Run it

The page loads `words.csv`, so serve the folder rather than opening the file directly:

    python3 -m http.server 8000

Then open http://localhost:8000. There is no build step, so any static web host will work.
