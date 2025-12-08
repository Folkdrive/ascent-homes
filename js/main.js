// ASCENT HOMES - Main JavaScript
// Optimized for performance and mobile

class App {
    constructor() {
        this.init();
    }

    init() {
        this.initializeComponents();
        this.setupEventListeners();
        this.setupIntersectionObservers();
        this.setupPerformanceMonitoring();
        this.markAsLoaded();
    }

    initializeComponents() {
        // Initialize navigation
        this.navigation = new Navigation();
        
        // Initialize smooth scroll
        this.smoothScroll = new SmoothScroll();
        
        // Initialize form handling (only if form exists)
        if (document.getElementById('contactForm')) {
            this.contactForm = new ContactForm();
        }
        
        // Initialize lazy loading
        this.lazyLoader = new LazyLoader();
        
        // Initialize scroll animations
        this.scrollAnimations = new ScrollAnimations();
        
        // Initialize back to top button
        this.backToTop = new BackToTop();
        
        // Initialize header scroll effects
        this.headerEffects = new HeaderEffects();
    }

    setupEventListeners() {
        // Handle resize with debouncing
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => this.handleResize(), 250);
        });

        // Handle page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.handlePageHidden();
            } else {
                this.handlePageVisible();
            }
        });

        // Handle load event
        window.addEventListener('load', () => {
            this.handlePageLoad();
        });
        
        // Handle scroll for header effects
        window.addEventListener('scroll', () => {
            if (this.headerEffects) {
                this.headerEffects.handleScroll();
            }
        });
    }

    setupIntersectionObservers() {
        // Observe images for lazy loading
        this.imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    this.loadImage(img);
                    this.imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px',
            threshold: 0.1
        });

        // Observe elements for animations
        this.animationObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    this.animationObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '-50px'
        });
    }

    setupPerformanceMonitoring() {
        // Monitor performance if supported
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perf = performance.getEntriesByType('navigation')[0];
                    if (perf && perf.loadEventEnd - perf.startTime > 3000) {
                        console.warn('Page load time > 3s, consider optimizing');
                    }
                }, 0);
            });
        }
    }

    loadImage(img) {
        // Load image with blur-up effect
        const src = img.dataset.src || img.src;
        const tempImg = new Image();
        
        tempImg.onload = () => {
            img.src = src;
            img.classList.add('loaded');
            img.style.opacity = '1';
        };
        
        tempImg.onerror = () => {
            console.warn('Failed to load image:', src);
            img.style.opacity = '0.5';
        };
        
        tempImg.src = src;
    }

    handleResize() {
        // Handle responsive behaviors
        if (this.navigation) {
            this.navigation.handleResize();
        }
    }

    handlePageHidden() {
        // Pause videos and animations when page is hidden
        document.querySelectorAll('video').forEach(video => video.pause());
    }

    handlePageVisible() {
        // Resume videos when page is visible
        document.querySelectorAll('video').forEach(video => {
            video.play().catch(e => console.log('Video play failed:', e));
        });
    }

    handlePageLoad() {
        // Mark critical images as loaded
        document.querySelectorAll('img[loading="eager"]').forEach(img => {
            if (img.complete) {
                img.classList.add('loaded');
            }
        });
    }

    markAsLoaded() {
        // Remove no-js class and add loaded class
        document.documentElement.classList.remove('no-js');
        document.documentElement.classList.add('js');
        
        // Set current year in footer
        document.querySelectorAll('.current-year').forEach(el => {
            el.textContent = new Date().getFullYear();
        });
        
        // Add loaded class to body for transitions
        setTimeout(() => {
            document.body.classList.add('loaded');
        }, 100);
    }
}

class Navigation {
    constructor() {
        this.navMenu = document.getElementById('navMenu');
        this.hamburger = document.getElementById('hamburger');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.mobileCta = document.querySelector('.mobile-cta');
        this.mobilePhone = document.querySelector('.mobile-phone');
        this.init();
    }

    init() {
        if (!this.navMenu || !this.hamburger) return;
        
        this.hamburger.addEventListener('click', () => this.toggleMenu());
        this.navLinks.forEach(link => link.addEventListener('click', () => this.closeMenu()));
        
        // Mobile CTA click handler
        if (this.mobileCta) {
            this.mobileCta.addEventListener('click', () => this.closeMenu());
        }
        
        // Mobile phone click handler
        if (this.mobilePhone) {
            this.mobilePhone.addEventListener('click', () => this.closeMenu());
        }
        
        this.setupScrollSpy();
    }

