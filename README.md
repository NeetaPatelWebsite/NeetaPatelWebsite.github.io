# NeetaPatelWebsite.github.io

The website at [neetapatel.com](https://neetapatel.com), served by GitHub Pages. It's based on the [Eventually](https://html5up.net/eventually) template by HTML5 UP.

## Background photos

- `images/bg1.webp` to `images/bg42.webp` are the slideshow photos the site uses. They're WebP, resized to 1920 px wide, about 120 KB each.
- `_originals/` holds the full-resolution JPEG originals. Jekyll, which GitHub Pages uses to build the site, skips folders starting with `_`, so these stay in the repo but aren't published on the website.
- The slideshow starts on a random photo. It loads only the photo on screen and the next one, not all of them at once.
- `window.bgFaces` in `index.html` says where Neeta's face is in each photo, one line per photo, as `[x, y]` percentages of the photo's width and height from its top left corner. For example, `[50, 30]` is halfway across and 30% of the way down. The slideshow uses it to keep her face on screen while the photo pans: on wider screens it puts her face to the right of the text, and on phones in the middle. The number of lines is the number of photos.

To add a photo, put the original in `_originals/` as the next number, for example `bg43.jpg`. Then make the web version (needs `cwebp`, `brew install webp`):

```
cwebp -q 75 -m 6 -resize 1920 0 _originals/bg43.jpg -o images/bg43.webp
```

Leave out `-resize 1920 0` if the photo is already narrower than 1920 px. Then add a line for it at the end of `window.bgFaces` in `index.html`, with where her face is, for example `[50, 30], // bg43`.

## Styles

Edit `assets/css/main.css` directly. The Sass files in `assets/sass/` are the template's originals and are out of step with `main.css`, so recompiling them would undo some of the site's customisations.

## Icons

The email, X and LinkedIn icons are Font Awesome Free 7.3.1 icons (CC BY 4.0), copied into `index.html` as inline SVGs, so the site doesn't load Font Awesome's CSS or fonts. To add one, copy the `<svg>` from the icon's file in Font Awesome's download (`svgs/brands/` or `svgs/regular/`), keep its `viewBox`, and follow the pattern of the existing links. Each link's `<span class="label">` is hidden on screen but read out by screen readers.

## Slideshow and motion

If a visitor has turned on "reduce motion" on their device, the site shows one still photo instead of the panning slideshow. The slideshow also pauses while the browser tab is in the background. Both are in `assets/js/main.js`, which also sizes, places and pans each photo.

## Font

The text uses Gilroy if the visitor has it installed. Otherwise it uses Urbanist, a free lookalike, hosted on the site itself (`assets/webfonts/urbanist-*.woff2`, SIL Open Font License). The `@font-face` rules are at the top of `main.css`. To use Gilroy for everyone, add its `.woff2` files to `assets/webfonts/` with matching `@font-face` rules. That needs a Gilroy web licence.

## Search and link previews

`index.html` includes structured data (schema.org `Person`) for search engines, and Open Graph tags for link previews. If Neeta's roles change, update the About paragraph, the two `description` meta tags and the structured data together.

Link previews (LinkedIn, WhatsApp, X, Slack etc.) use `images/link-preview.jpg`, 1200 × 630 px. It's made from `_originals/link-preview.html` (photo `bg4`, Neeta's name and "Non-executive director and board adviser"). To change it, edit that page, then from the repo folder run:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --allow-file-access-from-files --window-size=1200,630 --screenshot=/tmp/link-preview.png "file://$PWD/_originals/link-preview.html"
sips -s format jpeg -s formatOptions 82 /tmp/link-preview.png --out images/link-preview.jpg
```

LinkedIn caches previews, so after changing it, paste the site's address into LinkedIn's Post Inspector to refresh it. The structured data still uses the square `images/avatar.jpeg` as Neeta's photo.
