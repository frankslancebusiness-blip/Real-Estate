import { Link } from "react-router-dom";
import { usePageMeta } from "@/lib/seo";

export function NotFoundPage() {
  usePageMeta("Page not found", "The page you're looking for doesn't exist or has been moved.");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 pt-24">
      <div className="max-w-md text-center">
        <h1 className="font-num text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-2xl font-bold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center bg-ink px-6 py-3 text-sm font-semibold text-ink-foreground transition-colors hover:bg-ink-soft"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
