# WiggleWaggle 🐾
**Move. Play. Learn.**

A gentle, playful, rhyming learning-adventure prototype for children aged
roughly 4–8. The TV is just a screen; a parent's phone is the remote. There
is no app to install, no camera, no microphone, no GPS, and no accounts.

This is a **working first prototype** covering everything in the brief:
room-code connection, Parent Setup, text-to-speech instructions, and all
six games (Wake Up, Farm Count, Shape Hunt, Ride, Name Quest, Outside),
plus a private, anonymous admin dashboard.

---

## 1. How to run it

You need [Node.js](https://nodejs.org) installed (version 18 or newer is
best). Then, from a terminal:

```bash
cd wigglewaggle
npm install
npm start
```

You should see:

```
  WiggleWaggle is running!
  Move. Play. Learn.

  TV screen:     http://localhost:3000/play
  Phone remote:  http://localhost:3000/remote
  Admin panel:   http://localhost:3000/admin
```

Leave that terminal window open while you play - it's the little server
that lets the phone and TV talk to each other. Press `Ctrl+C` in the
terminal to stop it.

## 2. How to open the TV screen

On the computer/TV/smart display, open a web browser and go to:

```
http://localhost:3000/play
```

(If you're opening it on an actual smart TV browser or a different device
than the one running the server, use that computer's network IP address
instead of `localhost` - see step 5.)

Tap **"▶ Start Adventure Sound"** first. Browsers require one tap or click
before they'll allow any sound to play, so this button "unlocks" audio for
the rest of the session. After that, you'll see a 4-digit room code.

## 3. How to open the phone remote

On a parent's phone, open a browser and go to:

```
http://<the-server-computer's-IP-address>:3000/remote
```

Type in the 4-digit code shown on the TV and tap **Connect**. Once
connected, you'll see the Parent Setup form, then a big-button remote that
always matches whatever's happening on the TV.

## 4. How the room code works

- When `/play` loads, it asks the server for a fresh, unused 4-digit code
  and shows it on screen.
- When `/remote` submits that code, the server puts both devices in the
  same private "room" (just an in-memory group on the server - nothing is
  saved to a database).
- From then on, every phone button press is relayed straight to that one
  TV, and every TV screen change is relayed straight to that one phone, in
  real time, using [Socket.IO](https://socket.io).
- If the TV page is closed or refreshed, the room closes and the phone is
  told the TV disconnected - just reopen `/play` and reconnect with the
  new code.
- Room codes are not shared between different pairs of devices, so a
  neighbour's phone can't accidentally control your TV unless they somehow
  guess your exact 4-digit code while it's still active.

## 5. How to test it by casting/mirroring to a TV

Because this is a *browser* prototype (not an installed TV app), the
easiest way to try it on a real television today is to mirror a laptop or
phone screen to it:

- **Chromecast / Android:** open `/play` in Chrome on your phone or laptop,
  then use "Cast" to send that browser tab to the TV.
- **AirPlay / iPhone or Mac:** open `/play` in Safari, then use "Screen
  Mirroring" to send it to an Apple TV or AirPlay-capable television.
- **Smart TV browser:** if your TV has its own web browser app, you can
  type the server computer's IP address and port directly into it (e.g.
  `http://192.168.1.23:3000/play`) - no mirroring needed at all.

Either way, keep the *phone* remote on a separate, real phone so you can
test the two-device experience properly.

## 6. How the audio works

WiggleWaggle uses the browser's **built-in text-to-speech** (the Web
Speech API's `speechSynthesis`), so there are no audio files to manage and
no server-side voice service involved.

- Because browsers block audio until a person interacts with the page, the
  TV screen's very first thing is the **"Start Adventure Sound"** button.
  Tapping it plays a silent "warm-up" utterance that unlocks speech for
  the rest of the session.
- Every instruction, rhyme, and celebration line is spoken automatically
  as each scene appears.
- The phone remote has **Sound On** / **Sound Off** buttons that mute or
  unmute the TV's speech instantly.
- **Repeat Instruction** on the phone re-reads whatever was last spoken.
- Voices/accents come from whatever voices the TV's browser and operating
  system already provide - there is nothing to install.

## 7. How to add more scenes

All the game logic lives in `public/js/play.js`, and it's organized as one
function per scene (e.g. `sceneWakeUp()`, `sceneFarmCount()`). To add a
brand-new game mode:

1. Add a menu entry to the `MENU_ITEMS` array near the top of `play.js`
   (give it an `id`, a `label`, and an `emoji`).
