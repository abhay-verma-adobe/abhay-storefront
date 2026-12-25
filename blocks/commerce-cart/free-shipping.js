import { events } from '@dropins/tools/event-bus.js';

export const FREE_SHIPPING_THRESHOLD = 50;

let message = null;
let subscribed = false;

/**
 * Visible only for a non-empty cart whose pre-tax, pre-shipping subtotal
 * (cart.subtotal.excludingTax.value) is <= threshold. Missing/invalid -> hidden.
 */
export function shouldShowFreeShippingMessage(cart) {
  if (!cart || !(cart.totalQuantity > 0)) return false;
  const subtotal = Number(cart.subtotal?.excludingTax?.value);
  if (!Number.isFinite(subtotal)) return false;
  return subtotal <= FREE_SHIPPING_THRESHOLD;
}

function update(cart) {
  if (message) message.hidden = !shouldShowFreeShippingMessage(cart);
}

// Singleton element: re-appending it on slot rerenders moves it, never duplicates it.
export default function createFreeShippingMessage() {
  if (!message) {
    message = document.createElement('div');
    message.className = 'cart__free-shipping-message';
    message.textContent = 'Free shipping on orders over $50';
    message.hidden = true;
  }

  if (!subscribed) {
    subscribed = true;
    // eager: true delivers the latest cart/data immediately, then on every change.
    events.on('cart/data', update, { eager: true });
  }

  return message;
}
