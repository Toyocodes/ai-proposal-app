/** The exact error, tucked away for whoever has to fix it. */
export function TechnicalDetails({ children }: { children: string }) {
  return (
    <details className="text-sm text-muted">
      <summary className="cursor-pointer font-semibold">Technical details</summary>
      <p className="mt-2 rounded-xl bg-subtle p-3 whitespace-pre-wrap wrap-anywhere">{children}</p>
    </details>
  );
}
