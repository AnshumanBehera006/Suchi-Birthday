# Birthday Surprise Website

A lightweight, cinematic birthday experience built with HTML5, CSS3, Vanilla JavaScript, GSAP, Canvas API, and Lucide Icons.

## Project Structure

- `index.html` — Page structure and modals
- `css/styles.css` — Midnight-violet & champagne-gold theme, responsive grid, spotlight portrait, interactive cake, and 4 distinct memory card frames
- `js/config.js` — **All editable text, captions, photo paths, and music settings**
- `js/particles.js` — Night-sky starfield, sparkles, confetti, and floating hearts
- `js/main.js` — GSAP animations, spotlight parallax, typewriter letter, 3D tilt, interactive candles, music fade-in/out, and modals
- `assets/images/` — Your four photographs (`memory-1.jpg` to `memory-4.jpg`)
- `assets/audio/` — Local background music file (`birthday-music.wav`)

---

## How to Customize

### 1. Change the Birthday Person's Name & Nickname
Open **`js/config.js`** and edit `friendFullName` and `friendNickname`:

```js
friendFullName: "Suchitra",
friendNickname: "Suchi",
```

This automatically updates:
- The hero greeting & badge (`friendFullName`)
- The browser tab title

### 2. Edit the Personal Birthday Messages
In **`js/config.js`**, update:
- `letterBody` — The handwritten typewriter message
- `extraSurpriseMessage` — The hidden surprise modal message
- `closingMessage` & `closingSignature` — The final closing screen text
- `memories[i].caption` — Individual captions for each of the four memory frames

### 3. Replace the Photographs
Replace the image files inside **`assets/images/`** keeping the same filenames (`memory-1.jpg`, `memory-2.jpg`, `memory-3.jpg`, `memory-4.jpg`), **or** update the paths in **`js/config.js`**:
- `spotlightSection.photoPath` — Photo featured in the Starlight Spotlight section
- `memories` — The four gallery photos and their `objectPosition` framing

### 4. Replace the Background Music
1. Place your `.mp3`, `.wav`, or `.m4a` file inside **`assets/audio/`** (for example `assets/audio/our-song.mp3`).
2. Open **`js/config.js`** and update `music.src`:

```js
music: {
  src: "assets/audio/our-song.mp3",
  title: "Our Song",
  maxVolume: 0.55,
},
```

---

## Viewing Locally

You can open `index.html` directly in any modern browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
