/**
 * Minimal geometric hexagonal emblem representing BEE Digital Studio.
 */
export function BeeLogo({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3.5L34.3 11.75V28.25L20 36.5L5.7 28.25V11.75L20 3.5Z"
        stroke="#D6B66E"
        strokeWidth="1.6"
        fill="#19251E"
      />
      <path
        d="M20 10.5L28.2 15.25V24.75L20 29.5L11.8 24.75V15.25L20 10.5Z"
        stroke="#426B50"
        strokeWidth="1.2"
      />
      <line x1="15.2" y1="18" x2="24.8" y2="18" stroke="#D6B66E" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="14.2" y1="21.5" x2="25.8" y2="21.5" stroke="#D6B66E" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="14.5" r="1.4" fill="#D6B66E" />
    </svg>
  );
}
