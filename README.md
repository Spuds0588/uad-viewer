# UAD Viewer

A Chrome extension that opens, reads and edits UAD 2.6 and UAD 3.6 appraisal XML files. It shows the report in
sections, lets you edit every mapped field, shows embedded Base64 photos and documents, and saves back to UAD 2.6 or
UAD 3.6 in one click.

Free and open source under the MIT license. Files are read in the browser tab and never uploaded.

## Features

- Open UAD 3.6, UAD 2.6 and MISMO 3.3–3.5 appraisal XML.
- Ten numbered sections in report order, with a field search.
- Edit mapped fields. Unmapped fields are kept and written back on save.
- View, open and save embedded photos and documents (Base64).
- One-click save as UAD 3.6 or UAD 2.6. Ctrl+S saves in the open file's format.
- Export the report as a PDF through the Chrome print dialog.
- Dark mode that follows the system theme, with a manual switch.
- Catches local `.xml` files when Chrome is the default app for them.

## Install

The Chrome Web Store listing is not live yet. Load the unpacked extension:

1. Download this repository (Code → Download ZIP) and unpack it, or run `git clone`.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the project folder.
4. On the extension card, open **Details** and turn on **Allow access to file URLs**.
5. Optional: set Chrome as the default app for `.xml` files, so a double-click opens the viewer.

The welcome page that opens after install repeats steps 4 and 5 for each operating system.

## Use

Open `viewer.html` from the toolbar button, drag a `.xml` file onto the page, or click the drop zone to pick one.
Edits stay in memory until you press **Save UAD 3.6** or **Save UAD 2.6**.

A sample output is in [`screenshots/demo-report.pdf`](screenshots/demo-report.pdf).

## Project layout

| File | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest, permissions and icons |
| `background.js` | Opens the viewer and catches local `.xml` navigation |
| `viewer.html`, `viewer.css`, `app.js` | The report viewer |
| `fields.js` | Section and field map for the canonical UAD record |
| `welcome.html`, `welcome.css`, `welcome.js` | First-run setup page |
| `index.html`, `site.css` | Marketing and help page (GitHub Pages) |
| `vendor/uad.iife.js` | Bundled UAD.js library (MIT) that reads and writes the XML |
| `icons/` | Logo source and PNG icons |
| `screenshots/` | Images used by the site |

The viewer edits the UAD.js canonical record and lets the library write the XML, so no XML is built by hand.

## Development

There is no build step and no dependencies. Edit the files and reload the extension in `chrome://extensions`.

To view the pages without the extension, serve the folder and open it:

```sh
python3 -m http.server 9411 --bind 127.0.0.1
```

Then open <http://127.0.0.1:9411/>.

## License

MIT. See [LICENSE](LICENSE).

Not affiliated with Fannie Mae, Freddie Mac or MISMO.
