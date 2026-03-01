// GebäudeManagement Xavier - Main JavaScript File
// Interactive functionality for the luxury building management website

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    initScrollAnimations();
    initNavigation();
    initServiceCalculator();
    initContactForm();
    initServiceFilters();
    initFAQ();
    initTestimonialSlider();
    initStatusUpdates();
    initParticleBackground();
}

// Scroll Animations
function initScrollAnimations() {
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Navigation
// Navigation
function initNavigation() {
    // Hamburger Menu Toggle
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function(e) {
            e.stopPropagation();
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a nav link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInsideNav = navMenu.contains(event.target);
            const isClickOnHamburger = hamburger.contains(event.target);
            
            if (!isClickInsideNav && !isClickOnHamburger && navMenu.classList.contains('active')) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}
// Service Calculator
function initServiceCalculator() {
    const calculatorForm = document.getElementById('calculatorForm');
    const resultContainer = document.getElementById('resultContainer');
    const resultPrice = document.getElementById('resultPrice');
    const resultDescription = document.getElementById('resultDescription');

    if (calculatorForm) {
        calculatorForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(calculatorForm);
            const propertyType = formData.get('propertyType') || document.getElementById('propertyType').value;
            const propertySize = parseInt(formData.get('propertySize') || document.getElementById('propertySize').value);
            const serviceLevel = formData.get('serviceLevel') || document.getElementById('serviceLevel').value;
            const location = formData.get('location') || document.getElementById('location').value;

            if (!propertyType || !propertySize || !serviceLevel || !location) {
                showMessage('Bitte füllen Sie alle Felder aus.', 'error');
                return;
            }

            const price = calculatePrice(propertyType, propertySize, serviceLevel, location);
            displayPriceResult(price, propertyType, serviceLevel);
        });
    }

    function calculatePrice(propertyType, size, level, location) {
        let basePrice = 2.5; // Base price per m²
        
        // Property type multiplier
        const typeMultipliers = {
            'residential': 1.0,
            'commercial': 1.3,
            'industrial': 1.5,
            'mixed': 1.2
        };
        
        // Service level multiplier
        const levelMultipliers = {
            'basic': 1.0,
            'premium': 1.5,
            'full': 2.0
        };
        
        // Location multiplier
        const locationMultipliers = {
            'berlin': 1.2,
            'munich': 1.3,
            'hamburg': 1.1,
            'frankfurt': 1.2,
            'cologne': 1.0,
            'other': 0.9
        };

        const finalPrice = basePrice * 
            (typeMultipliers[propertyType] || 1) * 
            (levelMultipliers[level] || 1) * 
            (locationMultipliers[location] || 1) * 
            size;

        return Math.round(finalPrice);
    }

    function displayPriceResult(price, propertyType, serviceLevel) {
        resultPrice.textContent = `€${price.toLocaleString()}`;
        
        const serviceLevelText = {
            'basic': 'Basic-Service-Paket',
            'premium': 'Premium-Service-Paket',
            'full': 'Full-Service-Paket'
        };

        const propertyTypeText = {
            'residential': 'Wohnimmobilie',
            'commercial': 'Gewerbeimmobilie',
            'industrial': 'Industrieimmobilie',
            'mixed': 'Gemischt genutzte Immobilie'
        };

        resultDescription.textContent = 
            `Geschätzte monatliche Kosten für Ihre ${propertyTypeText[propertyType]} mit dem ${serviceLevelText[serviceLevel]}. 
            Diese Schätzung basiert auf Standardpreisen und kann je nach spezifischen Anforderungen variieren.`;
        
        resultContainer.classList.add('show');
        
        // Smooth scroll to result
        resultContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Contact Form
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const messageContainer = document.getElementById('messageContainer');

    if (contactForm) {
        // If the form is marked as native (data-native), do not intercept submit — let browser post to server.
        if (contactForm.hasAttribute && contactForm.hasAttribute('data-native')) {
            return; // allow native form submit to backend (server will log it)
        }
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());

            // Validate required fields
            const requiredFields = ['salutation', 'firstName', 'lastName', 'email', 'inquiryType', 'subject', 'message'];
            let isValid = true;

            // clear previous error states
            requiredFields.forEach(field => {
                const input = document.getElementById(field);
                if (input) input.classList.remove('field-error');
            });

            requiredFields.forEach(field => {
                if (!data[field] || data[field].trim() === '') {
                    isValid = false;
                    const input = document.getElementById(field);
                    if (input) input.classList.add('field-error');
                }
            });

            if (!isValid) {
                showMessage('Bitte füllen Sie alle Pflichtfelder aus.', 'error', messageContainer);
                return;
            }

            // Submit via AJAX
            submitContactForm(data, messageContainer).then((ok) => {
                if (ok) {
                    // success visual
                    const container = document.querySelector('.form-container');
                    if (container) {
                        container.classList.add('form-success');
                        setTimeout(() => container.classList.remove('form-success'), 1400);
                    }
                    showMessage('Nachricht wurde gesendet', 'success', messageContainer);
                }
            });
        });
    }
}

