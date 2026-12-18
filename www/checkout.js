// Paste the public Brain payment page URL here. Leave empty for WhatsApp orders.
const brainPaymentPage = "";
if (/^https:\/\/(?:www\.)?paystack\.com\/pay\/[A-Za-z0-9_-]+\/?$/.test(brainPaymentPage)) {
  document.querySelectorAll('[data-brain-order]').forEach(link => link.href = brainPaymentPage);
  document.querySelector('#order a').textContent = 'Pay with Paystack';
  document.querySelector('#order p').textContent = 'Check the final amount and currency on Paystack before paying.';
  document.querySelector('#purchase-info').textContent = 'Select Pay with Paystack to open the payment page. Check the price and currency before confirming. For help with access, contact NWZ Labs.';
}
