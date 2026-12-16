export default function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
    >
      <path
        d="M2 16 C 8 6, 24 6, 30 16 C 24 26, 8 26, 2 16 Z"
        stroke="currentColor"
        strokeOpacity="0.9"
        strokeWidth="1.6"
      />
      <circle cx="16" cy="16" r="6" stroke="#367aff" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="2.6" fill="#367aff" />
    </svg>
  );
}
