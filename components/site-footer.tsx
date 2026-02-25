export function SiteFooter() {
  return (
    <footer className="border-t border-ink-100 bg-white">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 text-sm text-ink-500 sm:grid-cols-2 sm:px-6 lg:px-8">
        <div>
          <p className="font-medium text-ink-900">Evening Reset Co.</p>
          <p>Rituals for calmer nights.</p>
        </div>
        <div className="sm:text-right">
          <p>Free U.S. standard shipping over $75.</p>
          <p>Returns within 30 days.</p>
        </div>
      </div>
    </footer>
  );
}
