import type { ApiResponse, CheckoutSession, Payment } from "@/types";

function getApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  return apiUrl;
}

async function readPaymentResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "The payment request failed.");
  }
  return result.data;
}

// Asks the server to open a Stripe Checkout session for one completed booking.
// The server reads the amount from the booking, so we only send the id.
export async function createCheckoutSession(bookingId: string, customerEmail: string) {
  const response = await fetch(`${getApiUrl()}/api/payments/create-checkout-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId, customerEmail }),
  });

  const session = await readPaymentResponse<CheckoutSession>(response);
  if (!session?.url) throw new Error("Stripe did not return a checkout URL.");
  return session;
}

// Called by the success page. It saves the payment only if Stripe says "paid".
export async function verifyPayment(sessionId: string) {
  const response = await fetch(
    `${getApiUrl()}/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
    { cache: "no-store" }
  );

  const payment = await readPaymentResponse<Payment>(response);
  if (!payment) throw new Error("The payment was not returned.");
  return payment;
}

export async function getCustomerPayments(customerEmail: string) {
  const response = await fetch(
    `${getApiUrl()}/api/payments/my?customerEmail=${encodeURIComponent(customerEmail)}`,
    { cache: "no-store" }
  );

  return (await readPaymentResponse<Payment[]>(response)) ?? [];
}
