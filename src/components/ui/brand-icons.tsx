import * as React from "react"

interface BrandIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string
}

export function PipelineTrackIcon({ className = "size-5", ...props }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="4" width="6" height="6" rx="1.5" fill="currentColor" fillOpacity="0.12" />
      <rect x="15" y="4" width="6" height="6" rx="1.5" />
      <rect x="9" y="14" width="6" height="6" rx="1.5" fill="currentColor" fillOpacity="0.12" />
      <path d="M9 7h6" />
      <path d="M6 10v4a3 3 0 0 0 3 3" />
      <path d="M18 10v4a3 3 0 0 1-3 3" />
    </svg>
  )
}

export function PeerIntelIcon({ className = "size-5", ...props }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M5 4.5A1.5 1.5 0 0 1 6.5 3h7.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12a1.5 1.5 0 0 1 .439 1.061V19.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-15Z"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path d="M9 12.5l2 2 4-4" />
      <path d="M9 17h6" />
    </svg>
  )
}

export function ReadinessGaugeIcon({ className = "size-5", ...props }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M4.93 17.07a10 10 0 1 1 14.14 0" />
      <circle cx="12" cy="13" r="2.5" fill="currentColor" fillOpacity="0.15" />
      <path d="M13.8 11.2L17 8" />
      <path d="M7 20h10" />
    </svg>
  )
}

export function CompanyArchiveIcon({ className = "size-5", ...props }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="3" width="10" height="18" rx="1.5" fill="currentColor" fillOpacity="0.1" />
      <path d="M14 9h4.5A1.5 1.5 0 0 1 20 10.5V21" />
      <path d="M2 21h20" />
      <path d="M8 7h2M8 11h2M8 15h2M17 13h.01M17 17h.01" />
    </svg>
  )
}
