import { useId } from "react";

export default function Logo({ size = 24 }: { size?: number }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="85%" y2="100%">
          <stop stopColor="#70edff" />
          <stop offset=".52" stopColor="#308aff" />
          <stop offset="1" stopColor="#3244ff" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        <path d="M0 26C11 6 30 3 46 17C28 10 16 15 5 31Z" />
        <path d="M48 22C37 42 18 45 2 31C20 38 32 33 43 17Z" />
        <circle cx="24" cy="24" r="8.7" />
      </g>
      <circle cx="24" cy="24" r="4.4" fill="#061330" />
      <circle cx="27.3" cy="20.7" r="2.2" fill="white" />
    </svg>
  );
}
