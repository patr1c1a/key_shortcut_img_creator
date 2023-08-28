# Shortcut Key Image Creator

A very simple static website for creating keyboard shortcut images for tutorials and documentation.

Everything runs entirely in the browser with no backend.

## Features

- Auto-detect shortcut keys as the user presses them
- Manual shortcut entry
- Theme switching
- Font selection
- Windows/mac display styles
- Optional `+` separator between keys
- Adjustable color for the `+` separator
- Adjustable image size
- Multiple CSS-based key-cap styles
- Transparent PNG export

## Use cases

- Tutorial creators and educators who need to add clear shortcut images to YouTube videos, online courses, blog posts, or documentation.
- Technical writers and documentation teams who want to insert consistent shortcut keys in READMEs, Notion pages, Confluence, or product docs.
- Software developers that create visuals for their own project's documentation, release notes, or feature announcements.
- UI/UX designers showing keyboard interactions in design handoffs, prototypes, or style guides.
- Content creators (bloggers, streamers, course makers) that make shortcut graphics for software tutorials.
- Internal company wikis and training materials.
- Accessibility and inclusion: these shortcuts provide visual representations of keyboard navigation for users who prefer or require non-mouse interaction.
- Social media posts that include shortcut images when explaining tips and tricks.
- Presentation slides (PowerPoint, Keynote, Google Slides) for talks and workshops.

## Project structure

- `index.html`: Main page structure and controls
- `styles.css`: Layout, theme variables, and key-cap styling
- `app.js`: Small interactive behaviors and application state

## Running locally

Because this is a static site, you can open `index.html` directly in a browser.

If you prefer a local server, you can use any simple static server, for example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Manual test suite

Run these tests after every code change (or before releasing a new version).

### Test: initial load / default state

1. Open index.html in a modern browser (Chrome/Edge/Firefox/Safari).
2. Confirm:
    - Preview shows Ctrl + Shift + P
    - Preview label reads "Preview (Auto Detect)".
    - "Auto Detect" button is active.
    - Platform select = "Windows / Linux".
    - Theme = "Light".
    - Font = "Manrope".
    - "Show + between keys" is checked.
    - Separator color slider is visible.
    - Key cap style = "Soft".
    - Size slider = 100% and output shows "100%".
    - No console errors.

### Test: mode switching

1. Click Manual button.
    - "Auto Detect" panel hides, "Manual" panel appears.
    - Preview label changes to "Preview (Manual)".
    - Manual input field becomes enabled.
    - Preview becomes empty (or shows whatever was already typed; should be empty on fresh load).
2. Click Auto Detect button again.
    - Preview returns to Ctrl + Shift + P.
    - Label returns to "Preview (Auto Detect)".
3. Go back to Manual mode and type Ctrl+Shift+K into the "manual shortcut" field while still in Manual mode.
    - Preview instantly updates to Ctrl + Shift + K (with current styling).

### Test: auto detect mode, core keyboard capture

1. Select "Auto Detect" capture mode (leave default "Windows / Linux" platform style selected).
2. Press Ctrl
    - Preview shows Ctrl.
3. Press Shift.
    - Preview becomes Ctrl + Shift.
4. Press P.
    - Preview becomes Ctrl + Shift + P.
5. Press A (regular key).
    - Preview becomes A (replaces everything).
6. Press Escape
    - Preview clears completely (empty state message appears).
7. Press any key while focused in an input/select (e.g. click the font dropdown first).
    - Nothing should happen in the preview (keyboard capture is disabled).

### Test: auto detect, modifier and special key logic

1. Press AltGr
    - Preview shows only AltGr (it clears previous keys).
2. Press Ctrl then Alt then AltGr.
    - Preview shows only AltGr (special AltGr handling).
3. Press Win (or Meta) (leave default "Windows / Linux" platform style selected).
    - Shows as "Win".
4. Press Backspace
    - Shows "Backspace".
5. Press Delete.
    - Shows "Backspace + Delete".
6. Press arrow keys.
    - Shows Up / Down / Left / Right.
7. Press Space
    - Shows "Space".
8. Press a dead-key (e.g. ^ on many keyboards).
    - Shows accent (or the correct dead-key symbol).
9. Hold a key (repeat).
    - Preview should not change (repeat is ignored).

### Test: platform styles (Windows / macOS)

1. Set Platform = Windows / Linux.
2. Press Ctrl, Alt, Win, Shift, Enter, Backspace, Delete.
    - Preview shows keys as "Ctrl", "Alt", "Win", "Shift", "Enter", "Backspace", "Delete".
3. Change to macOS (Text) and press the same keys.
    - Same keys now show "Control", "Option", "Command", "Shift", "Enter", "Backspace", "Delete".
