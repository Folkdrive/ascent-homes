// Homepage Specific JavaScript
// Video optimization and hero animations

class Homepage {
    constructor() {
        this.init();
    }

    init() {
        this.setupVideo();
        this.setupTypingAnimation();
        this.setupCounterAnimation();
        this.setupScrollAnimations();
    }

    setupTypingAnimation() {
        const typingText = document.querySelector('.typing-text');
        
        if (typingText) {
            // Remove cursor after animation completes (3.5s typing + 4 blinks * 0.75s = ~6.5s total)
            setTimeout(() => {
                typingText.style.borderRight = 'none';
            }, 6500); // 6.5 seconds total
            
            // Also remove on mobile immediately (no animation on mobile)
            if (window.innerWidth <= 768) {
                typingText.style.borderRight = 'none';
                typingText.style.animation = 'none';
            }
            
            // Listen for resize to handle mobile/desktop switch
            window.addEventListener('resize', () => {
                if (window.innerWidth <= 768) {
                    typingText.style.borderRight = 'none';
                    typingText.style.animation = 'none';
                }
            });
        }
    }

    setupVideo() {
        const heroVideo = document.querySelector('.hero-video');
        
        if (!heroVideo) return;
        
        // Single video for all devices
        this.optimizeVideoLoading(heroVideo);
        
        // Adjust video playback
        heroVideo.play().catch(e => {
            console.log('Video autoplay failed:', e);
            this.showFallbackImage();
        });
        
        // Handle page visibility
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                heroVideo.pause();
            } else {
                heroVideo.play().catch(e => console.log('Video play failed:', e));
            }
        });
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
                element.classList.add('counted');
            }
            
            element.textContent = Math.floor(current) + (isPercentage ? '%' : '+');
        }, 16);
    }

    setupScrollAnimations() {
        // Parallax effect for hero section
        window.addEventListener('scroll', () => {
            this.applyParallax();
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
}

// Initialize homepage when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if we're on homepage by looking for hero section
    if (document.querySelector('.hero-video')) {
        new Homepage();
    }
});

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
    
    .typing-text {
        display: inline-block;
        overflow: hidden;
        border-right: 3px solid #e63946;
        white-space: nowrap;
        animation: 
            typing 3.5s steps(40, end) forwards,
            blink-caret .75s step-end 4;
        width: 0;
    }
    
    @keyframes typing {
        from { width: 0 }
        to { width: 100% }
    }
    
    @keyframes blink-caret {
        from, to { border-color: transparent }
        50% { border-color: #e63946; }
    }
    
    @media (max-width: 768px) {
        .typing-text {
            white-space: normal;
            border-right: none;
            animation: mobileFadeIn 1s ease 0.5s forwards;
            width: auto;
        }
        
        @keyframes mobileFadeIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    }
`;
document.head.appendChild(style);