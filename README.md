# NeetaPatelWebsite.github.io

The website at [neetapatel.com](https://neetapatel.com), served by GitHub Pages. It's based on the [Eventually](https://html5up.net/eventually) template by HTML5 UP.

## Background photos

- `images/bg*.webp` are the slideshow photos. They're WebP, resized to 1920 px wide, about 120 KB each. The numbers have gaps (bg3 and bg36 were taken out because they were too low-resolution, and bg15 and bg25 because Neeta is out of focus in them), which is fine: the slideshow uses the list in `index.html`, not the numbers.
- `images/large/bg*.webp` are sharper copies of the same photos, up to 3840 px wide (about 300 KB each). Big screens and high-resolution (Retina) screens use these, because the slideshow shows photos larger than the screen and the normal copies look blurry there. Phones and smaller screens use the normal copies, as do visitors who have turned on data saving.
- `_originals/` holds the full-resolution JPEG originals. Jekyll, which GitHub Pages uses to build the site, skips folders starting with `_`, so these stay in the repo but aren't published on the website.
- The slideshow starts on a random photo. It loads only the photo on screen and the next one, not all of them at once.
- `window.bgPhotos` in `index.html` lists the photos in the order they're shown, one line each: the photo's name, then where Neeta's face is in it, as percentages of the photo's width and height from its top left corner. For example, `['bg43', 50, 30]` is `images/bg43.webp` with her face halfway across and 30% of the way down. The slideshow uses it to keep her face on screen while the photo pans: on wider screens it puts her face to the right of the text, and on phones in the middle. To take a photo out of the slideshow, delete its line.

To add a photo, put the original in `_originals/` as the next unused number, for example `bg43.jpg`. Use a photo at least 1920 px wide: the slideshow shows photos larger than the screen, so smaller ones look blurry. Then make the two web versions, normal and sharp (needs `cwebp`, `brew install webp`):

```
cwebp -q 75 -m 6 -resize 1920 0 _originals/bg43.jpg -o images/bg43.webp
cwebp -q 60 -m 6 -resize 3840 0 -resize_mode down_only _originals/bg43.jpg -o images/large/bg43.webp
```

Then add a line for it to `window.bgPhotos` in `index.html`, with where her face is, for example `['bg43', 50, 30],`.

## Styles

Edit `assets/css/main.css` directly. It started as the template's compiled CSS, with the parts the site doesn't use (forms, buttons and so on) taken out.

The photos are dimmed, and there's a light shade behind the text (`#bg::after` in `main.css`) so the text stays readable over bright photos. If you make the text dimmer or the shade lighter, check the contrast stays at least 4.5:1 over a white photo.

## Icons

The email, X and LinkedIn icons are Font Awesome Free 7.3.1 icons (CC BY 4.0), copied into `index.html` as inline SVGs, so the site doesn't load Font Awesome's CSS or fonts. To add one, copy the `<svg>` from the icon's file in Font Awesome's download (`svgs/brands/` or `svgs/regular/`), keep its `viewBox`, and follow the pattern of the existing links. Each link's `<span class="label">` is hidden on screen but read out by screen readers.

## Browser and phone icons

The tab icon (favicon), iPhone home-screen icon and Android app icons are all made from one logo, `_originals/logo-512.png` (the "N" in a circle, black on transparent). They're white on black so they show up on both light and dark tab bars; black on transparent vanishes on dark ones, and an iPhone fills transparent parts with black. Below 96 px only the "N" is used, with thicker strokes, because the ring is too fine to read that small.

To remake them, for example after changing the logo, run this from the repo folder (needs Node and Google Chrome):

```
node _tools/make-icons.mjs /tmp/icons-preview.png
```

It writes `favicon.ico` (16, 32 and 48 px), `favicon-16x16.png`, `favicon-32x32.png`, `favicon-96x96.png` (the size Google shows beside search results), `apple-touch-icon.png` (180 px), `android-chrome-192x192.png`, `android-chrome-512x512.png` and `maskable-512x512.png` (Android crops this one to its own shape), plus a preview sheet showing them all on light and dark backgrounds. `site.webmanifest` lists the Android ones.

## Slideshow and motion

If a visitor has turned on "reduce motion" on their device, the site shows one still photo instead of the panning slideshow. The slideshow also pauses while the browser tab is in the background. Both are in `assets/js/main.js`, which also sizes, places and pans each photo.

## Page not found

`404.html` is the page GitHub Pages shows for an address that doesn't exist on the site. It uses the site's style, with one still photo (`bg41`), and links back to the home page.

## Font

The text uses Gilroy if the visitor has it installed. Otherwise it uses Urbanist, a free lookalike, hosted on the site itself (`assets/webfonts/urbanist-*.woff2`, SIL Open Font License). The `@font-face` rules are at the top of `main.css`. To use Gilroy for everyone, add its `.woff2` files to `assets/webfonts/` with matching `@font-face` rules. That needs a Gilroy web licence.

## Search and link previews

`index.html` includes structured data (schema.org `Person`) for search engines, and Open Graph tags for link previews. `robots.txt` lets search engines read the whole site and points them to `sitemap.xml`, which lists the home page. Jekyll fills in the sitemap's date with the time of each build, so it needs no updating; if a new page is ever added, add a `<url>` for it. The 404 page is left out and tells search engines not to index it. If Neeta's roles change, update the About paragraph, the two `description` meta tags and the structured data together.

Link previews (LinkedIn, WhatsApp, X, Slack etc.) use `images/link-preview.jpg`, 1200 × 630 px. It's made from `_originals/link-preview.html` (photo `bg4`, Neeta's name and "Non-executive director and board adviser"). To change it, edit that page, then from the repo folder run:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --allow-file-access-from-files --window-size=1200,630 --screenshot=/tmp/link-preview.png "file://$PWD/_originals/link-preview.html"
sips -s format jpeg -s formatOptions 82 /tmp/link-preview.png --out images/link-preview.jpg
```

LinkedIn caches previews, so after changing it, paste the site's address into LinkedIn's Post Inspector to refresh it.

The structured data is a `ProfilePage` about Neeta. Its `sameAs` list links other pages that are definitely about her (LinkedIn, X, her Pembroke VCT profile, Asians in Tech, her Companies House record and her Wikidata entry), which helps Google tell her apart from the other people called Neeta Patel; add to it when another reliable page about her appears, such as a Wikipedia article. Her Wikidata entry is [Q142564399](https://www.wikidata.org/wiki/Q142564399) (created December 2026, every fact sourced to the government's honours list, Somerville College, City St George's or Companies House); if her roles change, update it there too. Its photos are `images/neeta-patel-cbe.jpg` (1200 × 1200 px, cropped from `_originals/bg4.jpg`) and the smaller `images/avatar.jpeg`. To check it, put the site's address into Google's Rich Results Test.
