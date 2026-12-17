# UAD Viewer

A Chrome extension that opens, reads and edits UAD 2.6 and UAD 3.6 appraisal XML files. It shows the report in
sections, lets you edit every mapped field, shows embedded Base64 photos and documents, and saves back to UAD 2.6 or
UAD 3.6 in one click.

Free and open source under the MIT license. Files are read in the browser tab and never uploaded.

## Open a UAD file

UAD 2.6 and 3.6 files are XML. There are two ways to open one in the viewer.

**1. Double-click the file.** This is the usual way. Make Chrome the default app for `.xml` files once, then a
double-click on any UAD file opens the report in UAD Viewer.

Settings shortcuts:

- Windows: <ms-settings:defaultapps>
- Linux (KDE Plasma): <systemsettings://kcm_filetypes>
- macOS: no settings link. Right-click the file, Get Info, Open with, Google Chrome, Change All.
- Chrome: `chrome://extensions/?id=` plus the extension ID opens the UAD Viewer settings.

**2. Click the extension icon and drop the file in.** Pin UAD Viewer to the toolbar, click the icon, then drag a
`.xml` file onto the page, or click the drop zone and pick one. Use this when you do not want Chrome to open every
XML file.

## Features

- Opens with a double-click when Chrome is the default app for `.xml` files.
- Click the toolbar icon to open the viewer, then drop a file in.
- Open UAD 3.6, UAD 2.6 and MISMO 3.3–3.5 appraisal XML.
- Ten numbered sections in report order, with a field search.
- Edit mapped fields. Unmapped fields are kept and written back on save.
- View, open and save embedded photos and documents (Base64).
- One-click save as UAD 3.6 or UAD 2.6. Ctrl+S saves in the open file's format.
- Compare two files: with a report open, click Compare, drop a second file, and see every mapped field that differs.
- Export the report as a PDF through the Chrome print dialog.
- Dark mode that follows the system theme, with a manual switch.

## Install

Install it from the Chrome Web Store:
<https://chromewebstore.google.com/detail/uad-viewer/hlkioglfgemodcjiaakdncohpeokkfck>

1. Click **Add to Chrome**.
2. Open the extension's **Details** page and turn on **Allow access to file URLs**. The double-click way needs this.
3. Make Chrome the default app for `.xml` files, so a double-click opens the viewer.

The welcome page that opens after install repeats steps 2 and 3 for Windows, macOS and Linux.

You can also load the unpacked extension from this repository:

1. Download this repository (Code → Download ZIP) and unpack it, or run `git clone`.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension` folder inside the project folder. That folder holds `manifest.json`.
4. On the extension card, open **Details** and turn on **Allow access to file URLs**.
5. Make Chrome the default app for `.xml` files, so a double-click opens the viewer.

## Use

Double-click a UAD `.xml` file, or click the toolbar icon and drag a file onto the page.
Edits stay in memory until you press **Save UAD 3.6** or **Save UAD 2.6**.

A sample output is in [`screenshots/demo-report.pdf`](screenshots/demo-report.pdf).

## Project layout

| File | Purpose |
| --- | --- |
| `extension/` | Everything that ships to Chrome. This is the folder to load unpacked and to zip for the store |
| `extension/manifest.json` | MV3 manifest, permissions and icons |
| `extension/background.js` | Moves a local `.xml` file into the viewer, and opens the viewer from the toolbar |
| `extension/viewer.html`, `extension/viewer.css`, `extension/app.js` | The report viewer |
| `extension/theme.js` | Applies the saved light or dark theme before the first paint |
| `extension/fields.js` | Section and field map for the canonical UAD record |
| `extension/welcome.html`, `extension/welcome.css`, `extension/welcome.js` | First-run setup page |
| `extension/vendor/uad.iife.js` | Bundled UAD.js library (MIT) that reads and writes the XML |
| `extension/icons/` | Logo source and PNG icons |
| `index.html`, `site.css` | Marketing and help page (GitHub Pages) |
| `screenshots/` | Images used by the site |
| `samples/` | Example UAD 3.6 file for reviewers |
| `store/` | Store listing text and images |

The viewer edits the UAD.js canonical record and lets the library write the XML, so no XML is built by hand.

## Development

There is no build step and no dependencies. Edit the files and reload the extension in `chrome://extensions`.

To view the pages without the extension, serve the folder and open it:

```sh
python3 -m http.server 9411 --bind 127.0.0.1
```

Then open <http://127.0.0.1:9411/>, or <http://127.0.0.1:9411/extension/viewer.html> for the viewer on its own.

## License

MIT. See [LICENSE](LICENSE).

Not affiliated with Fannie Mae, Freddie Mac or MISMO.
