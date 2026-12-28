/* ==========================================================================
   GG POP — Shopping Cart, Wishlist & Coupons Manager
   Persists to LocalStorage and reads live products + coupons from Admin.
   ========================================================================== */

(function (global) {
  'use strict';

  const S = global.GGStorage;
  const P = global.GGProducts;

  function getCart() {
    return S.get(S.KEYS.CART, []);
  }

  function saveCart(items) {
    S.set(S.KEYS.CART, items);
    window.dispatchEvent(new CustomEvent('ggpop:cart-updated', { detail: items }));
  }

  function getWishlist() {
    return S.get(S.KEYS.WISHLIST, []);
  }

  function saveWishlist(ids) {
    S.set(S.KEYS.WISHLIST, ids);
    window.dispatchEvent(new CustomEvent('ggpop:wishlist-updated', { detail: ids }));
  }

  function addItem(productId, qty = 1) {
    const product = P.getById(productId);
    if (!product || product.stock <= 0 || product.status === 'Archived') {
      return { ok: false, message: 'Item is currently unavailable.' };
    }
    const cart = getCart();
    const existing = cart.find((i) => i.productId === productId);
    if (existing) {
      existing.qty = Math.min(product.stock, existing.qty + qty);
    } else {
      cart.push({ productId, qty: Math.min(product.stock, qty) });
    }
    saveCart(cart);
    S.SFX.play('add');
    return { ok: true, product };
  }

  function updateQty(productId, qty) {
    const product = P.getById(productId);
    const max = product ? Math.max(1, product.stock) : 99;
    let cart = getCart();
    if (qty <= 0) {
      cart = cart.filter((i) => i.productId !== productId);
    } else {
      cart = cart.map((i) =>
        i.productId === productId ? { ...i, qty: Math.min(max, qty) } : i
      );
    }
    saveCart(cart);
  }

  function removeItem(productId) {
    saveCart(getCart().filter((i) => i.productId !== productId));
  }

  function clearCart() {
    saveCart([]);
    clearCoupon();
  }

  function toggleWishlist(productId) {
    const list = getWishlist();
    const exists = list.includes(productId);
    const next = exists ? list.filter((id) => id !== productId) : [...list, productId];
    saveWishlist(next);
    return !exists;
  }

  function isWishlisted(productId) {
    return getWishlist().includes(productId);
  }

  function getActiveCoupon() {
    return S.get(S.KEYS.COUPON, null);
  }

  function clearCoupon() {
    S.set(S.KEYS.COUPON, null);
  }

  function applyCoupon(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { ok: false, message: 'Enter a coupon code.' };
    const coupons = S.getDiscounts();
    const found = coupons.find((c) => c.code.toUpperCase() === code);
    if (!found) return { ok: false, message: `Coupon "${code}" not found.` };
    if (found.status !== 'Active') return { ok: false, message: `Coupon "${code}" is ${found.status.toLowerCase()}.` };
    if (found.expires && found.expires < S.todayISO()) return { ok: false, message: `Coupon "${code}" has expired.` };
    if (found.usageLimit && found.used >= found.usageLimit) return { ok: false, message: `Coupon "${code}" usage limit reached.` };
    S.set(S.KEYS.COUPON, found);
    return { ok: true, coupon: found, message: `Applied ${found.code}!` };
  }

  function getDetailedItems() {
    const products = P.getAll();
    return getCart()
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        return { ...entry, product, lineTotal: Number(product.price) * entry.qty };
      })
      .filter(Boolean);
  }

  function getTotals() {
    const items = getDetailedItems();
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const coupon = getActiveCoupon();
    let discountAmount = 0;

    if (coupon && subtotal > 0) {
      if (coupon.type === 'percent') {
        discountAmount = subtotal * (Number(coupon.value) / 100);
      } else {
        discountAmount = Math.min(subtotal, Number(coupon.value));
      }
    }

    const total = Math.max(0, subtotal - discountAmount);
    const hasPhysical = items.some((i) => i.product.type === 'figure');
    return {
      items,
      count,
      subtotal,
      discountAmount,
      coupon,
      shippingLabel: hasPhysical ? 'Standard · Free' : 'Digital · Free',
      total
    };
  }

  global.GGCart = {
    getCart,
    getDetailedItems,
    getTotals,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    getWishlist,
    toggleWishlist,
    isWishlisted,
    getActiveCoupon,
    applyCoupon,
    clearCoupon
  };
})(window);
