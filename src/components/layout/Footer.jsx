export default function Footer() {
  return (
    <footer className="bg-surface border-t border-line px-4 sm:px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-muted border border-line rounded px-4 py-3">
        <span>© 2026 NetSentinel AI. All rights reserved.</span>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <a href="#" className="hover:text-ink">Documentation</a>
          <a href="#" className="hover:text-ink">System Status</a>
          <span>Version 1.0.0</span>
        </div>
      </div>
    </footer>
  );
}
