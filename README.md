# Reel Forge

A browser-based short-form video idea, hook, shot-list, and AI video prompt generator.

## Features
- **Built-in templates & genres:** Generates multi-shot concepts across formats like myths, POV stories, lists, comparisons, comedy, romance, horror, mystery, sci-fi, action, and product ads.
- **Link & text inspiration:** Fetches basic metadata/text from URLs (including YouTube oEmbed) or lets you paste text to brainstorm original angles.
- **AI & manual bridge modes:** Supports Gemini (including optional Google Search grounding), OpenAI-compatible chat endpoints, or copying/pasting prompts manually into an external AI chat.
- **Prompt & script exports:** Copy individual AI prompts, shot prompts + voiceovers, full ideas, or voiceover scripts.

## Setup
1. Clone or download the repository.
2. Open `index.html` in a browser (or serve it with any static web server).
3. *(Optional)* Configure `RF_CONFIG` at the top of `reel-forge-script.js`:
   - `proxy`: Recommended Cloudflare Worker / backend endpoint URL.
   - `key`: Gemini API key for quick local/referrer-restricted testing (avoid committing real keys to public repos).
   - `limit`: Daily per-visitor AI run cap stored in `localStorage`.

## Note on Reference Images
Uploaded reference images are previewed locally in the browser via `FileReader` and are not uploaded by this script; attach your reference image directly inside your target video generation tool.
