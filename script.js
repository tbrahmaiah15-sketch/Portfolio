/* 
 * BRAHMAIAH TAMMISETTY - Professional Portfolio Script
 * Dynamic Animations, Custom Canvas Particles, Interactive Resume Customizer & UI controls
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Initialize Subsystems
    initCustomCursor();
    initScrollTracker();
    initParticleEngine();
    initTypingAnimation();
    initSkillsFiltering();
    initIntersectionObservers();
    initMobileNav();
});

/* ==========================================
   CUSTOM CURSOR LOGIC
   ========================================== */
function initCustomCursor() {
    const dot = document.getElementById('cursor-dot');
    const glow = document.getElementById('cursor-glow');
    
    if (!dot || !glow) return;

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;
        
        // Instant position for inner dot
        dot.style.left = `${posX}px`;
        dot.style.top = `${posY}px`;
        
        // Smooth transition for outer glow (lagged movement)
        glow.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 250, fill: 'forwards' });
    });

    // Check hover states on interactive links & buttons
    const interactiveElements = document.querySelectorAll('a, button, input, textarea, .filter-tab, .interactive-toggle-option');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('hovering');
        });
    });
}

/* ==========================================
   SCROLL TRACKER & STICKY NAVIGATION
   ========================================== */
function initScrollTracker() {
    const progressBar = document.getElementById('scroll-progress');
    const header = document.getElementById('header');
    const backToTop = document.getElementById('btn-back-to-top');

    window.addEventListener('scroll', () => {
        // Calculate scroll percentage
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        
        if (progressBar) {
            progressBar.style.width = `${scrollPercent}%`;
        }

        // Header sticky styles
        if (header) {
            if (scrollTop > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        // Back to top button visibility
        if (backToTop) {
            if (scrollTop > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
        
        // Active Navigation Link Highlighting based on viewport scroll
        highlightActiveSection();
    });
}

function highlightActiveSection() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    let currentSectionId = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
        }
    });
}

/* ==========================================
   DYNAMIC PARTICLE ENGINE (PURE JS & CANVAS)
   ========================================== */
function initParticleEngine() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    
    // Set viewport dimensions
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Coordinate state tracking for mouse interactions
    let mouse = {
        x: null,
        y: null,
        radius: 120
    };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Object construct
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.speedY = Math.random() * 0.4 - 0.2;
            this.color = Math.random() > 0.5 ? 'rgba(0, 217, 255, 0.4)' : 'rgba(124, 58, 237, 0.3)';
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce off edges
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;

            // Mouse proximity repulsion
            if (mouse.x != null && mouse.y != null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    const directionX = dx / distance;
                    const directionY = dy / distance;
                    this.x += directionX * force * 2;
                    this.y += directionY * force * 2;
                }
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Populate array
    function initParticles() {
        particlesArray = [];
        const numParticles = Math.floor((canvas.width * canvas.height) / 13000);
        for (let i = 0; i < numParticles; i++) {
            particlesArray.push(new Particle());
        }
    }
    initParticles();
    window.addEventListener('resize', initParticles);

    // Draw dynamic connectors between nearby particles
    function connectParticles() {
        for (let i = 0; i < particlesArray.length; i++) {
            for (let j = i + 1; j < particlesArray.length; j++) {
                let dx = particlesArray[i].x - particlesArray[j].x;
                let dy = particlesArray[i].y - particlesArray[j].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 110) {
                    let alpha = (110 - distance) / 110 * 0.15;
                    ctx.strokeStyle = `rgba(0, 217, 255, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                    ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    // Main animation loop (running at 60fps)
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        connectParticles();
        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================
   TYPING CYCLER ANIMATION
   ========================================== */
function initTypingAnimation() {
    const textTarget = document.getElementById('typing-text');
    if (!textTarget) return;

    const words = [
        "Senior DevOps Engineer",
        "Cloud Infrastructure Specialist",
        "Kubernetes & OpenShift Expert",
        "GitOps & Terraform Automator",
        "Site Reliability Engineer (SRE)"
    ];
    
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentWord = words[wordIdx];
        
        if (isDeleting) {
            textTarget.textContent = currentWord.substring(0, charIdx - 1);
            charIdx--;
            typingSpeed = 50; // Deleting goes faster
        } else {
            textTarget.textContent = currentWord.substring(0, charIdx + 1);
            charIdx++;
            typingSpeed = 120;
        }

        // State evaluation
        if (!isDeleting && charIdx === currentWord.length) {
            isDeleting = true;
            typingSpeed = 1800; // Hold word on screen
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            typingSpeed = 400; // Pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }
    
    // Start cycler
    setTimeout(type, 1000);
}

/* ==========================================
   SKILLS FILTERING ENGINE
   ========================================== */
function initSkillsFiltering() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.skill-visual-card');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filterVal = tab.getAttribute('data-filter');

            cards.forEach(card => {
                const category = card.getAttribute('data-cat');
                if (filterVal === 'all' || category === filterVal) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(15px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

/* ==========================================
   SCROLL REVEAL & COUNTERS (INTERSECTION OBSERVER)
   ========================================== */
function initIntersectionObservers() {
    // 1. Reveal Animations for Cards, Timelines & Certs
    const revealElements = document.querySelectorAll('.timeline-card, .skill-visual-card, .project-item-card, .counter-item-card, .cert-item-card');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // If it is a skill card, trigger progress bar animation
                const progressBar = entry.target.querySelector('.skill-bar-fill-indicator');
                if (progressBar) {
                    progressBar.style.width = progressBar.getAttribute('data-width');
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach(el => revealObserver.observe(el));

    // 2. Achievements Numerical Counters Animation
    const counterElements = document.querySelectorAll('.counter-metrics-num, .stat-num');
    
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const targetEl = entry.target;
                const endVal = parseFloat(targetEl.getAttribute('data-val') || targetEl.getAttribute('data-target'));
                const suffix = targetEl.getAttribute('data-suffix') || '';
                const decimals = parseInt(targetEl.getAttribute('data-decimals') || '0');
                
                animateCount(targetEl, 0, endVal, 2000, decimals, suffix);
                observer.unobserve(targetEl);
            }
        });
    }, { threshold: 0.2 });

    counterElements.forEach(el => counterObserver.observe(el));
}

function animateCount(element, start, end, duration, decimals = 0, suffix = '') {
    const range = end - start;
    let current = start;
    const increment = range / (duration / 16);
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            clearInterval(timer);
            element.textContent = end.toFixed(decimals) + suffix;
        } else {
            element.textContent = current.toFixed(decimals) + suffix;
        }
    }, 16);
}


/* ==========================================
   MOBILE NAVIGATION DRAWER
   ========================================== */
function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!toggle || !navbar) return;

    toggle.addEventListener('click', () => {
        navbar.classList.toggle('active');
        const icon = toggle.querySelector('i');
        if (icon) {
            if (navbar.classList.contains('active')) {
                icon.setAttribute('data-lucide', 'x');
            } else {
                icon.setAttribute('data-lucide', 'menu');
            }
            lucide.createIcons();
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navbar.classList.remove('active');
            const icon = toggle.querySelector('i');
            if (icon) {
                icon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            }
        });
    });
}
