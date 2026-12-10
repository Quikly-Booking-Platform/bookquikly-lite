export default function QuiklyMarkIcon({
  size = 32,
  className = '',
}: {
  size?: number
  className?: string
}) {
  return (
    <img
      src="/images/pwa-icon-192.png"
      alt=""
      width={size}
      height={size}
      className={`block shrink-0 rounded-full object-cover ${className}`}
      aria-hidden
    />
  )
}
