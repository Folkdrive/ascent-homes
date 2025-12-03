
// Homepage Specific JavaScript
// Video optimization and hero animations

class Homepage {
    constructor() {
        this.init();
    }

    init() {
        this.setupVideo();
        this.setupHeroAnimations();
        this.setupCounterAnimation();
        this.setupScrollAnimations();
    }

    setupVideo() {
        const desktopVideo = document.querySelector('.desktop-video');
        const mobileVideo = document.querySelector('.mobile-video');
        
        if (!desktopVideo || !mobileVideo) return;
        
        // Show appropriate video based on device
        this.adjustVideoForDevice();
        window.addEventListener('resize', () => this.adjustVideoForDevice());
        
        // Optimize video loading
        this.optimizeVideoLoading(desktopVideo);
        this.optimizeVideoLoading(mobileVideo);
    }

    adjustVideoForDevice() {
        const desktopVideo = document.querySelector('.desktop-video');
        const mobileVideo = document.querySelector('.mobile-video');
        
        if (window.innerWidth <= 768) {
            // Mobile device
            desktopVideo.style.display = 'none';
            mobileVideo.style.display = 'block';
            
            if (mobileVideo.paused) {
                mobileVideo.play().catch(e => {
                    console.log('Mobile video autoplay failed:', e);
                    this.showFallbackImage();
                });
            }
        } else {
            // Desktop device
            mobileVideo.style.display = 'none';
            desktopVideo.style.display = 'block';
            
            if (desktopVideo.paused) {
                desktopVideo.play().catch(e => {
                    console.log('Desktop video autoplay failed:', e);
                    this.showFallbackImage();
                });
            }
        }
    }

    optimizeVideoLoading(video) {
        video.setAttribute('preload', 'auto');
        
        video.addEventListener('loadeddata', () => {
            video.classList.add('loaded');
            console.log('Video loaded successfully');
        });
        
        video.addEventListener('waiting', () => {
            video.classList.add('buffering');
        });
        
        video.addEventListener('playing', () => {
            video.classList.remove('buffering');
        });
        
        video.addEventListener('error', () => {
            console.warn('Video failed to load');
            this.showFallbackImage();
        });
        
        // Loop video
        video.addEventListener('ended', () => {
            video.currentTime = 0;
            video.play();
        });
    }

    showFallbackImage() {
        const videoContainer = document.querySelector('.video-container');
        if (!videoContainer) return;
        
        const fallbackImg = videoContainer.querySelector('img');
        if (fallbackImg) {
            videoContainer.style.backgroundImage = `url(${fallbackImg.src})`;
            videoContainer.style.backgroundSize = 'cover';
            videoContainer.style.backgroundPosition = 'center';
            videoContainer.querySelectorAll('video').forEach(video => {
                video.style.display = 'none';
            });
        }
    }

    setupHeroAnimations() {
        // Animate hero content on load
        window.addEventListener('load', () => {
            const heroContent = document.querySelector('.hero-content');
            if (heroContent) {
                heroContent.style.animation = 'heroFadeIn 1s ease 0.3s forwards';
            }
        });
    }

    setupCounterAnimation() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        if (!statNumbers.length) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        statNumbers.forEach(stat => observer.observe(stat));
    }

    animateCounter(element) {
        const target = parseInt(element.getAttribute('data-count'));
        const isPercentage = element.textContent.includes('%');
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // 60fps
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            element.textContent = Math.floor(current) + (isPercentage ? '%' : '+');
            element.classList.add('counted');
        }, 16);
    }

    setupScrollAnimations() {
        // Parallax effect for hero section
        window.addEventListener('scroll', () => {
            this.applyParallax();
            this.applyScrollEffects();
        });
    }

    applyParallax() {
        const hero = document.querySelector('.hero');
        if (!hero) return;
        
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        if (scrolled < hero.offsetHeight) {
            hero.style.transform = `translateY(${rate}px)`;
        }
    }

    applyScrollEffects() {
        // Add scroll-based effects to elements
        const elements = document.querySelectorAll('[data-scroll-effect]');
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        
        elements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top + scrollY;
            const elementBottom = elementTop + element.offsetHeight;
            
            if (scrollY > elementTop - windowHeight * 0.8 && 
                scrollY < elementBottom) {
                const progress = (scrollY - elementTop + windowHeight * 0.8) / 
                                (element.offsetHeight + windowHeight * 0.6);
                this.applyScrollEffect(element, progress);
            }
        });
    }

    applyScrollEffect(element, progress) {
        const effect = element.getAttribute('data-scroll-effect');
        
        switch(effect) {
            case 'fade':
                element.style.opacity = 1 - progress;
                break;
            case 'slide-up':
                element.style.transform = `translateY(${progress * 50}px)`;
                break;
            case 'scale':
                const scale = 1 - (progress * 0.3);
                element.style.transform = `scale(${scale})`;
                break;
        }
    }
}

// Initialize homepage when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Homepage());
} else {
    new Homepage();
}

// Performance optimization for touch devices
if ('ontouchstart' in window) {
    // Add touch-specific optimizations
    document.documentElement.classList.add('touch-device');
    
    // Prevent 300ms delay on touch devices
    document.addEventListener('touchstart', function() {}, {passive: true});
}

// Handle reduced motion preference
const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
if (mediaQuery.matches) {
    document.documentElement.classList.add('reduced-motion');
}

mediaQuery.addEventListener('change', () => {
    if (mediaQuery.matches) {
        document.documentElement.classList.add('reduced-motion');
    } else {
        document.documentElement.classList.remove('reduced-motion');
    }
});

// Image preloading for critical images
function preloadCriticalImages() {
    const criticalImages = [
        'images/photo-1705321963943-de94bb3f0dd3.jfif',
        'images/photo-1594568773147-a072c75e71c6.jfif'
    ];
    
    criticalImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Preload images when idle
if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
        preloadCriticalImages();
    }, { timeout: 2000 });
} else {
    window.addEventListener('load', preloadCriticalImages);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes heroFadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .touch-device .service-card:hover,
    .touch-device .process-step:hover {
        transform: none;
    }
    
    .reduced-motion *,
    .reduced-motion *::before,
    .reduced-motion *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
`;
document.head.appendChild(style);
