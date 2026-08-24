/**
 * AURELIA ESTATE - INTERACTION & UI CONTROLLER
 * Handles scroll effects, modals, filters, notification popovers,
 * live metrics counter, and 3D card physics.
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------------------
    // 1. NAVBAR SCROLL EFFECT & ACTIVE SECTION HIGHLIGHTING
    // -------------------------------------------------------------------------
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navLinksContainer = document.getElementById('navLinks');

    function handleScroll() {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Section Detection
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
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

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Mobile Hamburger Menu
    if (hamburgerBtn && navLinksContainer) {
        hamburgerBtn.addEventListener('click', () => {
            navLinksContainer.classList.toggle('active');
        });

        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navLinksContainer.classList.remove('active');
            });
        });
    }

    // -------------------------------------------------------------------------
    // 2. NOTIFICATION POPOVER TOGGLE
    // -------------------------------------------------------------------------
    const notifBtn = document.getElementById('notifBtn');
    const notifDropdown = document.getElementById('notifDropdown');

    if (notifBtn && notifDropdown) {
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (!notifDropdown.contains(e.target) && !notifBtn.contains(e.target)) {
                notifDropdown.classList.remove('active');
            }
        });
    }

    // -------------------------------------------------------------------------
    // 3. METRICS COUNTER ANIMATION (ON INTERSECTION)
    // -------------------------------------------------------------------------
    const metricElements = document.querySelectorAll('.metric-number');
    let hasAnimatedMetrics = false;

    const observerMetrics = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasAnimatedMetrics) {
                hasAnimatedMetrics = true;
                animateMetrics();
            }
        });
    }, { threshold: 0.5 });

    const metricsContainer = document.querySelector('.hero-metrics-glass');
    if (metricsContainer) observerMetrics.observe(metricsContainer);

    function animateMetrics() {
        metricElements.forEach(el => {
            const target = parseFloat(el.getAttribute('data-target'));
            const isDecimal = target % 1 !== 0;
            const duration = 1800;
            const startTime = performance.now();

            function updateNumber(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentVal = easeOut * target;

                if (isDecimal) {
                    el.textContent = currentVal.toFixed(1);
                } else {
                    el.textContent = Math.floor(currentVal);
                }

                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                } else {
                    el.textContent = isDecimal ? target.toFixed(1) : target;
                }
            }

            requestAnimationFrame(updateNumber);
        });
    }

    // -------------------------------------------------------------------------
    // 4. APARTMENT CATEGORY FILTERING
    // -------------------------------------------------------------------------
    const filterButtons = document.querySelectorAll('.filter-btn');
    const aptCards = document.querySelectorAll('.apt-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            aptCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 250);
                }
            });
        });
    });

    // -------------------------------------------------------------------------
    // 5. 3D CARD TILT MICRO-INTERACTIONS
    // -------------------------------------------------------------------------
    const tiltCards = document.querySelectorAll('.interactive-tilt, .apt-card');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
        });
    });

    // -------------------------------------------------------------------------
    // 6. LOGIN MODAL & ROLE SWITCHER
    // -------------------------------------------------------------------------
    const loginBtn = document.getElementById('loginBtn');
    const loginModal = document.getElementById('loginModal');
    const closeLoginBtn = document.getElementById('closeLoginBtn');
    const roleTabs = document.querySelectorAll('.role-tab');

    window.openLoginModal = function() {
        if (loginModal) loginModal.classList.add('active');
    };

    if (loginBtn) {
        loginBtn.addEventListener('click', () => openLoginModal());
    }

    if (closeLoginBtn && loginModal) {
        closeLoginBtn.addEventListener('click', () => {
            loginModal.classList.remove('active');
        });

        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) loginModal.classList.remove('active');
        });
    }

    roleTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            roleTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const role = tab.getAttribute('data-role');
            showToast(`Switched portal mode to: ${role.toUpperCase()}`);
        });
    });

    // -------------------------------------------------------------------------
    // 7. APARTMENT DETAILS MODAL
    // -------------------------------------------------------------------------
    const aptModal = document.getElementById('aptModal');
    const closeAptBtn = document.getElementById('closeAptBtn');

    window.openAptModal = function(name, size, location, highlights) {
        if (!aptModal) return;
        document.getElementById('aptModalTitle').textContent = name;
        document.getElementById('aptModalSize').textContent = size;
        document.getElementById('aptModalLocation').textContent = location;
        document.getElementById('aptModalHighlights').textContent = highlights;
        aptModal.classList.add('active');
    };

    if (closeAptBtn && aptModal) {
        closeAptBtn.addEventListener('click', () => {
            aptModal.classList.remove('active');
        });

        aptModal.addEventListener('click', (e) => {
            if (e.target === aptModal) aptModal.classList.remove('active');
        });
    }

    window.triggerBookingInquiry = function() {
        if (aptModal) aptModal.classList.remove('active');
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
            const messageBox = document.getElementById('message');
            if (messageBox) {
                messageBox.value = `Hello, I would like to schedule a private tour for the residence suite. Please contact me with available slots.`;
                messageBox.focus();
            }
        }
    };

    // -------------------------------------------------------------------------
    // 8. ESCAPE KEY MODAL DISMISS
    // -------------------------------------------------------------------------
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (loginModal) loginModal.classList.remove('active');
            if (aptModal) aptModal.classList.remove('active');
            if (notifDropdown) notifDropdown.classList.remove('active');
        }
    });

    // -------------------------------------------------------------------------
    // 9. FORM SUBMISSION & QUICK ACTION HANDLERS
    // -------------------------------------------------------------------------
    window.handleFormSubmit = function(e) {
        e.preventDefault();
        const submitBtn = document.getElementById('submitBtn');
        const statusEl = document.getElementById('formStatus');
        const nameInput = document.getElementById('fullName');

        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Transmitting...</span>`;
        statusEl.innerHTML = `<span style="color: var(--gold-dark);"><i class="fa-solid fa-circle-notch fa-spin"></i> Routing to Executive Desk...</span>`;

        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span class="btn-text">Request Transmitted</span> <i class="fa-solid fa-check"></i>`;
            statusEl.innerHTML = `<span style="color: #2E7D32;"><i class="fa-solid fa-circle-check"></i> Thank you, ${nameInput.value || 'Resident'}. Your request #AUR-${Math.floor(1000 + Math.random() * 9000)} has been logged.</span>`;
            showToast(`Priority inquiry registered with Society Desk`);
            
            setTimeout(() => {
                document.getElementById('contactForm').reset();
                submitBtn.innerHTML = `<span class="btn-text">Transmit Request</span> <i class="fa-solid fa-paper-plane"></i>`;
                statusEl.innerHTML = '';
            }, 4500);
        }, 1200);
    };

    window.handleLoginSubmit = function(e) {
        e.preventDefault();
        showToast("Authenticating resident credentials with encrypted ledger...");
        setTimeout(() => {
            if (loginModal) loginModal.classList.remove('active');
            showToast("Welcome to Aurelia Sovereign Portal");
        }, 1000);
    };

    window.showQuickAction = function(message) {
        showToast(message);
    };

    // -------------------------------------------------------------------------
    // 10. TOAST NOTIFICATION SYSTEM
    // -------------------------------------------------------------------------
    window.showToast = function(msg) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fa-solid fa-crown"></i> <span>${msg}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    };
});
