"use client";

import { useEffect, useState } from "react";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { getCustomerPayments } from "@/lib/payment-api";
import type { Payment } from "@/types";

function formatPaidAt(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(date));
}

export default function CustomerPaymentsPage() {
  const user = useDashboardUser();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadPayments() {
      try {
        setPayments(await getCustomerPayments(user.email));
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load your payments."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadPayments();
  }, [user.email]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Customer workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Payment History</h1>
          <p className="mt-2 text-slate-600">Every repair you have paid for.</p>
        </header>

        {isLoading ? <p className="text-slate-600">Loading payments...</p> : null}
        {errorMessage ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p>
        ) : null}

        {!isLoading && !errorMessage && payments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
            You have not paid for any repair yet.
          </div>
        ) : null}

        {!isLoading && !errorMessage && payments.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Service</th>
                  <th scope="col" className="px-4 py-3 font-medium">Technician</th>
                  <th scope="col" className="px-4 py-3 font-medium">Paid on</th>
                  <th scope="col" className="px-4 py-3 font-medium">Amount</th>
                  <th scope="col" className="px-4 py-3 font-medium">Transaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{payment.serviceTitle}</td>
                    <td className="px-4 py-3 text-slate-600">{payment.technicianName}</td>
                    <td className="px-4 py-3 text-slate-600">{formatPaidAt(payment.paidAt)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ${payment.amount.toFixed(2)}
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3 font-mono text-xs text-slate-500">
                      {payment.transactionId || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
