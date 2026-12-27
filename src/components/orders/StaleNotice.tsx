export default function StaleNotice() {
  return (
    <p role="status" className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm">
      Couldn’t update. Retrying — the status shown may be out of date.
    </p>
  )
}
