import { Link } from 'react-router-dom';

export function BottleMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" role="presentation">
        <path
          d="M12.2 5.5h7.6v3.1l1.9 2.2v10.1a1.8 1.8 0 0 1-1.8 1.8h-7.8a1.8 1.8 0 0 1-1.8-1.8V10.8l1.9-2.2V5.5Z"
          fill="currentColor"
        />
        <path d="M12.7 15.3h6.6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="16" cy="19.2" r="1.1" fill="#fff" />
      </svg>
    </span>
  );
}

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="BottleWise home">
      <BottleMark />
      <span>BottleWise</span>
    </Link>
  );
}
