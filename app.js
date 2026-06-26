document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Initial Loader Fade Out (Completed under 500ms threshold)
  const loader = document.getElementById('initial-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('fade-out');
    }, 100); // 100ms delay to allow visual transition, well within the 500ms orchestration budget
  }

  // 2. Mobile Menu Navigation Trigger
  const hamburger = document.getElementById('hamburger-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      hamburger.classList.toggle('active');
      // Simple accessibility check
      const isOpen = mobileNav.classList.contains('open');
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close mobile nav when clicking a nav link
    const mobileLinks = mobileNav.querySelectorAll('.mobile-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Case Studies Tab Selector
  const caseItems = document.querySelectorAll('.case-visual-item');
  const caseBlocks = document.querySelectorAll('.case-detail-block');
  
  caseItems.forEach(item => {
    item.addEventListener('click', () => {
      const caseName = item.getAttribute('data-case');
      
      // Toggle visual selector active class
      caseItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      // Toggle description block active class
      caseBlocks.forEach(block => {
        if (block.id === `case-${caseName}`) {
          block.classList.add('active');
        } else {
          block.classList.remove('active');
        }
      });
    });
  });

  // 4. Feature Tabs (Discovery / Analysis / Training / Deploy)
  const tabBtns = document.querySelectorAll('.tab-nav-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const controlId = btn.getAttribute('aria-controls');
      
      // Update tab button states
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Update panel visibility
      tabPanels.forEach(panel => {
        if (panel.id === controlId) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
    });
  });

  // 5. FAQ Accordion Panels
  const faqHeaders = document.querySelectorAll('.faq-header');
  const faqPanels = document.querySelectorAll('.faq-panel');

  faqHeaders.forEach((header, idx) => {
    header.addEventListener('click', () => {
      const panel = faqPanels[idx];
      const isExpanded = header.classList.contains('expanded');

      // Close all other panels for clean accordion behavior
      faqHeaders.forEach((h, i) => {
        if (i !== idx) {
          h.classList.remove('expanded');
          faqPanels[i].style.maxHeight = null;
        }
      });

      // Toggle current panel
      if (isExpanded) {
        header.classList.remove('expanded');
        panel.style.maxHeight = null;
      } else {
        header.classList.add('expanded');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // 6. Feature 1: Performance-Isolated Pricing Matrix
  const pricingMatrix = {
    baseRates: {
      starter: 29.00,
      professional: 79.00,
      enterprise: 199.00
    },
    currencies: {
      USD: { symbol: '$', rate: 1.0 },
      EUR: { symbol: '€', rate: 0.92 },
      INR: { symbol: '₹', rate: 83.5 }
    },
    discount: 0.20 // 20% discount on Annual billing
  };

  let activeCurrency = 'USD';
  let isAnnual = false;

  // Select DOM inputs
  const billingToggle = document.getElementById('billing-toggle');
  const currencyBtns = document.querySelectorAll('.currency-btn');

  // Select isolated price DOM nodes
  const prices = {
    starter: document.getElementById('price-starter'),
    professional: document.getElementById('price-professional'),
    enterprise: document.getElementById('price-enterprise')
  };
  const symbols = {
    starter: document.getElementById('symbol-starter'),
    professional: document.getElementById('symbol-professional'),
    enterprise: document.getElementById('symbol-enterprise')
  };
  const periods = {
    starter: document.getElementById('period-starter'),
    professional: document.getElementById('period-professional'),
    enterprise: document.getElementById('period-enterprise')
  };

  // Dedicated pricing update function: Strictly isolated to specific price text nodes
  function updateIsolatedPriceNodes() {
    const rateData = pricingMatrix.currencies[activeCurrency];
    const multiplier = rateData.rate;
    const symbol = rateData.symbol;
    const periodText = isAnnual ? '/mo (billed annually)' : '/mo';

    // Loop through each tier and calculate price
    Object.keys(pricingMatrix.baseRates).forEach(tier => {
      const base = pricingMatrix.baseRates[tier];
      let calculated = base * multiplier;
      
      if (isAnnual) {
        calculated = calculated * (1 - pricingMatrix.discount);
      }

      // Format price beautifully: round INR, show 2 decimals for USD/EUR
      let formattedPrice = '';
      if (activeCurrency === 'INR') {
        formattedPrice = Math.round(calculated).toLocaleString('en-IN');
      } else {
        formattedPrice = calculated.toFixed(2);
      }

      // Directly update the targeted DOM nodes to satisfy the re-render protection guardrail
      if (prices[tier]) prices[tier].textContent = formattedPrice;
      if (symbols[tier]) symbols[tier].textContent = symbol;
      if (periods[tier]) periods[tier].textContent = periodText;
    });
  }

  // Bind Switcher Event Listeners
  if (billingToggle) {
    billingToggle.addEventListener('change', () => {
      isAnnual = billingToggle.checked;
      updateIsolatedPriceNodes();
    });
  }

  currencyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currency = btn.getAttribute('data-currency');
      if (currency) {
        activeCurrency = currency;
        
        // Toggle button states
        currencyBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        updateIsolatedPriceNodes();
      }
    });
  });

  // Run initial calculation update
  updateIsolatedPriceNodes();


  // 7. Feature 2: Bento-to-Accordion Resize Context Lock
  const bentoCards = document.querySelectorAll('.bento-node');
  const accordionHdrs = document.querySelectorAll('#mobile-accordion .accordion-header');
  const accordionPnls = document.querySelectorAll('#mobile-accordion .accordion-panel');

  let activeIndex = 0; // State variable tracking context index (0: system load, 1: SLA, 2: Token, 3: Growth)

  // A. Bento Hover/Focus Handlers (Desktop Viewport)
  bentoCards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      activeIndex = idx;
      updateBentoVisualState();
    });
    card.addEventListener('focusin', () => {
      activeIndex = idx;
      updateBentoVisualState();
    });
  });

  function updateBentoVisualState() {
    bentoCards.forEach((card, idx) => {
      if (idx === activeIndex) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  }

  // B. Accordion Click Handlers (Mobile Viewport)
  accordionHdrs.forEach((header, idx) => {
    header.addEventListener('click', () => {
      const panel = accordionPnls[idx];
      const isExpanded = header.classList.contains('expanded');

      if (isExpanded) {
        // Toggle off
        header.classList.remove('expanded');
        panel.style.maxHeight = null;
      } else {
        // Toggle on & close others
        activeIndex = idx;
        updateAccordionVisualState();
      }
    });
  });

  function updateAccordionVisualState() {
    accordionPnls.forEach((panel, idx) => {
      const header = accordionHdrs[idx];
      if (idx === activeIndex) {
        header.classList.add('expanded');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        header.classList.remove('expanded');
        panel.style.maxHeight = null;
      }
    });
  }

  // C. Resizing Context Lock Constraint
  // Transfer state when viewport resizes past the mobile/desktop breakpoint (767px)
  let isMobile = window.innerWidth <= 767;

  window.addEventListener('resize', () => {
    const currentIsMobile = window.innerWidth <= 767;
    if (currentIsMobile !== isMobile) {
      isMobile = currentIsMobile;
      if (isMobile) {
        // Transitioned to Mobile -> Open corresponding accordion panel smoothly
        updateAccordionVisualState();
      } else {
        // Transitioned to Desktop -> Highlight corresponding Bento card index
        updateBentoVisualState();
      }
    }
  });

  // Run initial state highlights on start
  if (isMobile) {
    updateAccordionVisualState();
  } else {
    updateBentoVisualState();
  }

});
