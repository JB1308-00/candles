(function () {
  const STORAGE_NEWSLETTER = "brunetti_newsletter_done";
  const SESSION_NEWSLETTER_DISMISS = "brunetti_newsletter_session";
  const STORAGE_CART = "brunetti_cart_qty";

  const PRODUCT_NAME = "Signature";
  const UNIT_PRICE = 42;

  const newsletterModal = document.getElementById("newsletter-modal");
  const newsletterClose = document.getElementById("newsletter-close");
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterEmail = document.getElementById("newsletter-email");
  const newsletterMsg = document.getElementById("newsletter-msg");

  const backdrop = document.getElementById("site-backdrop");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartOpen = document.getElementById("cart-open");
  const cartClose = document.getElementById("cart-close");
  const cartBody = document.getElementById("cart-body");
  const cartFooter = document.getElementById("cart-footer");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const cartCount = document.getElementById("cart-count");
  const checkoutBtn = document.getElementById("checkout-btn");
  const addToBag = document.getElementById("add-to-bag");

  function formatMoney(n) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);
  }

  function getQty() {
    const n = parseInt(localStorage.getItem(STORAGE_CART) || "0", 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function setQty(q) {
    const v = Math.max(0, Math.min(99, Math.floor(Number(q)) || 0));
    if (v === 0) localStorage.removeItem(STORAGE_CART);
    else localStorage.setItem(STORAGE_CART, String(v));
    renderCart();
  }

  function syncBodyLock() {
    const open =
      (newsletterModal && newsletterModal.classList.contains("is-open")) ||
      (cartDrawer && cartDrawer.classList.contains("is-open"));
    document.body.classList.toggle("is-locked", open);
  }

  function syncBackdrop() {
    if (!backdrop) return;
    backdrop.classList.toggle("is-visible", cartDrawer && cartDrawer.classList.contains("is-open"));
  }

  function renderCart() {
    const qty = getQty();
    if (cartCount) {
      cartCount.textContent = String(qty);
      cartCount.hidden = qty === 0;
    }
    if (!cartBody || !cartFooter || !cartSubtotal) return;

    if (qty === 0) {
      cartBody.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
      cartFooter.hidden = true;
      return;
    }

    cartFooter.hidden = false;
    const sub = qty * UNIT_PRICE;
    cartSubtotal.textContent = formatMoney(sub);

    cartBody.innerHTML = `
      <div class="cart-line">
        <div class="cart-line__info">
          <p class="cart-line__name">${PRODUCT_NAME}</p>
          <p class="cart-line__price">${formatMoney(UNIT_PRICE)} each</p>
          <div class="cart-line__controls">
            <div class="cart-line__qty">
              <button type="button" data-act="minus" aria-label="Decrease">−</button>
              <span>${qty}</span>
              <button type="button" data-act="plus" aria-label="Increase">+</button>
            </div>
            <button type="button" class="cart-line__remove" data-act="remove">Remove</button>
          </div>
        </div>
      </div>
    `;

    cartBody.querySelector('[data-act="minus"]').addEventListener("click", () => setQty(qty - 1));
    cartBody.querySelector('[data-act="plus"]').addEventListener("click", () => setQty(qty + 1));
    cartBody.querySelector('[data-act="remove"]').addEventListener("click", () => setQty(0));
  }

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    syncBackdrop();
    syncBodyLock();
  }

  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    syncBackdrop();
    syncBodyLock();
  }

  function openNewsletter() {
    if (!newsletterModal) return;
    if (localStorage.getItem(STORAGE_NEWSLETTER) === "1") return;
    if (sessionStorage.getItem(SESSION_NEWSLETTER_DISMISS) === "1") return;
    newsletterModal.classList.add("is-open");
    syncBodyLock();
    setTimeout(() => newsletterEmail && newsletterEmail.focus(), 200);
  }

  function closeNewsletter() {
    if (!newsletterModal) return;
    newsletterModal.classList.remove("is-open");
    if (newsletterMsg) {
      newsletterMsg.textContent = "";
      newsletterMsg.className = "nl-msg";
    }
    syncBodyLock();
  }

  function dismissNewsletterSession() {
    sessionStorage.setItem(SESSION_NEWSLETTER_DISMISS, "1");
    closeNewsletter();
  }

  if (cartOpen) cartOpen.addEventListener("click", openCart);
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (backdrop) {
    backdrop.addEventListener("click", () => {
      closeCart();
    });
  }

  if (addToBag) {
    addToBag.addEventListener("click", () => {
      setQty(getQty() + 1);
      openCart();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const qty = getQty();
      if (qty === 0) return;
      const total = formatMoney(qty * UNIT_PRICE);
      window.alert(
        `Order summary\n\n${PRODUCT_NAME} × ${qty}\nTotal: ${total}\n\nConnect this to Stripe or your store checkout when ready.`
      );
    });
  }

  if (newsletterClose) {
    newsletterClose.addEventListener("click", dismissNewsletterSession);
  }
  if (newsletterModal) {
    newsletterModal.addEventListener("click", (e) => {
      if (e.target === newsletterModal) dismissNewsletterSession();
    });
  }
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = (newsletterEmail && newsletterEmail.value.trim()) || "";
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (newsletterMsg) {
          newsletterMsg.textContent = "Please enter a valid email.";
          newsletterMsg.className = "nl-msg nl-msg--err";
        }
        return;
      }
      localStorage.setItem(STORAGE_NEWSLETTER, "1");
      if (newsletterMsg) {
        newsletterMsg.textContent = "You are on the list.";
        newsletterMsg.className = "nl-msg nl-msg--ok";
      }
      setTimeout(closeNewsletter, 900);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (newsletterModal && newsletterModal.classList.contains("is-open")) {
      dismissNewsletterSession();
      return;
    }
    closeCart();
  });

  renderCart();

  requestAnimationFrame(() => {
    openNewsletter();
  });
})();
