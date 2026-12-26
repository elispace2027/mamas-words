# boggle-game-site-for-ipad

Loose Thread is a full-screen word-finding game for iPad, phone and computer. The board stays hidden until Start, then you find words in touching letters.

## Features

- Record words on paper, on a numbered writing pad with extra pages, by typing, or by tracing them for points
- Group games: the host shares a code or link, and everyone's board appears together when the host presses Start
- Check words from a photo, the writing pad or typing; non-words are flagged in red
- House rules: allow or block 3-letter words, city names, country names and first names
- See everyone's words after the round, and look up any word on Wiktionary

## Files

- `index.html`: the whole game
- `words.csv`: the word list, with everyday words marked `1`
- `names.csv`: city (`c`), country (`n`) and first (`p`) names
- `lib/`: PeerJS for group games and Tesseract for reading handwriting, with their licenses
- `word-list-licenses/`: notices for the word and name lists

## How it connects

Group games use the free public PeerJS service to introduce devices, which then talk to each other directly. The host's page must stay open. Photos are read on the device and are not uploaded. Looking up a word sends that word to Wiktionary.

## Run it

The page loads files beside it, so serve the folder rather than opening the file directly:

    python3 -m http.server 8000

Then open http://localhost:8000. There is no build step, so any static web host will work.
