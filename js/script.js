// Plumb City — site script

document.addEventListener('DOMContentLoaded', function () {

  // ── Utility ──
  function throttle(fn, limit) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last >= limit) {
        last = now;
        fn.apply(this, arguments);
      }
    };
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ──────────────────────────────────────────────
  // STICKY NAV
  // ──────────────────────────────────────────────
  var header = document.getElementById('header');
  if (header) {
    function onScroll() {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      header.classList.toggle('scrolled', scrollY > 80);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ──────────────────────────────────────────────
  // MOBILE NAV
  // ──────────────────────────────────────────────
  var burger = document.querySelector('.nav-burger');
  var navLinks = document.getElementById('navLinks');

  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');
      burger.classList.toggle('is-open', isOpen);
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ──────────────────────────────────────────────
  // SCROLL REVEAL — Content Animations
  // ──────────────────────────────────────────────
  var revealTargets = document.querySelectorAll(
    '.trust-grid, .feature-card, .showroom-grid, ' +
    '.local-seo-inner, .contact-card, .section-head, ' +
    '.review-card, .showroom-info, .local-tags, ' +
    '.hero-stats, .hero-actions'
  );

  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

    revealTargets.forEach(function (el) { observer.observe(el); });
  }

  // ──────────────────────────────────────────────
  // COUNTER ANIMATION
  // ──────────────────────────────────────────────
  var counters = document.querySelectorAll('.trust-num');
  if (counters.length && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseInt(el.getAttribute('data-target'), 10);
          if (target <= 1) {
            el.textContent = target === 1 ? 'Cardiff' : target + '+';
            counterObserver.unobserve(el);
            return;
          }
          animateCounter(el, target);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  function animateCounter(el, target) {
    var duration = 2000;
    var startTime = performance.now();

    function step(currentTime) {
      var progress = Math.min((currentTime - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * target);

      if (target >= 1000) {
        el.textContent = (current >= 1000 ? (current / 1000).toFixed(1) : current) + 'K+';
      } else {
        el.textContent = current + '+';
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target >= 1000 ? (target / 1000).toFixed(0) + 'K+' : target + '+';
      }
    }
    requestAnimationFrame(step);
  }

  // ──────────────────────────────────────────────
  // REVIEW SLIDER
  // ──────────────────────────────────────────────
  var track = document.getElementById('reviewTrack');
  var dotsContainer = document.getElementById('reviewDots');
  var slides = track ? track.querySelectorAll('.review-slide') : [];
  var currentSlide = 0;
  var slideInterval;

  if (slides.length && dotsContainer) {
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'review-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to review ' + (i + 1));
      dot.addEventListener('click', function () { goToSlide(i); });
      dotsContainer.appendChild(dot);
    });

    function goToSlide(index) {
      currentSlide = index;
      if (track) track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dotsContainer.querySelectorAll('.review-dot').forEach(function (d, i) {
        d.classList.toggle('active', i === index);
      });
      resetInterval();
    }

    function nextSlide() { goToSlide((currentSlide + 1) % slides.length); }
    function resetInterval() {
      clearInterval(slideInterval);
      slideInterval = setInterval(nextSlide, 5000);
    }

    slideInterval = setInterval(nextSlide, 5000);

    track.addEventListener('mouseenter', function () { clearInterval(slideInterval); });
    track.addEventListener('mouseleave', function () { resetInterval(); });

    var touchStartX = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      var touchEndX = e.changedTouches[0].screenX;
      var diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goToSlide((currentSlide + 1) % slides.length);
        else goToSlide((currentSlide - 1 + slides.length) % slides.length);
      }
    }, { passive: true });
  }

  // ──────────────────────────────────────────────
  // SMOOTH ANCHOR LINKS
  // ──────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ──────────────────────────────────────────────
  // ACTIVE NAV LINK ON SCROLL
  // ──────────────────────────────────────────────
  var sections = document.querySelectorAll('section[id]');
  var navAnchors = document.querySelectorAll('.nav-links a');

  if (sections.length && navAnchors.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('id');
          navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -100px 0px' });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  // ──────────────────────────────────────────────
  // FLOATING CALL BUTTON — appear after hero
  // ──────────────────────────────────────────────
  var floatCall = document.querySelector('.float-call');
  var hero = document.getElementById('hero');

  if (floatCall && hero) {
    var floatScroll = throttle(function () {
      var heroBottom = hero.getBoundingClientRect().bottom;
      floatCall.classList.toggle('visible', heroBottom < 0);
    }, 100);

    window.addEventListener('scroll', floatScroll, { passive: true });
    floatScroll();
  }

  // ──────────────────────────────────────────────
  // PARALLAX HERO
  // ──────────────────────────────────────────────
  var heroVideoWrap = document.querySelector('.hero-video-wrap');

  if (heroVideoWrap && !reduceMotion) {
    heroVideoWrap.style.willChange = 'transform';

    var parallaxScroll = throttle(function () {
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      heroVideoWrap.style.transform = 'translate3d(0, ' + (scrollY * 0.3) + 'px, 0)';
    }, 16);

    window.addEventListener('scroll', parallaxScroll, { passive: true });
  }

  // ──────────────────────────────────────────────
  // SHOWROOM ITEMS — stagger reveals, a11y, touch
  // ──────────────────────────────────────────────
  var showroomItems = document.querySelectorAll('.showroom-item');

  if (showroomItems.length) {
    // Stagger reveal via IntersectionObserver
    if ('IntersectionObserver' in window) {
      showroomItems.forEach(function (item) {
        item.classList.add('reveal');
      });

      var staggerObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var siblings = entry.target.parentElement.querySelectorAll('.showroom-item');
            var index = Array.prototype.indexOf.call(siblings, entry.target);
            entry.target.style.transitionDelay = (index * 0.08) + 's';
            entry.target.classList.add('revealed');
            staggerObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

      showroomItems.forEach(function (item) { staggerObserver.observe(item); });
    }

    // Keyboard accessibility
    showroomItems.forEach(function (item) {
      item.setAttribute('role', 'button');
      item.setAttribute('tabindex', '0');
    });

    // Touch: make hover captions always visible
    if (window.matchMedia('(hover: none)').matches) {
      showroomItems.forEach(function (item) {
        item.classList.add('touch-device');
      });
    }
  }

  // ──────────────────────────────────────────────
  // GALLERY LIGHTBOX
  // ──────────────────────────────────────────────
  var galleryImages = document.querySelectorAll('.showroom-item img');

  if (galleryImages.length) {
    // Inject lightbox styles
    var lbStyles = document.createElement('style');
    lbStyles.textContent =
      '.lb-overlay{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .3s ease;}' +
      '.lb-overlay.lb-open{opacity:1;pointer-events:auto;}' +
      '.lb-image{max-width:90vw;max-height:90vh;object-fit:contain;border-radius:4px;display:block;}' +
      '.lb-close{position:fixed;top:1rem;right:1.5rem;background:none;border:none;color:#fff;font-size:2.5rem;cursor:pointer;z-index:1000;line-height:1;opacity:.7;transition:opacity .2s;}' +
      '.lb-close:hover{opacity:1;}' +
      '.lb-prev,.lb-next{position:fixed;top:50%;transform:translateY(-50%);background:rgba(255,255,255,0.1);border:none;color:#fff;font-size:2rem;padding:.5rem .5rem .6rem;cursor:pointer;z-index:1000;border-radius:4px;opacity:.7;transition:opacity .2s;}' +
      '.lb-prev{left:1rem;}.lb-next{right:1rem;}' +
      '.lb-prev:hover,.lb-next:hover{opacity:1;}' +
      '.lb-prev:focus-visible,.lb-next:focus-visible,.lb-close:focus-visible{outline:2px solid #d6853e;outline-offset:2px;}';
    document.head.appendChild(lbStyles);

    // Build lightbox DOM
    var overlay = document.createElement('div');
    overlay.className = 'lb-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image gallery lightbox');
    overlay.innerHTML =
      '<button class="lb-close" aria-label="Close lightbox">&times;</button>' +
      '<button class="lb-prev" aria-label="Previous image">&lsaquo;</button>' +
      '<button class="lb-next" aria-label="Next image">&rsaquo;</button>' +
      '<img class="lb-image" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">';
    document.body.appendChild(overlay);

    var lbImg = overlay.querySelector('.lb-image');
    var lbClose = overlay.querySelector('.lb-close');
    var lbPrev = overlay.querySelector('.lb-prev');
    var lbNext = overlay.querySelector('.lb-next');
    var currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      lbImg.src = galleryImages[index].src;
      lbImg.alt = galleryImages[index].alt || 'Showroom image';
      overlay.classList.add('lb-open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      overlay.classList.remove('lb-open');
      document.body.style.overflow = '';
    }

    function prevImage() {
      currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
      lbImg.src = galleryImages[currentIndex].src;
      lbImg.alt = galleryImages[currentIndex].alt || 'Showroom image';
    }

    function nextImage() {
      currentIndex = (currentIndex + 1) % galleryImages.length;
      lbImg.src = galleryImages[currentIndex].src;
      lbImg.alt = galleryImages[currentIndex].alt || 'Showroom image';
    }

    // Click images to open
    galleryImages.forEach(function (img, i) {
      img.addEventListener('click', function () { openLightbox(i); });
    });

    // Close: button, overlay background
    lbClose.addEventListener('click', closeLightbox);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeLightbox();
    });

    // Prev / Next
    lbPrev.addEventListener('click', prevImage);
    lbNext.addEventListener('click', nextImage);

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('lb-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevImage(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); nextImage(); }
    });
  }

  // ──────────────────────────────────────────────
  // SCROLL PROGRESS BAR
  // ──────────────────────────────────────────────
  var progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);

  window.addEventListener('scroll', function () {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }, { passive: true });

});