4. Change to macOS (Symbols).
    - keys become symbols:
        - Ctrl: ⌃
        - Option: ⌥
        - Command: ⌘
        - Shift: ⇧
        - Backspace: ⌫
        - Delete: ⌦
5. Switch back to Windows.
    - Symbols disappear and text labels return.

### Test: display options

**Theme:**

1. Switch to Dark theme.
    - Preview keycaps change to dark colors.
2. Switch back to Light.
    - Preview keycaps return to light colors.

**Font:**

1. Change font to "Merryweather".
    - Preview text updates instantly.
2. Try "Varela Round", "Fira Sans", etc.
    - All 12 fonts must render without fallback.

**Show + between keys:**

1. Uncheck (make sure there are multiple keys being displayed in the preview).
    - Preview removes all "+" signs.
    - Separator color slider hides.
2. Check again
    - "+" signs reappear between keys.
    - Separator color slider reappears when checked.

**Separator Color:**

1. Move slider from 0 to 100 while "+" is visible.
    - Preview "+" color changes from black to gray to white (or dark/light depending on theme).
2. Export as PNG.
    - Exported image respects the selected color.

### Test: key cap styling

1. Set Cap Style = Soft (default).
    - Keys have gradient + shadow + highlight/inset.
2. Switch theme.
    - Key color changes but they retain their gradient, shadow and highlight/inset.
3. Change Cap Style to Flat.
   - Flat fill, no gradient, simpler border.
4. 2. Switch theme.
    - Key color changes but they retain their gradient, shadow and highlight/inset.
5. Change Cap Style to Outline.
    - Only border, no fill (text color adjusts automatically).
6. Switch theme.
    - Key color changes but they retain their gradient, shadow and highlight/inset.

### Test: size adjustment

1. Drag Image Size slider to 50%.
    - Preview content scales smoothly and stays centered inside the preview box.
    - The shortcut becomes smaller.
2. Drag slider to 150%.
    - Preview content becomes larger (but never overflows the preview area).
3. Set size to 100% again.
    - Preview returns to original scale.

### Test: export transparent PNG

1. With default Ctrl + Shift + P (or any shortcut you built), click Export Transparent PNG.
    - File "shortcut.png" downloads.
2. Open the downloaded image.
    - Background is fully transparent.
    - All colors, font, keycap style, "+" color, and platform symbols match the live preview.
    - Text is sharp.
3. Change Image Size to 150% and export again, then open the image.
    - No clipping or cut-off keys even at 150% size.

**Test export in:**

- Dark theme + Outline style
- macOS Symbols + Soft style
- No "+" separator
- Separator color at extreme values (0 and 100)

### Test: language switcher

1. Open index.html in a modern browser.
2. Change Language to Spanish.
    - Page title, headings, control labels, preview label, button text, footer text, placeholders, and accessibility labels update to Spanish.
    - Existing shortcut preview remains unchanged.
    - All controls keep their current values.
3. Change Language back to English.
    - The same text returns to English.
    - Shortcut preview, selected style, theme, font, platform, separator setting, and size remain unchanged.

### Test: browser locale detection

1. Set the browser's preferred language to Spanish, or temporarily override `navigator.language` / `navigator.languages` in browser dev tools before loading the page.
    - The page loads in Spanish by default.
    - The Language selector shows Spanish as the selected language.
2. Set the browser's preferred language to a non-supported locale and reload.
    - The page loads in English by default.
    - The Language selector shows English.

### Test: edge cases and robustness

**Manual mode with weird input:**

1. In manual mode, type "Ctrl +   Shift + P" (extra spaces).
    - Preview shows "Ctrl + Shift + P" (no spaces).
2. Type ctrl+shift+p (lowercase)
    - Preview shows "Ctrl + Shift + P" (no spaces).
3. Type just A
    - Preview shows just a single key ("A").
4. Delete Manual Shortcut textbox contents.
    - Preview is empty.

**Very long shortcut (Auto or Manual):**

1. In manual mode, enter "Ctrl + Shift + Alt + Win + A"
    - Preview handles it gracefully (no overflow).
2. Export image as PNG.
    - No clipping or cut-off keys.

**Empty state:**

1. Clear with Escape (auto detect mode) or delete everything in field (manual mode)
    - "Press keys…" or "Type a shortcut…" message appears in preview.

**Other edge cases:**

- Resize browser window while preview is scaled (make sure there are keys in the preview).
  - Preview stays correctly fitted.
- Refresh page
  - All settings return to defaults (auto detect mode, light theme, Manrope font, Soft key caps, 100% size).
- Open in Incognito / different browser.
  - Same behavior.

## Bug reports

Bugs can be reported on the Github repository, using the `bug_report.md` template.
