# Ety

An Android app for learning where words come from. Each lesson takes a root (*spect*, look), a small part
(*trans-*, across), and then makes you use them: find their place in a little town, guess a word, build three,
and crack a long one open. What you learn fades until you revisit it. Underneath is an optional layer to dig in,
where Latin words lead to each other and nothing is tested.

The app was first called Rootle, so its ID is still `app.rootle.words`. Leave that alone: changing it would make
phones treat it as a different app and lose saved progress.

## What's in it

- 20 lessons, one root each, with 40 small parts along the way
- 14 places in the town, 40 words to guess, 60 to build, 20 to crack
- 78 things to dig up and 42 linked Latin and Greek words

## How it's put together

The screens are web pages inside the app, and it works with no internet connection.

| Where | What |
| --- | --- |
| `app/src/main/assets/www/js/lessons.js`, `roots.js`, `parts.js`, `latin.js` | All the words. Add or fix content here |
| `app/src/main/assets/www/js/logic.js` | When things come back, checking answers, spelling built words |
| `app/src/main/assets/www/js/app.js`, `art.js`, `scenes.js` | Screens and pictures |
| `app/src/main/java/app/rootle/words/` | The Android side: full screen, saving, back gesture, vibration |
| `tools/make-lexicon.mjs` | Rebuilds the list of real words you can build |

## Build

Needs JDK 17 or later and the Android SDK (platform 36).

```bash
./gradlew assembleRelease
```

The app lands in `app/build/outputs/apk/release/app-release.apk`. It's signed with the throwaway key in
`app/debug.keystore`, so new builds install over old ones and keep your progress. Anyone can use that key, so make
a private one before publishing the app anywhere.

## Test

```bash
npm test
```

```bash
node tests/walk.mjs
```

```bash
./gradlew testReleaseUnitTest
```

The first checks the learning rules and that every word, picture and link exists. The second needs Playwright and
plays the whole app at Galaxy S23 Ultra size (384 × 823), looking for errors and cut-off text. `FROM` and
`LESSONS` pick which lessons, and a folder name as the first argument saves screenshots. The third runs the Android code and checks that every
screen file is served from inside the app and that progress survives closing it.

## Word histories

Checked word by word against the etymologies published by Wiktionary, with other dictionaries for the main
stories. Where a history is disputed, the app says so or leaves it out.
