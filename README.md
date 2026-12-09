# 藤井風 曲当てクイズ

A Japanese-language song quiz that starts with a random 0.1-second clip. Each game draws up to 20 songs. After the reveal, replay a clue at any of the seven lengths or listen to the rest of the song.

## Publish on GitHub Pages

1. Push this repository to the `main` branch of your GitHub repository.
2. In **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.
3. If the first push happened before Pages was enabled, open **Actions → Deploy quiz to GitHub Pages → Run workflow** on `main`.
4. Open the site URL shown in the successful deployment. Visitors tap the gold play button for the first clue.

The workflow publishes `dist/`. That directory includes 38 complete recordings. Anyone who has access to the published site can download them. Publish recordings for which you have permission to distribute the music and audio files.

## Run locally

To preview exactly what GitHub Pages will serve, run this from the project directory and open <http://localhost:8000>.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

On macOS, **Play Fujii Kaze Quiz.command** also opens the game. It scans `~/Downloads/Fujii kaze music/` when that folder exists, and uses the bundled library otherwise.

## Project layout

- `dist/` contains the static application and its Japanese interface.
- `dist/audio/` holds the MP3s, named by song ID. Each published track has a relative URL in `dist/recordings.json`. For a new recording, use its ID from `dist/catalog.mjs` as the manifest entry’s `name`.
- `dist/practice/` contains the three practice recordings.
- `test/` contains tests. Run them with `node --test`.
- `.github/workflows/pages.yml` deploys the site when you push to `main`.
