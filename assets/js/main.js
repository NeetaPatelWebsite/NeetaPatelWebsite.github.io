/*
	Eventually by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

(function() {

	"use strict";

	var	$body = document.querySelector('body');

	// Keep the copyright year current.
		var $year = document.getElementById('year');
		if ($year) $year.textContent = new Date().getFullYear();

	// Methods/polyfills.

		// classList | (c) @remy | github.com/remy/polyfills | rem.mit-license.org
			!function(){function t(t){this.el=t;for(var n=t.className.replace(/^\s+|\s+$/g,"").split(/\s+/),i=0;i<n.length;i++)e.call(this,n[i])}function n(t,n,i){Object.defineProperty?Object.defineProperty(t,n,{get:i}):t.__defineGetter__(n,i)}if(!("undefined"==typeof window.Element||"classList"in document.documentElement)){var i=Array.prototype,e=i.push,s=i.splice,o=i.join;t.prototype={add:function(t){this.contains(t)||(e.call(this,t),this.el.className=this.toString())},contains:function(t){return-1!=this.el.className.indexOf(t)},item:function(t){return this[t]||null},remove:function(t){if(this.contains(t)){for(var n=0;n<this.length&&this[n]!=t;n++);s.call(this,n,1),this.el.className=this.toString()}},toString:function(){return o.call(this," ")},toggle:function(t){return this.contains(t)?this.remove(t):this.add(t),this.contains(t)}},window.DOMTokenList=t,n(Element.prototype,"classList",function(){return new t(this)})}}();

		// canUse
			window.canUse=function(p){if(!window._canUse)window._canUse=document.createElement("div");var e=window._canUse.style,up=p.charAt(0).toUpperCase()+p.slice(1);return p in e||"Moz"+up in e||"Webkit"+up in e||"O"+up in e||"ms"+up in e};

		// window.addEventListener
			(function(){if("addEventListener"in window)return;window.addEventListener=function(type,f){window.attachEvent("on"+type,f)}})();

	// Play initial animations on page load.
		window.addEventListener('load', function() {
			window.setTimeout(function() {
				$body.classList.remove('is-preload');
			}, 100);
		});

	// Slideshow Background.
		(function() {

			// Settings.
				var settings = {

					// Photos: images/bg1.webp, bg2.webp and so on, one for each entry
					// in window.bgFaces (set in index.html), which says where Neeta's
					// face is in each one.
						faces: window.bgFaces || [],

					// Delay.
						delay: 6000

				};

			// Vars.
				var	pos = 0, lastPos = 0,
					$wrapper, $bgs = [], $bg,
					$text = document.querySelector('.about'),
					i;

			// Show one still photo, without panning or changing it, if there's only
			// one photo, the browser can't fade between them, or the visitor has
			// asked their device for less motion.
				var still = settings.faces.length < 2
					||	!canUse('transition')
					||	!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

			// Create BG wrapper, BGs.
				$wrapper = document.createElement('div');
					$wrapper.id = 'bg';
					$body.appendChild($wrapper);

				for (i = 0; i < settings.faces.length; i++) {

					// Create BG. The image itself is only loaded when it's
					// about to be shown (see load() below), so visitors don't
					// download every photo up front.
						$bg = document.createElement('div');
							$bg._src = 'images/bg' + (i + 1) + '.webp';
							$bg._face = settings.faces[i];
							$wrapper.appendChild($bg);

					// Add it to array.
						$bgs.push($bg);

				}

				if (!$bgs.length) return;

			// Load a BG's image (once), then size and place it.
				function load(i) {
					var $b = $bgs[i % $bgs.length];
					if ($b._img) return;
					$b._img = new Image();
					$b._img.onload = function() {
						$b.style.backgroundImage = 'url("' + $b._src + '")';
						place($b);
					};
					$b._img.src = $b._src;
				}

			// Size and place a BG that's on screen, so Neeta's face stays in view while
			// it pans. Halfway through the pan her face is 40% of the way down, and
			// in the middle of the space to the right of the text (or of the screen,
			// where the text fills its width), as near as the photo's edges allow.
				function clamp(v, min, max) {
					return Math.min(Math.max(v, min), max);
				}

				function place($b) {

					var img = $b._img;
					if (!$b._shown || !img || !img.naturalWidth) return;

					var	W = $wrapper.clientWidth, H = $wrapper.clientHeight,
						textRight = $text ? $text.getBoundingClientRect().right : 0,
						faceX = (W - textRight > W * 0.35) ? (textRight + W) / 2 : W / 2,

						// How long it's on screen, and how far it pans in that time
						// (the template's speeds: wider screens pan more slowly).
						time = settings.delay * 1.5,
						pan = still ? 0 : W * 0.375 * time / 1000 / (W > 1280 ? 45 : (W > 736 ? 29.25 : 18)),

						// Cover the screen, and 1.5 times its width if it pans.
						scale = Math.max(W * (still ? 1 : 1.5) / img.naturalWidth, H / img.naturalHeight),
						w = img.naturalWidth * scale,
						h = img.naturalHeight * scale,

						// Its position halfway through the pan.
						x = clamp(faceX - $b._face[0] / 100 * w, W - w + pan / 2, -pan / 2),
						y = clamp(H * 0.4 - $b._face[1] / 100 * h, H - h, 0);

					$b.style.width = w + 'px';
					$b.style.height = h + 'px';
					$b.style.transform = 'translate(' + x + 'px,' + y + 'px)';

					// Pan it left, carrying on from where it was if it's already
					// panning (e.g. when a phone is turned round).
						if ($b._anim) $b._anim.cancel();
						$b._anim = null;

						if (pan && $b.animate) {
							$b._anim = $b.animate([
								{ transform: 'translate(' + (x + pan / 2) + 'px,' + y + 'px)' },
								{ transform: 'translate(' + (x - pan / 2) + 'px,' + y + 'px)' }
							], { duration: time, direction: 'alternate', iterations: Infinity });
							$b._anim.currentTime = Date.now() - $b._shown;
						}

				}

			// Show and hide a BG.
				function show($b) {
					$b._shown = Date.now();
					$b.classList.add('visible');
					$b.classList.add('top');
					load($bgs.indexOf($b));
					place($b);
				}

				function hide($b) {
					$b._shown = 0;
					$b.classList.remove('visible');
					if ($b._anim) $b._anim.cancel();
					$b._anim = null;
				}

			// Main loop. Start on the photo picked in index.html (random), if any.
				pos = lastPos = Math.max(0, (window.bgStart || 1) - 1) % $bgs.length;
				show($bgs[pos]);

				// Place the photo again when the window changes size.
					window.addEventListener('resize', function() {
						for (var i = 0; i < $bgs.length; i++)
							place($bgs[i]);
					});

				if (still) return;

				// Fetch the next image in the background once the page has loaded.
					window.addEventListener('load', function() {
						load(pos + 1);
					});

				// Change photo every few seconds, but pause while the tab is in the
				// background, so it doesn't download photos nobody is looking at.
					var timer = null;
					function start() {
						if (!timer) timer = window.setInterval(next, settings.delay);
					}
					function stop() {
						window.clearInterval(timer);
						timer = null;
					}
					document.addEventListener('visibilitychange', function() {
						if (document.hidden) stop(); else start();
					});
					if (!document.hidden) start();

				function next() {

					lastPos = pos;
					pos++;

					// Wrap to beginning if necessary.
						if (pos >= $bgs.length)
							pos = 0;

					// Swap top images.
						$bgs[lastPos].classList.remove('top');
						show($bgs[pos]);

					// Start fetching the one after, so it's ready in time.
						load(pos + 1);

					// Hide last image after a short delay.
						window.setTimeout(function() {
							hide($bgs[lastPos]);
						}, settings.delay / 2);

				}

		})();

})();
