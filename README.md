# NeetaPatelWebsite.github.io

The website at [neetapatel.com](https://neetapatel.com), served by GitHub Pages. It's based on the [Eventually](https://html5up.net/eventually) template by HTML5 UP.

## Background photos

- `images/bg1.webp` to `images/bg42.webp` are the slideshow photos the site uses. They're WebP, resized to 1920 px wide, about 120 KB each.
- `_originals/` holds the full-resolution JPEG originals. Jekyll, which GitHub Pages uses to build the site, skips folders starting with `_`, so these stay in the repo but aren't published on the website.
- The slideshow starts on a random photo. It loads only the photo on screen and the next one, not all of them at once. The number of photos is set by `window.bgCount` in `index.html`.

To add a photo, put the original in `_originals/` as the next number, for example `bg43.jpg`. Then make the web version (needs `cwebp`, `brew install webp`):

```
cwebp -q 75 -m 6 -resize 1920 0 _originals/bg43.jpg -o images/bg43.webp
```

Leave out `-resize 1920 0` if the photo is already narrower than 1920 px. Then change `window.bgCount = 42;` to `43` in `index.html`.

## Styles

Edit `assets/css/main.css` directly. The Sass files in `assets/sass/` are the template's originals and are out of step with `main.css`, so recompiling them would undo some of the site's customisations.

## Icons

The email, X and LinkedIn icons come from Font Awesome Free 7.3.1. Its CSS is `assets/css/fontawesome-all.min.css` and its fonts are in `assets/webfonts/`. Each icon uses Font Awesome's own classes, for example `class="icon fa-brands fa-x-twitter"`.

## Font

The text uses Gilroy if the visitor has it installed. Otherwise it uses Urbanist, a free lookalike, hosted on the site itself (`assets/webfonts/urbanist-*.woff2`, SIL Open Font License). The `@font-face` rules are at the top of `main.css`. To use Gilroy for everyone, add its `.woff2` files to `assets/webfonts/` with matching `@font-face` rules. That needs a Gilroy web licence.

## Search and link previews

`index.html` includes structured data (schema.org `Person`) for search engines, and Open Graph tags for link previews, which use `images/avatar.jpeg`. If Neeta's roles change, update the intro line, the About paragraph, the two `description` meta tags and the structured data together.
