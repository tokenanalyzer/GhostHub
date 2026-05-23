# GhostHub — Logo Placement

Drop your official logo file here:

  artifacts/ghosthub/public/assets/branding/logo.PNG

Requirements:
- File name: logo.PNG (exact — uppercase .PNG extension)
- Format: PNG with transparency preferred, any aspect ratio
- No code changes needed — the app picks it up immediately on refresh

The logo will appear automatically in:
  - Desktop sidebar gradient header (white/inverted rendering)
  - Mobile sticky header (white/inverted rendering)
  - Mobile navigation drawer (full color)
  - About page (full color, large)

If the file is missing, the app shows a GH gradient placeholder and displays
this path so you know exactly where to place the file.

For the PWA/Android home screen icon, add a 512x512 PNG here and register it
in public/manifest.json (see ANDROID_PACKAGING.md for details).
