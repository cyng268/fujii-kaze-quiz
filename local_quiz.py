"""Serve the quiz and the selected music library on this Mac's loopback interface."""

from contextlib import nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import webbrowser

APP = Path(__file__).resolve().parent / "dist"
LIBRARY = Path.home() / "Downloads" / "Fujii kaze music"


def prepare(root, library):
    # This local view is outside the distributable site. Audio stays in the source folder.
    for asset in APP.iterdir():
        if asset.name != "recordings.json":
            (root / asset.name).symlink_to(asset)
    media = root / "music"
    media.mkdir()
    entries = []
    for path in sorted(library.rglob("*")):
        if path.suffix.lower() != ".mp3" or not path.is_file() or not path.resolve().is_relative_to(library.resolve()):
            continue
        name = f"{len(entries) + 1}.mp3"
        (media / name).symlink_to(path.resolve())
        entries.append({"name": path.stem, "url": f"./music/{name}"})
    (root / "recordings.json").write_text(json.dumps({"localFiles": entries}), encoding="utf-8")
    return len(entries)


def main():
    use_downloads = LIBRARY.is_dir()
    with (TemporaryDirectory(prefix="kaze-quiz-") if use_downloads else nullcontext(APP)) as root:
        if use_downloads:
            count = prepare(Path(root), LIBRARY)
            print(f"ローカルMP3: {count}件", flush=True)
        handler = partial(SimpleHTTPRequestHandler, directory=root)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            address = f"http://127.0.0.1:{server.server_port}/"
            print(f"藤井風 曲当てクイズ　{address}\n終了するには Control+C を押してください。", flush=True)
            webbrowser.open(address)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
