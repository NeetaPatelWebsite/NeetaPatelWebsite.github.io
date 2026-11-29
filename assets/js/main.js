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

					// Images (in the format of 'url': 'alignment'). The photos are
					// images/bg1.webp to images/bgN.webp, where N is window.bgCount
					// (set in index.html).
						images: (function() {
							var list = {}, n = window.bgCount || 42;
							for (var i = 1; i <= n; i++)
								list['images/bg' + i + '.webp'] = 'center';
							return list;
						})(),

					// Delay.
						delay: 6000

				};

			// Vars.
				var	pos = 0, lastPos = 0,
					$wrapper, $bgs = [], $bg,
					k, v;

			// Create BG wrapper, BGs.
				$wrapper = document.createElement('div');
					$wrapper.id = 'bg';
					$body.appendChild($wrapper);

				for (k in settings.images) {

					// Create BG. The image itself is only loaded when it's
					// about to be shown (see load() below), so visitors don't
					// download every photo up front.
						$bg = document.createElement('div');
							$bg._src = k;
							$bg.style.backgroundPosition = settings.images[k];
							$wrapper.appendChild($bg);

					// Add it to array.
						$bgs.push($bg);

				}

			// Load a BG's image (once).
				function load(i) {
					var $b = $bgs[i % $bgs.length];
					if ($b._loaded) return;
					$b._loaded = true;
					$b.style.backgroundImage = 'url("' + $b._src + '")';
				}

			// Main loop. Start on the photo picked in index.html (random), if any.
				pos = lastPos = Math.max(0, (window.bgStart || 1) - 1) % $bgs.length;
				load(pos);
				$bgs[pos].classList.add('visible');
				$bgs[pos].classList.add('top');

				// Stop here (one still photo) if there's only one photo, the browser
				// can't fade between them, or the visitor has asked their device for
				// less motion (main.css also stops the panning for them).
					if ($bgs.length == 1
					||	!canUse('transition')
					||	(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches))
						return;

				// Fetch the next image in the background once the page has loaded.
					window.addEventListener('load', function() {
						(new Image()).src = $bgs[(pos + 1) % $bgs.length]._src;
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
						load(pos);
						$bgs[lastPos].classList.remove('top');
						$bgs[pos].classList.add('visible');
						$bgs[pos].classList.add('top');

					// Start fetching the one after, so it's ready in time.
						(new Image()).src = $bgs[(pos + 1) % $bgs.length]._src;

					// Hide last image after a short delay.
						window.setTimeout(function() {
							$bgs[lastPos].classList.remove('visible');
						}, settings.delay / 2);

				}

		})();

})();
