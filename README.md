# boggle-game-site-for-ipad

Mama's Words is a full-screen word-finding game for iPad, phone and computer. The board stays hidden until Start, then you find words in touching letters.

## Features

- Letter cubes sit in a box: for each new game, 3D cubes pour in, get covered and shaken, and settle on the new board
- Swiped words show in a bubble above the board, green if they count and red if not; a short lesson plays the first time
- Record words on paper, on a numbered five-page writing pad, or by typing or swiping
- Group games: the host shares a code or link, and everyone's board appears together when the host presses Start
- Play several boards under one code: scores add up, Finish game shows the totals, and the same link picks the game up later
- My profile lists active and finished games with other people, with the score of every board
- Check words from a photo, the writing pad or typing; non-words are flagged in red, and unclear writing is matched to the board or asked about
- Works on iPad, iPhone and other phones, and computers
- Adding an S to a word doesn't count (cats, runs, boxes), but words that end in S on their own do (bus, news, glass)
- House rules: allow or block 3-letter words, city names, country names and first names
- Results list every player; tap a name for their words. Words more than one player found are marked and score nothing
- See everyone's words after the round, and look up any word on Wiktionary

## Files

- `index.html`: the whole game
- `words.csv`: the word list, with everyday words marked `1`
- `names.csv`: city (`c`), country (`n`) and first (`p`) names
- `reader.js` and `lib/handwriting.bin`: finds handwritten words in a picture and reads them with a small neural network, trained for this game on words drawn in open-licensed handwriting fonts
- `lib/`: PeerJS and nostr-tools for group games, with their licenses
- `word-list-licenses/`: notices for the word and name lists
- `find-my-dog/`: a separate hidden-picture game (see its own README)

## How it connects

Group games use the free public PeerJS service to introduce devices, which then talk to each other directly. If a network blocks that, messages go through public Nostr relays instead (`relay.damus.io`, `nos.lol`, `relay.primal.net`). Those messages carry player names, boards and word lists, and are not private. The host's page must stay open while playing, and the host's browser keeps the saved scores. Photos are read on the device and are not uploaded. Looking up a word sends that word to Wiktionary.

## Run it

The page loads files beside it, so serve the folder rather than opening the file directly:

    python3 -m http.server 8000

Then open http://localhost:8000. There is no build step, so any static web host will work.
