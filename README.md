# J216 Thesis Website

One-page site for the J216 Multimedia Capstone. It started from the
Collaboration Over Contradiction site's design; all of that organization's
text and branding has been replaced with lorem ipsum placeholder copy.

It's plain HTML, CSS and JavaScript, so there's no build step and nothing to install.

## Previewing it

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173 in a real browser (VS Code's preview can't play the H.264 videos).

## Where things live

| File | What it is |
| --- | --- |
| `index.html` | The page: full-screen video hero, rotating statement, video, text section, stacking cards |
| `assets/css/styles.css` | All styling. Colors and fonts are in `:root` at the top. |
| `assets/js/main.js` | Shared header + footer (`SITE_NAME` sets the name in both), scroll effects |
| `assets/img/` | Images |
| `assets/video/` | Self-hosted MP4s (not in git: too large) |

### Changing the hero video

Replace `assets/video/arms-down.mp4` (and the still frame `assets/img/arms-down-poster.jpg`
that shows while it loads). It plays muted on a loop, so strip the audio and keep it small:

```bash
ffmpeg -i input.mp4 -an -c:v libx264 -crf 25 -pix_fmt yuv420p -movflags +faststart assets/video/arms-down.mp4
```

## Notes

- The site respects "reduce motion" settings: the animations turn off for visitors who ask for that.
