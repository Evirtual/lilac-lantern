<div align="center">

<img src="icon-192.png" width="112" alt="">

# Lilac Lantern

An escape game played by lantern light

[![Tests](https://github.com/Evirtual/lilac-lantern/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Evirtual/lilac-lantern/actions/workflows/deploy.yml) [![Version](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2FEvirtual%2Flilac-lantern%2Fmain%2Fapp%2Fandroid%2Fapp%2Fbuild.gradle&search=versionName%20%22(%5B%5E%22%5D%2B)%22&replace=%241&label=version&color=8a63d2)](https://github.com/Evirtual/lilac-lantern/commits/main) [![Play](https://img.shields.io/badge/play-in%20your%20browser-e0b450)](https://lilaclantern.edgarasneverdauskas.com/) [![Android](https://img.shields.io/badge/android-test%20app-3a9a5b)](https://github.com/Evirtual/lilac-lantern/releases/latest)

[**Play**](https://lilaclantern.edgarasneverdauskas.com/) · [How it was made](https://articles.edgarasneverdauskas.com/arcade-lilac-lantern/) · [More games](https://arcade.edgarasneverdauskas.com/)

</div>

Look around, find what is hidden, put things together and work out the locks.

Free, with no ads and nothing to buy. It works offline, and your progress stays on your device.

## Levels

<table>
<tr><th width="280">Rooms</th><th width="280">Puzzle boxes</th><th width="280">Lights out</th></tr>
<tr><td>The Lantern Inn</td><td>The Moon Box</td><td>The Lamp Shop</td></tr>
<tr><td>The Night Train</td><td>The Compass Box</td><td>The Little Theatre</td></tr>
<tr><td>The Painter’s Attic</td><td>The Beehive Box</td><td>The Post Office</td></tr>
<tr><td>The Clockmaker’s Shop</td><td>The Star Box</td><td>The Lighthouse</td></tr>
<tr><td>The Observatory</td><td>The Music Box</td><td>The Darkroom</td></tr>
</table>

- **Rooms:** turn from wall to wall, step closer, and find the way out.
- **Puzzle boxes:** turn the box round. Every side can open into more of it.
- **Lights out:** it is dark, and you only see what your light reaches.

## How to play

- Tap what looks interesting. **Step back** takes you out again.
- What you find goes on the shelf. Tap a thing to hold it, then tap where it goes.
- Stuck? The **Hint** lamp helps in three steps: a nudge, where to look, the answer.

## For developers

Plain HTML, CSS and JavaScript, with no build step. All pictures are drawn by code.

```
npm install
npm run serve    # play it here
npm test         # rules, levels
npm run test:ui  # in a browser
```

How it works inside, and how the tests and releases run: [DETAILS.md](DETAILS.md)
