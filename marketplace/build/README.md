# Rendering the listing assets and the preview video

```
node marketplace/build/scan-samples.mjs          # real scan of the two samples on live deps.dev → data.js
python3 marketplace/build/render.py marketplace/assets     # logo, banner, 1840×900 screenshots, 580×330 crops
python3 marketplace/build/video.py video/sunset-radar-preview.mp4   # needs: pip install imageio-ffmpeg playwright
python3 marketplace/build/check_listing.py marketplace/LISTING.md   # character limits
```
`app.html` is a static replica of `src/frontend/index.jsx` (neutral frame, no Atlassian logos). Task keys (PAY-12…)
in the "created" messages are illustrative; every risk, reason, date and successor comes from the real engine.
