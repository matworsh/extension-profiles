// ExtensionPay placeholder. Replace the product id.
const EXTENSIONPAY_ID = 'your_extensionpay_id';

// eslint-disable-next-line no-undef
const extpay = ExtPay(EXTENSIONPAY_ID);

export async function isPaidUser() {
  const user = await extpay.getUser();
  return user.paid === true;
}

export function openPaywall() {
  extpay.openPaymentPage();
}

export function getExtPay() {
  return extpay;
}
