import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Compass } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-canvas)]">
      <div className="p-8 max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-elevation-card)]">
        <div className="flex justify-center mb-6">
          <div className="p-3.5 bg-primary/10 border border-primary/20 rounded-xl">
            <Compass className="h-10 w-10 text-primary" />
          </div>
        </div>
        
        <h2 className="text-3xl font-bold mb-2 tabular-nums">404</h2>
        <h3 className="text-xl font-semibold mb-3">Page Not Found</h3>
        <p className="text-sm text-muted-foreground mb-8">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="flex flex-col gap-3">
          <Link 
            href="/dashboard"
            className={buttonVariants({ className: "w-full bg-primary hover:bg-[var(--accent-primary-hover)] text-primary-foreground" })}
          >
            Go to Dashboard
          </Link>
          <Link 
            href="/"
            className={buttonVariants({ variant: "outline", className: "w-full border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]" })}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