    toggleMenu() {
        this.navMenu.classList.toggle('active');
        this.hamburger.classList.toggle('active');
        document.body.style.overflow = this.navMenu.classList.contains('active') ? 'hidden' : '';
    }

    closeMenu() {
        this.navMenu.classList.remove('active');
        this.hamburger.classList.remove('active');
        document.body.style.overflow = '';
    }

    setupScrollSpy() {
        const sections = document.querySelectorAll('section[id]');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    this.navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, { threshold: 0.5 });

        sections.forEach(section => observer.observe(section));
    }

    handleResize() {
        if (window.innerWidth > 768) {
            this.closeMenu();
        }
    }
}

class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => this.handleClick(e, anchor));
        });
    }

    handleClick(e, anchor) {
        const href = anchor.getAttribute('href');
        if (href === '#' || href === '#!') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }
}

class HeaderEffects {
    constructor() {
        this.header = document.querySelector('.header');
        this.logo = document.querySelector('.logo');
        this.logoImg = document.querySelector('.logo-img');
        this.init();
    }

    init() {
        if (!this.header) return;
        this.handleScroll();
    }

    handleScroll() {
        if (window.scrollY > 50) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }
    }
}

class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.init();
    }

    init() {
        if (!this.form) return;
        
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.setupValidation();
    }

    setupValidation() {
        const inputs = this.form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        
        if (field.hasAttribute('required') && !value) {
            this.showError(field, 'This field is required');
            return false;
        }
        
        if (field.type === 'email' && value && !this.isValidEmail(value)) {
            this.showError(field, 'Please enter a valid email address');
            return false;
        }
        
        this.clearError(field);
        return true;
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    handleSubmit(e) {
        e.preventDefault();
        
        if (this.validateForm()) {
            this.submitForm();
        }
    }

    validateForm() {
        let isValid = true;
        const inputs = this.form.querySelectorAll('input[required], textarea[required], select[required]');
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }

    showError(input, message) {
        this.clearError(input);
        input.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        errorDiv.setAttribute('role', 'alert');
        
        input.parentNode.appendChild(errorDiv);
    }

    clearError(input) {
        input.classList.remove('error');
        const errorDiv = input.parentNode.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    async submitForm() {
        const submitBtn = this.form.querySelector('button[type="submit"]');
        if (!submitBtn) return;
        
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            this.showSuccess();
            this.form.reset();
        } catch (error) {
            this.showError(submitBtn, 'Failed to send message. Please try again.');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    showSuccess() {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.innerHTML = `
            <div class="success-content">
                <i class="fas fa-check-circle"></i>
                <h4>Message Sent Successfully!</h4>
                <p>We'll get back to you within 24 hours.</p>
            </div>
        `;
        
        this.form.parentNode.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.style.opacity = '0';
            setTimeout(() => successDiv.remove(), 300);
        }, 3000);
    }
}

class LazyLoader {
    constructor() {
        this.images = document.querySelectorAll('img[loading="lazy"]');
        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadImage(entry.target);
                        this.observer.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.1
            });

            this.images.forEach(img => this.observer.observe(img));
        } else {
            this.loadAllImages();
        }
    }

    loadImage(img) {
        const src = img.dataset.src || img.src;
        const tempImg = new Image();
        
        tempImg.onload = () => {
            img.src = src;
            img.classList.add('loaded');
        };
        
        tempImg.src = src;
    }

    loadAllImages() {
        this.images.forEach(img => this.loadImage(img));
    }
}

class ScrollAnimations {
    constructor() {
        this.elements = document.querySelectorAll('.fade-in');
        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        this.observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            this.elements.forEach(el => this.observer.observe(el));
        } else {
            this.animateAll();
        }
    }

    animateAll() {
        this.elements.forEach(el => el.classList.add('visible'));
    }
}

class BackToTop {
    constructor() {
        this.button = document.querySelector('.back-to-top');
        this.init();
    }

    init() {
        if (!this.button) return;
        
        window.addEventListener('scroll', () => this.toggleVisibility());
        this.button.addEventListener('click', () => this.scrollToTop());
    }

    toggleVisibility() {
        if (window.scrollY > 500) {
            this.button.classList.add('visible');
        } else {
            this.button.classList.remove('visible');
        }
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// Initialize the app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new App());
} else {
    new App();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        App,
        Navigation,
        SmoothScroll,
        ContactForm,
        LazyLoader,
        ScrollAnimations,
        BackToTop
    };
}