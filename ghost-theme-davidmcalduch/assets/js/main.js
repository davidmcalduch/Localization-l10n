/**
 * David M Calduch - Ghost Theme JavaScript
 * Ghost CMS v5
 */

(function() {
    'use strict';

    // ==========================================================================
    // Mobile Menu Toggle
    // ==========================================================================
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    const body = document.body;

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function() {
            const isOpen = mainNav.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', isOpen);
            body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
                mainNav.classList.remove('is-open');
                menuToggle.setAttribute('aria-expanded', 'false');
                body.style.overflow = '';
            }
        });

        // Close menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
                mainNav.classList.remove('is-open');
                menuToggle.setAttribute('aria-expanded', 'false');
                body.style.overflow = '';
            }
        });
    }

    // ==========================================================================
    // Carousel Functionality
    // ==========================================================================
    class Carousel {
        constructor(container) {
            this.container = container;
            this.track = container.querySelector('.carousel-track');
            this.slides = container.querySelectorAll('.carousel-slide');
            this.prevBtn = container.querySelector('.carousel-btn-prev');
            this.nextBtn = container.querySelector('.carousel-btn-next');

            this.currentIndex = 0;
            this.slidesPerView = this.getSlidesPerView();
            this.maxIndex = Math.max(0, this.slides.length - this.slidesPerView);

            this.init();
        }

        init() {
            if (!this.track || !this.slides.length) return;

            this.bindEvents();
            this.updateButtons();

            // Handle resize
            window.addEventListener('resize', this.debounce(() => {
                this.slidesPerView = this.getSlidesPerView();
                this.maxIndex = Math.max(0, this.slides.length - this.slidesPerView);
                this.currentIndex = Math.min(this.currentIndex, this.maxIndex);
                this.goToSlide(this.currentIndex);
            }, 250));
        }

        getSlidesPerView() {
            const width = window.innerWidth;
            if (width <= 480) return 1;
            if (width <= 768) return 2;
            return 3;
        }

        bindEvents() {
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => this.prev());
            }
            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => this.next());
            }

            // Touch/swipe support
            let startX = 0;
            let endX = 0;

            this.track.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
            }, { passive: true });

            this.track.addEventListener('touchend', (e) => {
                endX = e.changedTouches[0].clientX;
                const diff = startX - endX;

                if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                        this.next();
                    } else {
                        this.prev();
                    }
                }
            }, { passive: true });
        }

        prev() {
            if (this.currentIndex > 0) {
                this.currentIndex--;
                this.goToSlide(this.currentIndex);
            }
        }

        next() {
            if (this.currentIndex < this.maxIndex) {
                this.currentIndex++;
                this.goToSlide(this.currentIndex);
            }
        }

        goToSlide(index) {
            if (!this.slides.length) return;

            const slideWidth = this.slides[0].offsetWidth;
            const gap = parseInt(getComputedStyle(this.track).gap) || 16;
            const offset = index * (slideWidth + gap);

            this.track.style.transform = `translateX(-${offset}px)`;
            this.updateButtons();
        }

        updateButtons() {
            if (this.prevBtn) {
                this.prevBtn.disabled = this.currentIndex === 0;
                this.prevBtn.style.opacity = this.currentIndex === 0 ? '0.5' : '1';
            }
            if (this.nextBtn) {
                this.nextBtn.disabled = this.currentIndex >= this.maxIndex;
                this.nextBtn.style.opacity = this.currentIndex >= this.maxIndex ? '0.5' : '1';
            }
        }

        debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        }
    }

    // Initialize carousels
    document.querySelectorAll('.eventos-carousel').forEach(carousel => {
        new Carousel(carousel);
    });

    // ==========================================================================
    // Smooth Scroll for Anchor Links
    // ==========================================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ==========================================================================
    // Lazy Loading Images (fallback for browsers without native support)
    // ==========================================================================
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    observer.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px'
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // ==========================================================================
    // Header Scroll Effect
    // ==========================================================================
    const header = document.querySelector('.site-header');
    let lastScroll = 0;

    if (header) {
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            if (currentScroll > 100) {
                header.classList.add('is-scrolled');
            } else {
                header.classList.remove('is-scrolled');
            }

            lastScroll = currentScroll;
        }, { passive: true });
    }

    // ==========================================================================
    // Animation on Scroll (Simple Fade In)
    // ==========================================================================
    if ('IntersectionObserver' in window) {
        const animateObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        document.querySelectorAll('.nav-icon-item, .post-card, .logo-item').forEach(el => {
            el.classList.add('animate-on-scroll');
            animateObserver.observe(el);
        });
    }

})();
