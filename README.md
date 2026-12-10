# Scrappie Reel

A dark, editorial one-page Hugo theme for small video studios, filmmakers and editors. Big serif type, a full-bleed hero video, a numbered film grid with hover trailers, and a proper full-screen player.

Built to stay small: plain CSS, a few kilobytes of vanilla JS, no Node, no SCSS, no Hugo Extended.

## Features

- **Hero video** background loop, with an optional panning image mosaic for mobile / Low Power Mode / `prefers-reduced-motion`
- **Film grid**: numbered tiles, optional client label, silent hover trailers on pointer devices, AVIF stills with JPEG fallback, optional hover panel
- **Category reels**: optional unlinked, unindexed per-category pages (`/cars/`) with their own grid and player
- **Logo garden**: optional looping client-logo marquee with hover captions; pauses on hover, static wrapped row under `prefers-reduced-motion`
- **Player** built on native `<dialog>`: Vimeo, YouTube (privacy-enhanced), plain MP4, or self-hosted **HLS** via vendored [Video.js](https://videojs.com/) (loaded only when needed). Previous/next, deep links (`/#film-<slug>`), Escape to close
- **Mobile menu** on the native Popover API
- **Social icons** (Instagram, Bluesky, TikTok, X, LinkedIn, Vimeo) as inline SVG, no icon font or third-party requests; in the hero, footer or contact section
- **Contact reveal**: optional Cloudflare Turnstile check before phone + email load, so they never sit in the HTML
- **Brand tokens** (colors, fonts) set from config, no CSS edits needed
- **Accessible by default**: one `h1`, skip link, real links and buttons, visible focus, reduced-motion support, 44px touch targets
- **i18n** for every UI string (`i18n/en.toml`)

## Requirements

- Hugo **0.128+** (standard edition is fine; tested on 0.166)
- Evergreen browsers: Chrome/Edge 114+, Safari 17+, Firefox 125+ (uses `<dialog>`, `popover` and `color-mix()`)

## Install

As a git submodule:

```sh
git submodule add https://github.com/storydivision/scrappie-reel.git themes/scrappie-reel
```

```yaml
# hugo.yaml
theme: scrappie-reel
```

Or as a Hugo Module:

```yaml
module:
  imports:
    - path: github.com/storydivision/scrappie-reel
```

## Configure

```yaml
title: "Studio Name | Video production"
params:
  name: "Studio Name"                    # logo alt text, footer, page titles
  logo: /images/logo.png                 # light logo on dark; falls back to the name as text
  description: "Small-crew video production for brands with a story to tell."
  email: "hello@example.com"             # shown in Contact; obfuscated in the HTML
  instagram: "handle"                    # also: bluesky (full handle, e.g. name.bsky.social), tiktok, twitter, linkedin, vimeo
  ctaLabel: "Start a project"            # nav button, links to #contact
  customCSS: true                        # optional: load your assets/css/custom.css after the theme CSS (see Customize)
  inlineCSS: true                        # optional: inline theme + custom CSS in <style>, no render-blocking <link> (v0.1.17+; default off)

  brand:
    colorGround: "#0B0C14"               # page background
    colorText: "#F3F1EA"
    colorMuted: "#9A9CAE"
    colorAccent: "#FFAA01"               # used sparingly: dots, underlines, play button
    fontDisplay: "Instrument Serif"
    fontBody: "Instrument Sans"
    # fontGoogleUrl: "https://fonts.googleapis.com/css2?family=..."
    heroMosaicUrl: /images/hero-mosaic.webp   # optional mobile/reduced-motion fallback

  hero:
    eyebrow: "Studio Name · Video makers"
    headline: "Small on<br>purpose"      # HTML allowed; an accent-colored "." is appended
    video: videos/hero.mp4               # muted background loop (desktop)
    poster: images/hero.jpg              # optional
    reel: /gallery/showreel              # optional: hero button opens this film
    homeLink: true                       # optional: headline links to / (v0.1.16+)
    reelLabel: "Watch the reel"
    socials: true                        # optional: social icons beside the description

  contact:
    reveal:                              # optional: "Let's make something" becomes a button; phone + email load after a Cloudflare Turnstile check
      siteKey: "0x..."                   # Turnstile site key (public)
      endpoint: /api/contact             # POST { token } -> { phone, email }; you provide it (e.g. a Cloudflare Pages Function)
      # label: "Phone + email"

  footer:
    socials: true                        # optional: social icons in the footer row (instead of the contact section)

  work:
    intro: "A short list, on purpose."   # optional; eyebrow / heading also settable
    sizes: "(min-width: 64em) calc((83.4vw - 64px) / 3), (min-width: 48em) calc((83.4vw - 48px) / 2), 83.4vw"  # optional <img sizes> fallback if your CSS changes the grid; see Films
    hoverPanel: true                     # optional: tinted rounded panel behind a film's still + title on hover/focus (v0.1.18+; default off)

  logos:                                 # optional section: scrolling client logos
    items:
      - { name: "Client", image: /images/logos/client.svg }
    # eyebrow, heading (HTML ok), duration ("60s") also settable
    # Logos are forced solid white by a CSS filter, so use TRANSPARENT PNG/SVG only;
    # an opaque background renders as a white block. `name` is the hover caption + alt text.
    # Each logo's own aspect ratio sets its width at a fixed 40px height (32px on mobile), so pad
    # or scale small/wide marks in the file to balance optical weight. Items repeat until the loop fills.

  formats:                               # optional section
    items:
      - { title: "Short film",   spec: "16:9 · YouTube, web", ratio: "16x9", image: /images/wide.jpg }
      - { title: "Vertical cut", spec: "9:16 · Social",       ratio: "9x16", image: /images/tall.jpg }
      - { title: "Quick clips",  spec: "1:1 · Feeds",         ratio: "1x1",  image: /images/square.jpg }
      # ratio: 16x9 | 9x16 | 1x1 | 4x5

menu:
  main:
    - { name: Work, url: /#work, weight: 1 }
    - { name: About, url: /#about, weight: 2 }
    - { name: Contact, url: /#contact, weight: 3 }
```

Favicons (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`, `site.webmanifest`) are read from your site's `static/` folder.

## Content

### Films: `content/gallery/<slug>.md`

```sh
hugo new gallery/my-film.md
```

```toml
+++
title = "Clean Water"
client = "NRDC"                          # optional, shown beside the title
clientLink = "https://www.instagram.com/nrdc_org/"  # optional (v0.1.19+): icon after the client name in the player, opens in a new tab
date = 2026-01-15                        # grid order: oldest first
image = "gallery/my-film.jpg"            # under static/images/
alt = "Two kids at a water pump"
video = "https://vimeo.com/123456789"
+++
Optional notes, shown under the player.
```

`clientLink` needs `client`. The icon comes from the link's site: Instagram, TikTok, Bluesky, X, LinkedIn or Vimeo get their logo, any other site gets an arrow. Shown in the player only, not on the grid.

`video` accepts:

| Source | Example |
| --- | --- |
| Vimeo | `https://vimeo.com/123456789` |
| YouTube | `https://youtu.be/dQw4w9WgXcQ` (embedded via youtube-nocookie.com) |
| MP4 | `https://cdn.example.com/film.mp4` |
| HLS | `https://cdn.example.com/film/master.m3u8`, plus optional `videoFallback = ".../film.mp4"` |

**Still spec:** 1280×720 (16:9), sRGB, metadata stripped, JPEG q80 progressive 4:2:0 (~70 KB). It is the grid fallback and the player poster.

**AVIF stills (optional, recommended):** next to `my-film.jpg`, add `my-film.avif` (1280 wide) and `my-film-640.avif` (640 wide), AVIF q60 (~30 KB and ~13 KB). When `my-film.avif` exists, the grid serves a `<picture>` with both widths and the browser picks one. With ImageMagick:

```sh
magick src.png -colorspace sRGB -resize 1280x720^ -gravity center -extent 1280x720 -strip base.png
magick base.png -sampling-factor 4:2:0 -interlace JPEG -quality 80 my-film.jpg
magick base.png -quality 60 -define heic:speed=2 my-film.avif
magick base.png -resize 640x -quality 60 -define heic:speed=2 my-film-640.avif
```

The first three tiles load eagerly (the first with `fetchpriority="high"`); the rest are lazy with `sizes="auto, …"`. Browsers without `sizes="auto"` use `params.work.sizes` (default `(min-width: 48em) calc((83.4vw - 48px) / 2), 83.4vw`: the theme's 2-column grid, where 83.4vw = viewport minus the 8.3vw gutters); set it if your CSS changes the grid columns.

**Hover panel (optional, v0.1.18+):** `params.work.hoverPanel: true` puts a tinted, rounded panel behind a film's still and title on hover and keyboard focus (like YouTube's cards). Default tint is 7% of `colorText` over the ground. It extends 12px past the tile without moving anything, so keep the grid gaps at 24px or more if your CSS changes them. Change the look in `custom.css`:

```css
.work-grid--panel .tile:hover, .work-grid--panel .tile:focus-visible { background: color-mix(in srgb, var(--text) 10%, transparent); }
.work-grid--panel .tile { border-radius: 16px; }
```

**Hover trailer (optional):** put a short muted clip next to the still, with the same name and a `.mp4` extension (`static/images/gallery/my-film.mp4`).

Each film's own URL (`/gallery/my-film/`) redirects to `/#film-my-film`, which opens the player. These redirect URLs are left out of `sitemap.xml` so search engines index only the home page.

**Category reels (optional, v0.1.15+):** give films `categories = ["cars", "comedy"]`. Term pages show the home page with only that category's films in the grid and player (prev/next stay inside the category). To publish them at `/cars/` as unlinked, unindexed reels you send by hand:

```yaml
disableKinds: [taxonomy]   # no /categories/ index
permalinks:
  term:
    categories: /:slug/
outputs:
  term: [html]
cascade:
  - target: { kind: term }
    params: { noindex: true }   # <meta name="robots" content="noindex">; any page can set params.noindex
    sitemap: { disable: true }
```

Or set `disableKinds: [taxonomy, term]` to keep categories as data only.

### About: `content/about.md`

The first paragraph becomes the large statement. A bullet list becomes numbered principles:

```markdown
---
title: About
build: { render: never, list: never }
---

We're small on purpose. No bloated production, no wasted time.

More about how you work…

- **Lean + capable.** A small team and just enough gear to move fast.
- **Built to flex.** Same story, shaped for wherever it needs to live.
```

### Contact: `content/contact.md` (optional)

Its body renders as intro copy under the Contact heading. Its title becomes the section eyebrow unless `params.contact.eyebrow` is set.

```markdown
---
title: Contact
build: { render: never, list: never }
---

Got a project? Tell us about it.
```

## Customize

1. **Config first:** colors, fonts, copy and sections all come from `params`.
2. **Extra CSS:** set `params.customCSS: true` and add `assets/css/custom.css` to your site. It loads after the theme's CSS.
   **Example, rounded tile corners** (theme default 2px): `.tile-media { border-radius: 6px; }`. The player frame (`.player-frame`) is separate; round it too or leave it square.
   **Inline CSS (optional, v0.1.17+):** set `params.inlineCSS: true` to put the theme CSS (and `custom.css`) in a `<style>` tag instead of `<link>`s. Removes the render-blocking stylesheet requests (~5 KB gzipped, re-sent on every page instead of cached). Keep `url()` paths in `custom.css` absolute when inlining.
3. **Self-host fonts:** override `layouts/partials/fonts.html` in your site with your own `@font-face` rules.
4. **Translate:** copy `i18n/en.toml` into your site's `i18n/<lang>.toml`.

Check contrast when changing colors: the accent is meant for small marks on the dark ground, not body text.

## Changelog

New options are opt-in: upgrading never changes a site that doesn't set them.

- **v0.1.23** `clientLink` icon sized to the client name's cap height.
- **v0.1.22** `clientLink` icon optically on the baseline (1px lower; taller fallback arrow).
- **v0.1.21** `clientLink` icon sits on the client name's baseline.
- **v0.1.20** Player opens with focus on Close (`autofocus`), not the first link in the bar.
- **v0.1.19** `clientLink` front matter: platform icon after the client name in the player.
- **v0.1.18** `params.work.hoverPanel`: tinted rounded panel behind a tile on hover/focus. Grid stills keep their rounded corners in Safari during the hover zoom.
- **v0.1.17** `params.inlineCSS`: inline the theme + custom CSS.
- **v0.1.16** `params.hero.homeLink`: headline links to `/`.
- **v0.1.15** Category reels (term pages with a filtered grid + player); `params.noindex`.
- **v0.1.14** Player shows black + a spinner until the first frame (no still-then-cut).
- **v0.1.13** Players warm on first interaction and stop buffering on close.
- **v0.1.12** Warmed players use `preload="none"` (no idle HLS buffering).
- **v0.1.11** Player poster deferred to init; AVIF poster.
- **v0.1.10** Optional AVIF `<picture>` grid stills; `params.work.sizes`.
- **v0.1.9** Prev/next: no fade-in flash on swap; neighbouring players warmed.
- **v0.1.8** `params.contact.reveal`: Turnstile-gated phone + email.
- **v0.1.7** `params.footer.socials`.
- **v0.1.6** Bluesky icon; `params.hero.socials`.
- **v0.1.5** Play badge on video tiles; nav anchors land near the top.
- **v0.1.4** Gallery redirect URLs left out of `sitemap.xml`.
- **v0.1.3** Logo garden captions, tighter section spacing, social icons.
- **v0.1.2** Fix: video played with no picture.
- **v0.1.1** Contact section renders `content/contact.md` intro copy.
- **v0.1.0** Initial release.

## Credits

- Descends from [Osprey](https://github.com/tomanistor/osprey) by Toma Nistor, by way of [scrappie-osprey](https://github.com/jeradsloan/scrappie-osprey). Rewritten for modern browsers and Hugo.
- [Video.js](https://videojs.com/) 8 (Apache-2.0), vendored.
- Default fonts: [Instrument Serif and Instrument Sans](https://fonts.google.com/?query=instrument) (OFL).

## License

[Apache-2.0](LICENSE)
