import { Spinner } from "@/components/ui/spinner";

type LoadingStateProps = {
  // Plain-language text such as "Loading bookings...".
  label: string;
};

// One shared loading card so every dashboard page looks the same while data loads.
export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-10 text-slate-600 shadow-sm"
    >
      <Spinner className="size-5 text-teal-700" />
      <span>{label}</span>
    </div>
  );
}