function submitContactForm(data, container) {
    showMessage('Ihre Nachricht wird gesendet...', 'info', container);

    const API_BASE = (window.API_BASE !== undefined) ? window.API_BASE : '';
    const url = (API_BASE ? API_BASE.replace(/\/$/, '') : '') + '/api/contact';

    return fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data),
    })
    .then(async (resp) => {
        const text = await resp.text();
        let json = null;
        try {
            json = text ? JSON.parse(text) : null;
        } catch (err) {
            json = null;
        }

        if (!resp.ok) {
            const errMsg = (json && json.error) ? json.error : (text || `Server returned ${resp.status}`);
            showMessage('Fehler beim Senden: ' + errMsg, 'error', container);
            return false;
        }

        // success
        const form = document.getElementById('contactForm');
        if (form) form.reset();
        return true;
    })
    .catch((err) => {
        console.error('Network error sending contact form:', err);
        showMessage('Der Server ist nicht erreichbar. Bitte prüfen Sie Ihre Verbindung.', 'error', container);
        return false;
    });
}

function showMessage(text, type, container = null) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type} show`;
    messageDiv.textContent = text;
    
    if (container) {
        container.innerHTML = '';
        container.appendChild(messageDiv);
    } else {
        // For calculator messages
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        document.body.appendChild(messageDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }
}

// Service Filters
function initServiceFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    if (filterButtons.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                
                // Update active button
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Filter cards
                serviceCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    
                    if (filter === 'all' || category === filter) {
                        card.style.display = 'block';
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(20px)';
                        
                        setTimeout(() => {
                            card.style.transition = 'all 0.3s ease';
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 100);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'translateY(-20px)';
                        
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }
}

// FAQ Functionality
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const toggle = item.querySelector('.faq-toggle');
        
        if (question) {
            question.addEventListener('click', function() {
                const isActive = item.classList.contains('active');
                
                // Close all other FAQ items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                    }
                });
                
                // Toggle current item
                if (isActive) {
                    item.classList.remove('active');
                } else {
                    item.classList.add('active');
                }
            });
        }
    });
}

// Testimonial Slider
function initTestimonialSlider() {
    const slider = document.getElementById('testimonial-slider');
    
    if (slider && typeof Splide !== 'undefined') {
        new Splide(slider, {
            type: 'loop',
            perPage: 1,
            autoplay: true,
            interval: 5000,
            pauseOnHover: true,
            arrows: false,
            pagination: true,
            gap: '2rem',
            breakpoints: {
                768: {
                    perPage: 1,
                }
            }
        }).mount();
    }
}

// Status Updates (Simulated)
function initStatusUpdates() {
    const statusIndicators = document.querySelectorAll('.status-indicator');
    
    // Simulate status changes every 30 seconds
    setInterval(() => {
        statusIndicators.forEach(indicator => {
            if (Math.random() > 0.8) { // 20% chance to change status
                const statuses = ['online', 'busy', 'emergency'];
                const currentStatus = indicator.classList[1];
                const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
                
                indicator.classList.remove(currentStatus);
                indicator.classList.add(newStatus);
            }
        });
    }, 30000);
}

// Particle Background Effect
function initParticleBackground() {
    const heroSection = document.querySelector('.hero');
    
    if (heroSection && typeof p5 !== 'undefined') {
        // Create canvas for particle effect
        const canvas = document.createElement('div');
        canvas.id = 'particle-canvas';
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.zIndex = '1';
        canvas.style.opacity = '0.3';
        
        heroSection.appendChild(canvas);
        
        // Simple particle system
        new p5((p) => {
            let particles = [];
            
            p.setup = function() {
                p.createCanvas(heroSection.offsetWidth, heroSection.offsetHeight);
                
                // Create particles
                for (let i = 0; i < 50; i++) {
                    particles.push({
                        x: p.random(p.width),
                        y: p.random(p.height),
                        vx: p.random(-0.5, 0.5),
                        vy: p.random(-0.5, 0.5),
                        size: p.random(2, 6)
                    });
                }
            };
            
            p.draw = function() {
                p.clear();
                
                // Update and draw particles
                particles.forEach(particle => {
                    particle.x += particle.vx;
                    particle.y += particle.vy;
                    
                    // Wrap around edges
                    if (particle.x < 0) particle.x = p.width;
                    if (particle.x > p.width) particle.x = 0;
                    if (particle.y < 0) particle.y = p.height;
                    if (particle.y > p.height) particle.y = 0;
                    
                    // Draw particle
                    p.fill(255, 255, 255, 100);
                    p.noStroke();
                    p.ellipse(particle.x, particle.y, particle.size);
                });
                
                // Draw connections
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const dist = p.dist(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                        if (dist < 100) {
                            p.stroke(255, 255, 255, 50 * (1 - dist / 100));
                            p.strokeWeight(1);
                            p.line(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                        }
                    }
                }
            };
            
            p.windowResized = function() {
                p.resizeCanvas(heroSection.offsetWidth, heroSection.offsetHeight);
            };
        }, 'particle-canvas');
    }
}

// Utility Functions
function debounce(func, wait) {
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

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Performance optimization
window.addEventListener('resize', debounce(() => {
    // Recalculate layouts if needed
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        heroSection.style.height = window.innerHeight + 'px';
    }
}, 250));

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    // In production, send error to logging service
});

// Service Worker Registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Uncomment when service worker is implemented
        // navigator.serviceWorker.register('/sw.js');
    });
}

// Analytics tracking (placeholder)
function trackEvent(category, action, label = '') {
    // In production, integrate with analytics service
    console.log('Analytics Event:', { category, action, label });
}

// Export functions for external use
window.GebaudeManagementXavierApp = {
    showMessage,
    trackEvent,
    calculatePrice: function(propertyType, size, level, location) {
        return calculatePrice(propertyType, size, level, location);
    }
};

