# Chrome Web Store listing: fill-in sheet

Everything below is ready to paste. Each block is exactly what the dashboard asks for, in order. Images are in this folder.

Dashboard: <https://chrome.google.com/webstore/devconsole>

---

## 1. Before you start

| Item | What to do |
| --- | --- |
| Developer account | One-time US$5 fee. If you have not paid it, the dashboard asks first. |
| Verified email | Click the link in the verification email. The address is shown on the listing. |
| Two-step verification | Turn on 2-Step Verification for the Google account. Chrome requires it to publish. |
| Publisher name | Shown publicly. Use your own name or a business name, for example `Corey Burns`. |
| Trader status | The dashboard asks this for EU rules. Pick **Trader** if you publish as a business or expect payment, and accept that your contact details are shown publicly. Pick **Non-trader** only if this is a personal project; EU users may not see the listing. |

---

## 2. Item details

### Name

Limit 75 characters. Use the same name as the manifest (`UAD Viewer`) so the store and the browser agree.

```
UAD Viewer
```

Optional longer title, if you want the formats in the name:

```
UAD Viewer: UAD 2.6 & 3.6 appraisal XML
```

### Summary

Limit 132 characters. This is the line under the name in search results.

```
Open, edit, compare and save UAD 2.6 and 3.6 appraisal XML in Chrome. Free, offline, and your files stay on your computer.
```

### Category

```
Productivity
```

### Language

```
English (United States)
```

### Description

Limit 16,000 characters. Unicode and emoji are allowed.

```
🏡 UAD Viewer opens UAD 2.6 and UAD 3.6 appraisal XML in Chrome, shows every mapped field in one clean form, and writes the file back without losing what it does not edit.

No account. No upload. No subscription.

✨ WHAT YOU CAN DO
▸ 📂 Open a report with a double-click — set Chrome as the default app for .xml files once, and every UAD appraisal opens in the viewer. Windows, macOS and Linux.
▸ 🖱️ Or click the toolbar icon and drop a file in.
▸ 📝 Read every mapped field, grouped by report section, with a search box.
▸ ✏️ Edit any field, including repeat rows: comparables, structures, defects, rent schedule and addenda.
▸ 🔍 Compare two files — click Compare, drop a second file, and see each mapped field whose value is different, side by side.
▸ 💾 Save as UAD 3.6 or UAD 2.6. Ctrl+S saves in the format you opened.
▸ 🖼️ View embedded photos and documents.
▸ 📄 Print, or save the report as a PDF.
▸ 🌙 Light and dark theme.

📄 FORMATS
• Opens UAD 3.6, UAD 2.6 and MISMO 3.3 to 3.5 XML.
• Saves to UAD 3.6 or UAD 2.6, whichever you pick.
• Unmapped fields and embedded documents stay in the file.
• UAD 2.6 forms: 1004, 1073, 1025, 1004C, 1004MC and 1004D.

🔒 YOUR DATA
The XML is read in the browser tab. The extension has no network code, no analytics and no accounts. Nothing is uploaded, and it works offline. Your files stay on your computer.

⚡ WHY I BUILT IT
Most appraisal software will not open a raw UAD file, and a reviewer who only needs to check one value should not install a full suite. UAD Viewer is a small, fast reader and light editor for the files appraisers already send.

🛠️ OPEN SOURCE
MIT licence. Source, issues and releases: github.com/Spuds0588/uad-viewer

❓ COMMON QUESTIONS
• "Is it really local?" Yes. Open DevTools, watch the Network tab: nothing leaves the tab.
• "Will it change my file?" It writes back only the fields it shows, and only when you click Save. You pick the target format.
• "Will it open my AMC's files?" If the file is UAD 2.6 or 3.6 XML, yes.
• "Does it need a subscription?" No. It is free and open source.

🏠 Make Chrome your default .xml app once, and appraisals open with a double-click from then on.
```

### Homepage URL

```
https://spuds0588.github.io/uad-viewer/
```

### Support URL

```
https://github.com/Spuds0588/uad-viewer/issues
```

