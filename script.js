/* ============================================
   GlitzUp Fashion — Main JavaScript
   Cart, Filters, Slider, Form, Dark Mode,
   Scroll Reveal, Loading Screen
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // =============================================
  // 1. LOADING SCREEN
  // =============================================
  const loadingScreen = document.getElementById('loadingScreen');
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (loadingScreen) loadingScreen.classList.add('hidden');
    }, 600);
  });

  // =============================================
  // 2. NAVBAR — Scroll Effect & Mobile Toggle
  // =============================================
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Sticky navbar background on scroll
  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
  });
  // Fire once on load in case page is already scrolled
  if (navbar && window.scrollY > 50) navbar.classList.add('scrolled');

  // Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // =============================================
  // 3. DARK MODE TOGGLE
  // =============================================
  const darkModeToggle = document.getElementById('darkModeToggle');
  const body = document.body;

  // Check saved preference
  if (localStorage.getItem('glitzup-dark') === 'true') {
    body.classList.add('dark');
    updateDarkIcon(true);
  }

  if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
      body.classList.toggle('dark');
      const isDark = body.classList.contains('dark');
      localStorage.setItem('glitzup-dark', isDark);
      updateDarkIcon(isDark);
    });
  }

  function updateDarkIcon(isDark) {
    if (!darkModeToggle) return;
    const icon = darkModeToggle.querySelector('i');
    if (icon) {
      icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    }
  }

  // =============================================
  // 4. SCROLL REVEAL — IntersectionObserver
  // =============================================
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // =============================================
  // 5. TESTIMONIAL SLIDER
  // =============================================
  const testimonialTrack = document.getElementById('testimonialTrack');
  const testimonialDots = document.getElementById('testimonialDots');
  let currentSlide = 0;
  let slideCount = 0;
  let autoSlideInterval;

  if (testimonialTrack && testimonialDots) {
    const slides = testimonialTrack.children;
    slideCount = slides.length;

    function goToSlide(index) {
      currentSlide = index;
      testimonialTrack.style.transform = `translateX(-${index * 100}%)`;
      // Update dots
      testimonialDots.querySelectorAll('.dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
    }

    // Dot click handlers
    testimonialDots.querySelectorAll('.dot').forEach(dot => {
      dot.addEventListener('click', () => {
        goToSlide(parseInt(dot.dataset.index));
        resetAutoSlide();
      });
    });

    // Auto-advance
    function startAutoSlide() {
      autoSlideInterval = setInterval(() => {
        goToSlide((currentSlide + 1) % slideCount);
      }, 5000);
    }

    function resetAutoSlide() {
      clearInterval(autoSlideInterval);
      startAutoSlide();
    }

    startAutoSlide();
  }

  // =============================================
  // 6. PRODUCT FILTERING (Shop Page)
  // =============================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productGrid = document.getElementById('productGrid');

  if (filterBtns.length > 0 && productGrid) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        const cards = productGrid.querySelectorAll('.product-card');

        cards.forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.classList.remove('hide');
            card.style.animation = 'fadeIn 0.4s ease forwards';
          } else {
            card.classList.add('hide');
          }
        });
      });
    });
  }

  // =============================================
  // 7. CART SYSTEM
  // =============================================
  let cart = JSON.parse(localStorage.getItem('glitzup-cart') || '[]');

  const cartToggle = document.getElementById('cartToggle');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartItems = document.getElementById('cartItems');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');

  // Open / close cart
  function openCart() {
    if (cartSidebar) cartSidebar.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    if (cartSidebar) cartSidebar.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (cartToggle) cartToggle.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Add to cart
  document.querySelectorAll('.quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const { name, price, img } = btn.dataset;

      // Check if already in cart
      const existing = cart.find(item => item.name === name);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ name, price: parseFloat(price), img, qty: 1 });
      }

      saveCart();
      renderCart();
      openCart();

      // Pop animation on button
      btn.classList.add('added');
      setTimeout(() => btn.classList.remove('added'), 400);

      // Bump badge
      if (cartCount) {
        cartCount.classList.add('bump');
        setTimeout(() => cartCount.classList.remove('bump'), 350);
      }
    });
  });

  // Remove from cart
  function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
    renderCart();
  }

  // Save cart to localStorage
  function saveCart() {
    localStorage.setItem('glitzup-cart', JSON.stringify(cart));
  }

  // Render cart UI
  function renderCart() {
    if (!cartItems) return;

    // Update count badge
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCount) cartCount.textContent = totalItems;

    // Update total price
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (cartTotal) cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

    // Build items HTML
    if (cart.length === 0) {
      if (cartEmpty) cartEmpty.style.display = 'block';
      // Remove any item elements
      cartItems.querySelectorAll('.cart-item').forEach(el => el.remove());
      return;
    }

    if (cartEmpty) cartEmpty.style.display = 'none';

    // Remove old items
    cartItems.querySelectorAll('.cart-item').forEach(el => el.remove());

    cart.forEach(item => {
      const el = document.createElement('div');
      el.classList.add('cart-item');
      el.innerHTML = `
        <img src="${item.img}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p class="cart-item-price">$${item.price.toFixed(2)} × ${item.qty}</p>
        </div>
        <button class="cart-item-remove" data-name="${item.name}" aria-label="Remove ${item.name}">&times;</button>
      `;
      cartItems.appendChild(el);

      el.querySelector('.cart-item-remove').addEventListener('click', () => {
        removeFromCart(item.name);
      });
    });
  }

  // Initial render
  renderCart();

  // =============================================
  // 8. CONTACT FORM VALIDATION (About Page)
  // =============================================
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('contactName');
      const emailInput = document.getElementById('contactEmail');
      const messageInput = document.getElementById('contactMessage');
      let isValid = true;

      // Reset errors
      contactForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

      // Validate name
      if (!nameInput.value.trim()) {
        nameInput.closest('.form-group').classList.add('error');
        isValid = false;
      }

      // Validate email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value.trim())) {
        emailInput.closest('.form-group').classList.add('error');
        isValid = false;
      }

      // Validate message
      if (!messageInput.value.trim()) {
        messageInput.closest('.form-group').classList.add('error');
        isValid = false;
      }

      if (isValid) {
        contactForm.style.display = 'none';
        if (formSuccess) formSuccess.classList.add('show');

        // Reset after 4 seconds
        setTimeout(() => {
          contactForm.reset();
          contactForm.style.display = '';
          if (formSuccess) formSuccess.classList.remove('show');
        }, 4000);
      }
    });
  }

  // =============================================
  // 9. NEWSLETTER FORM (Home Page)
  // =============================================
  const newsletterForm = document.getElementById('newsletterForm');

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const btn = newsletterForm.querySelector('button');

      if (input && input.value.trim()) {
        const originalText = btn.textContent;
        btn.textContent = '✓ Subscribed!';
        btn.style.background = 'linear-gradient(135deg, #2ed573, #7bed9f)';
        input.value = '';

        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
        }, 3000);
      }
    });
  }

  // =============================================
  // 10. SMOOTH SCROLL for anchor links
  // =============================================
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

}); // END DOMContentLoaded
