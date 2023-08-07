# Shortcut Key Image Creator

A very simple static website for creating keyboard shortcut images for tutorials and documentation.

Everything runs entirely in the browser with no backend.

## Planned Features

- Auto-detect shortcut keys as the user presses them
- Manual shortcut entry
- Theme switching
- Font selection
- Windows/mac display styles
- Optional `+` separator between keys
- Adjustable color for the `+` separator.
- Adjustable image size
- Multiple CSS-based key-cap styles
- Transparent PNG export

## Project Structure

- `index.html`: Main page structure and controls
- `styles.css`: Layout, theme variables, and key-cap styling
- `app.js`: Small interactive behaviors and application state

## Running Locally

Because this is a static site, you can open `index.html` directly in a browser.

If you prefer a local server, you can use any simple static server, for example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Bug reports

Bugs can be reported on the Github repository, using the `bug_report.md` template.