2. Write a new `sceneYourGame()` function, following the pattern of an
   existing one - it should:
   - render something into `#app` (the TV screen),
   - call `speak(...)` with the instruction text,
   - call `sendState('your-scene-id', [...buttons...])` to tell the phone
     which buttons to show,
   - set `window.__wwHandleButton = (payload) => { ... }` to react to
     phone taps.
3. Add your new scene's `id` to the `scenes` lookup object inside
   `startScene()`.

That's the whole pattern - the server and the phone remote don't need any
changes, because the phone always just mirrors whatever buttons the TV
says are relevant right now.

## 8. How to add more rhymes

All rhymes and game content live in **`public/js/content.js`** as plain
data - no code changes needed elsewhere. For example, to add a new Wake Up
step:

```js
wakeUpSteps: [
  // ...existing steps...
  { id: 'wash-hands', label: 'Wash Hands', emoji: '🧼',
    rhyme: 'Bubbles, bubbles, squeaky clean,\nThe best hand wash you\u2019ve ever seen!' }
]
```

Just give it a unique `id` and it will automatically appear in the Wake Up
sequence. The same pattern works for `farmQuestions`, `shapeHuntRounds`,
and `vehicles`.

## 9. How to add more outdoor missions

Outdoor/Outside-mode missions also live in `public/js/content.js`, grouped
into four categories: `finding`, `movement`, `learning`, and `kindness`
(inside `outsideMissions`). To add one:

```js
finding: [
  // ...existing missions...
  { id: 'find-yellow', text: 'Look around, up high, down low,\nCan you find something yellow, aglow?', indoorSafe: true }
]
```

Set `indoorSafe: true` if the mission also works safely inside the house
on a rainy day (it will then also appear in **Indoor Mission** mode); set
it to `false` if it really needs the outdoors (like finding leaves or
sticks).

## 10. How to keep it safe and private for children

This prototype was built around the safety list in the brief, and it's
worth keeping these decisions in mind if you extend it:

- **No installs, no camera, no microphone, no GPS, no file access.** The
  code never asks the browser for any of these permissions - there is
  nothing to grant.
- **No child logins or public profiles.** The only "profile" is a first
  name, age range, and a couple of preferences, entered by the parent on
  the phone and stored **only** in that TV browser's `localStorage` - it
  never leaves the device except as a name spoken aloud and shown on
  screen.
- **Parent can reset or exit at any time**, from the phone: "Reset Child
  Profile" clears the stored name/preferences, and "Stop Adventure" /
  "Exit Game" ends the session immediately.
- **Parent Settings is grown-up gated**: on the phone, it's only reachable
  by holding a dedicated button down for 3 full seconds, not a single tap
  - deliberately awkward for a young child to trigger by accident.
- **No ads, purchases, chat, external links, or user-generated content**
  anywhere in the code - there is no mechanism to add them, and none of
  the reward logic (stickers/stars/badges) touches money or pressure
  tactics.
- **Outside mode is parent-led by design**: the app never tries to detect
  a child's real-world location or verify anything with sensors. It only
  ever shows a rhyming prompt and waits for the *adult* to tap "We Found
  It!" on the phone. Safety reminders ("Play with a grown-up," "Stay away
  from roads, water, animals...") are shown and spoken at the start of
  every Outside session.
- **Admin analytics are anonymous only.** `server.js` keeps a small
  in-memory (and on-disk) counter file with things like total visits and
  scenes played - never a name, IP address, device identifier tied to a
  person, or location. Review `server.js`'s `analytics` object any time
  you extend it, and keep new fields aggregate-only.
- **Change the admin key before sharing this anywhere.** The dashboard is
  protected by a simple shared key (`wigglewaggle-admin` by default). Set
  your own before deploying anywhere beyond your own laptop:

  ```bash
  WIGGLEWAGGLE_ADMIN_KEY="something-only-you-know" npm start
  ```

---

## Project structure

```
wigglewaggle/
├── server.js               # Express + Socket.IO relay + anonymous analytics
├── package.json
└── public/
    ├── play.html            # TV screen page
    ├── remote.html           # Phone remote page
    ├── admin.html             # Private admin dashboard page
    ├── css/style.css        # Shared design tokens & styles
    └── js/
        ├── content.js       # ALL rhymes/questions/missions (edit this to add content)
        ├── play.js          # TV game logic / state machine
        ├── remote.js         # Phone remote logic
        └── admin.js           # Admin dashboard logic
```

This is a first prototype meant to be easy to read and extend - every file
is commented to explain what it does and why. Have fun WiggleWaggling! 🐾
