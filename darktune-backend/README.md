# DarkTune backend starter

This is a small Node.js/Express service for DarkTune. It provides a health check and a secure URL-resolution endpoint, with an adapter boundary for platform integrations.

## Deploy with GitHub + Render

1. Create a new **public or private** GitHub repository named `darktune-backend`.
2. Upload the contents of this folder to the repository root (so `package.json` and `server.js` are at the root).
3. In Render, choose **New + → Web Service**, connect the repository, and deploy. Render can use the included `render.yaml`; otherwise set build command to `npm install`, start command to `npm start`, and health check path to `/health`.
4. In the Render environment settings, set `DARKTUNE_API_KEY` to a long random value. Keep it private.
5. Test `https://YOUR-SERVICE.onrender.com/health`; it should return `{ "ok": true, ... }`.

## API

`POST /api/resolve`

Header: `x-api-key: YOUR_SERVER_KEY`

JSON body:

```json
{ "url": "https://example.com/audio-page" }
```

A configured adapter should return JSON such as:

```json
{ "title": "Track title", "downloadUrl": "https://authorized-host.example/file.mp3", "mimeType": "audio/mpeg" }
```

If no permitted adapter is configured, the API returns HTTP 501. That is intentional: this starter does **not** pretend every social-media link can be downloaded.

## Important limitations and security

- A social-media page URL is not itself an audio file.
- This starter does not yet download from YouTube, Instagram, TikTok, Facebook, or SoundCloud. The SoundCloud adapter is an empty integration point.
- Add an adapter only where an official API or explicit rights/permission allows the requested download. Do not bypass DRM, private-content restrictions, authentication, or platform controls.
- Do not put `DARKTUNE_API_KEY` in a production APK. The shared-key header is suitable only for initial private testing; production should authenticate users and issue short-lived server-side tokens.
- The Android app should download the returned `downloadUrl` into its existing private music folder, then add it to its library.
