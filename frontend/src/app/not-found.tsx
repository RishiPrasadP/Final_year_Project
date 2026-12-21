import Link from 'next/link';
import { ArrowLeft, Home, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full surface-card rounded-2xl p-8 text-center space-y-5">
        <div className="h-14 w-14 rounded-2xl bg-navy-900 text-saffron-400 flex items-center justify-center mx-auto shadow-soft">
          <Scale className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-eyebrow text-saffron-600 dark:text-saffron-400">Error 404</p>
          <h1 className="text-h2 text-foreground">Page Not Found</h1>
          <p className="text-body-sm text-muted-foreground">
            The page you requested could not be found or may have moved.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          <Button asChild variant="default">
            <Link href="/">
              <Home className="w-4 h-4" />
              <span>Go Home</span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="w-4 h-4" />
              <span>Open Dashboard</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