### YouTube video

Optional. Leave empty. (Add a link here if you finish the demo video.)

---

## 3. Graphic assets

Upload from the `store/` folder. All sizes are exact.

| Slot | Size | File |
| --- | --- | --- |
| Store icon (required) | 128 × 128 PNG | `store/icon-128x128.png` |
| Screenshot 1: report open, light (required) | 1280 × 800 PNG | `store/screenshot-1-report.png` |
| Screenshot 2: compare two files | 1280 × 800 PNG | `store/screenshot-2-compare.png` |
| Screenshot 3: dark theme | 1280 × 800 PNG | `store/screenshot-3-dark.png` |
| Small promo tile (required) | 440 × 280 PNG | `store/promo-440x280.png` |
| Large promo tile (optional) | 920 × 680 PNG | `store/promo-920x680.png` |
| Marquee (optional) | 1400 × 560 PNG | `store/marquee-1400x560.png` |

The store takes up to 5 screenshots. These 3 are enough. Put the report screenshot first: it is the one people see.

---

## 4. Privacy practices

The dashboard asks these questions on its own tabs. Answers below match what the code does.

### Single purpose

```
UAD Viewer opens, reads, edits, saves and compares UAD appraisal XML files that are already on the user's computer.
```

### Permission justification: `tabs`

```
The toolbar button opens the viewer in a new tab. When Chrome opens a local .xml file as plain text, the worker moves that tab to the viewer page so the user sees the report instead. No other tab is opened or read.
```

### Permission justification: `webNavigation`

```
Chrome renders a local .xml file as raw source when the user opens it. The extension listens for top-level navigations to file:// .xml URLs and swaps that tab to the viewer. It reads the URL only, never the page content.
```

### Host permission justification: `file://*/*`

```
The appraisal file the user opens or drops is a local file, so the extension needs read access to file URLs. It reads only the .xml file the user chose. Chrome also requires the user to turn on "Allow access to file URLs" for this to work.
```

### Remote code

```
No. All code ships in the package. The extension loads no scripts from the network.
```

### Data usage

Answer **No** to every data type (personally identifiable information, health, financial, authentication, personal communications, location, web history, user activity, website content). Answer **No** to all three certifications: the extension does not sell data, does not use data for purposes unrelated to its single purpose, and does not use data to decide credit or lending.

### Privacy policy URL

```
https://spuds0588.github.io/uad-viewer/privacy.html
```

That page is in this repo as `privacy.html`.

---

## 5. Distribution

| Field | Value |
| --- | --- |
| Visibility | **Public** (or Unlisted if you want the link only for now) |
| Regions | All regions |
| Pricing | Free |

---

## 6. Notes for the reviewer

The extension has nothing to open without a file, so give the reviewer one. Paste this into the review notes box:

```
UAD Viewer reads UAD appraisal XML files.

Test file: https://raw.githubusercontent.com/Spuds0588/uad-viewer/main/samples/uad-3.6-example.xml

1. Install the extension. A welcome page opens.
2. Click the extension icon in the toolbar, then drag the test file onto the page. The report opens with 10 sections.
3. Type in any field, for example Lender, then click "Save UAD 3.6". A file is saved to Downloads.
4. Click "Compare", then pick the same test file again. The panel reports no differences.
5. The double-click route needs "Allow access to file URLs" turned on in the extension's Details page. It is off by default in Chrome, so the welcome page explains how to turn it on.

The extension has no network code. No data leaves the browser.
```

---

## 7. After you submit

- Review usually takes 1 to 3 business days. You get an email at the verified address.
- If it is rejected, the email names the policy. Most first rejections are about permission justification or the privacy policy. Fix the wording and resubmit.
- Once it is live, put the store link in `README.md` and in the site's install section, and replace "Load unpacked" with the store button.
- Later uploads: bump `version` in `extension/manifest.json`, zip the contents of the `extension` folder so `manifest.json` sits at the top of the ZIP, upload the ZIP in the dashboard. Do not upload the CRX: the store builds it and signs it with their key.
