"use client";

import { useEffect, useState } from "react";
import { Receipt } from "lucide-react";

import { LoadingState } from "@/components/shared/loading-state";
import { getAdminPayments } from "@/lib/admin-api";
import type { Payment } from "@/types";

function formatPaidAt(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadPayments() {
      try {
        const summary = await getAdminPayments();
        setPayments(summary.payments);
        setTotalRevenue(summary.totalRevenue);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load transactions."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadPayments();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Admin workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Transactions</h1>
          <p className="mt-2 text-slate-600">
            Every payment saved by FixMate, with the total revenue collected.
          </p>
        </header>

        {/* Total revenue sits above the table, as the guide requires. */}
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
              <Receipt className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-500">Total revenue</p>
              <p className="text-3xl font-bold text-slate-950">${totalRevenue.toFixed(2)}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            {payments.length} payment{payments.length === 1 ? "" : "s"} received
          </p>
        </article>

        {isLoading ? <LoadingState label="Loading transactions..." /> : null}
        {errorMessage ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
            {errorMessage}
          </p>
        ) : null}

        {!isLoading && !errorMessage && payments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
            No payments have been made yet.
          </div>
        ) : null}

        {!isLoading && !errorMessage && payments.length > 0 ? (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Technician</th>
                  <th scope="col" className="px-4 py-3 font-medium">Service</th>
                  <th scope="col" className="px-4 py-3 font-medium">Amount</th>
                  <th scope="col" className="px-4 py-3 font-medium">Transaction ID</th>
                  <th scope="col" className="px-4 py-3 font-medium">Payment date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{payment.customerName}</p>
                      <p className="text-xs text-slate-500">{payment.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{payment.technicianName}</td>
                    <td className="px-4 py-3 text-slate-600">{payment.serviceTitle}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ${payment.amount.toFixed(2)}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 font-mono text-xs text-slate-500">
                      {payment.transactionId || "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {formatPaidAt(payment.paidAt)}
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
