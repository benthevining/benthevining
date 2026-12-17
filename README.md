<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img alt="Ben Vining: independent audio software developer in Chicago." src="assets/header-light.svg" width="100%">
</picture>

I've written C++ for a living since 2020, most of it for the audio industry: plugins and desktop
apps, from the signal processing and the interface to the build and CI that test and release them.
I'm now building a pitch corrector of my own, and I write about what goes into it on
[my blog](https://benvining.dev/blog/).

[benvining.dev](https://benvining.dev/) ·
[Résumé](https://benvining.dev/about/cv/) ·
[LinkedIn](https://www.linkedin.com/in/ben-vining-264377242/) ·
[ben@benvining.dev](mailto:ben@benvining.dev)

### What I'm working on

As a contractor for [Mastering The Mix](https://www.masteringthemix.com), I'm the sole developer
of Carbon Q, a mastering EQ whose instances on each bus talk to each other to recreate a reference
mix's tonal balance. It sold about 2,500 licenses within its first two and a half months. I'm also
the lead developer of EQ Academy, a free desktop game that teaches EQ by changing a reference mix
and scoring how close you get to undoing it; it had about 20,000 users as of December 2026. I
designed the framework the company's Carbon plugins share: how instances register and talk to each
other, and the UI components they have in common.

My pitch corrector is still in development, and I can't name it yet. It's three parts: a pitch
detector based on pYIN, a pitch chooser that decides what note was meant without flattening a
singer's slides and vibrato, and a pitch shifter based on PSOLA.

### Projects

* [BenBot](https://github.com/benthevining/BenBot), a chess engine in C++23. It speaks UCI,
  searches on several threads, and its evaluation is handcrafted, with a tuner of its own for the
  weights; changes are tested with SPRT. It plays [on Lichess](https://lichess.org/@/ben-bot), and
  you can [play it in your browser](https://benvining.dev/projects/#benbot) on my site.
* [linfra](https://github.com/benthevining/linfra), the CMake my projects share for
  cross-compiling and testing C++ on desktop, mobile and WebAssembly.
* [plugin-cancellation-testing](https://github.com/benthevining/plugin-cancellation-testing), a
  CMake module that registers audio cancellation tests for plugins with CTest.

### Clients

Besides Mastering The Mix, I've written code for [Leapwing Audio](https://www.leapwingaudio.com),
iZotope (through Fielding DSP), [Node Audio](https://node.audio), inMusic,
[Foleys Finest Audio](https://foleysfinest.com), reFX, Melatonin and Audioloom.

### Background

I studied music composition at Arizona State, and spent a few years in professional theater as a
stage manager and lighting technician. I got into code through electronic music: I built my own
instruments & effects in Max/MSP, then moved to C++ when I needed more control. At some point I
stopped being a musician who wrote a bit of code and became a programmer.

I still make music now and then: [Bandcamp](https://benvining.bandcamp.com) ·
[Spotify](https://open.spotify.com/artist/2UA73qR4E3nNPjjf8CphX8) ·
[SoundCloud](https://soundcloud.com/benvining)

<sub>The header's waves are the first four harmonics of a tone, as in my site's margin;
`scripts/header.mjs` draws them.</sub>
