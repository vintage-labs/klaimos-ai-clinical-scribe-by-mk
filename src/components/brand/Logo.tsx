import { cn } from '@/lib/utils'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

const sizeMap = {
  sm: { icon: 24, text: 'text-sm' },
  md: { icon: 32, text: 'text-lg' },
  lg: { icon: 44, text: 'text-2xl' },
}

/**
 * Klaimos.ai logo: teal-outlined shield with white medical cross
 * and an upward trend arrow in teal.
 */
function KlaimosIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 44 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Shield — dark navy fill, teal outline */}
      <path
        d="M22 2L5 10C4 10.5 3 11.8 3 13V23C3 34.5 22 48 22 48C22 48 41 34.5 41 23V13C41 11.8 40 10.5 39 10L22 2Z"
        fill="#1E2D3D"
        stroke="#3CAEA3"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* White medical cross — compact, upper center of shield */}
      <rect x="19.5" y="9" width="5" height="14" rx="1.2" fill="white" />
      <rect x="14.5" y="13" width="15" height="5" rx="1.2" fill="white" />

      {/* Trend line — zigzag rising (up → small dip → steep up) */}
      <path
        d="M9 40L18 31L22 35L37 16"
        stroke="#3CAEA3"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Arrowhead at end of trend line */}
      <path
        d="M31 16H37V22"
        stroke="#3CAEA3"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ size = 'md', showText = true, className }: LogoProps) {
  const s = sizeMap[size]

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <KlaimosIcon size={s.icon} />
      {showText && (
        <span className={cn('font-heading font-bold', s.text)}>
          <span className="text-[#1E2D3D]">klaimos</span>
          <span className="text-[#3CAEA3]">.ai</span>
        </span>
      )}
    </div>
  )
}
