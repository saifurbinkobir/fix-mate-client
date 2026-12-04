import { authFetch, getApiUrl } from "@/lib/auth-fetch";
import type { ApiResponse, CheckoutSession, Payment } from "@/types";

async function readPaymentResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "The payment request failed.");
  }
  return result.data;
}

// Asks the server to open a Stripe Checkout session for one completed booking.
// The customer and the amount both come from the token and the booking.
export async function createCheckoutSession(bookingId: string) {
  const response = await authFetch(
    `${getApiUrl()}/api/payments/create-checkout-session`,
    {
      method: "POST",
      body: JSON.stringify({ bookingId }),
    }
  );

  const session = await readPaymentResponse<CheckoutSession>(response);
  if (!session?.url) throw new Error("Stripe did not return a checkout URL.");
  return session;
}

// Called by the success page. It saves the payment only if Stripe says "paid".
export async function verifyPayment(sessionId: string) {
  const response = await authFetch(
    `${getApiUrl()}/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
    { cache: "no-store" }
  );

  const payment = await readPaymentResponse<Payment>(response);
  if (!payment) throw new Error("The payment was not returned.");
  return payment;
}

export async function getCustomerPayments() {
  const response = await authFetch(`${getApiUrl()}/api/payments/my`, {
    cache: "no-store",
  });

  return (await readPaymentResponse<Payment[]>(response)) ?? [];
}
