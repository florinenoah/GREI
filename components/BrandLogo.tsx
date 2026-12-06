export default function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 202 90"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <g
        fill="none"
        stroke="#45675a"
        strokeWidth="19"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M56 42c0-13-8-21-19-21S18 30 18 42s8 21 19 21 19-8 19-21m0 0v27c0 9-5 13-13 12" />
        <path d="M82 63V39c0-12 6-18 16-18 5 0 9 1 13 5" />
        <g transform="rotate(-2 144 42)">
          <path d="M164 43c0-13-9-21-20-21-12 0-19 8-19 20 0 13 7 21 19 21 8 0 15-3 20-8m-37-11h36" />
        </g>
        <path d="M185 27v36" />
      </g>
      <g
        fill="none"
        stroke="#a4bcad"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M56 42c0-13-8-21-19-21S18 30 18 42s8 21 19 21 19-8 19-21m0 0v27c0 9-5 13-13 12" />
        <path d="M82 63V39c0-12 6-18 16-18 5 0 9 1 13 5" />
        <g transform="rotate(-2 144 42)">
          <path d="M164 43c0-13-9-21-20-21-12 0-19 8-19 20 0 13 7 21 19 21 8 0 15-3 20-8m-37-11h36" />
        </g>
        <path d="M185 27v36" />
      </g>
      <circle cx="185" cy="11" r="5" fill="#a4bcad" stroke="#45675a" strokeWidth="2" />
      <g
        fill="none"
        stroke="#f8fbf8"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.78"
      >
        <path d="M26 30c4-5 9-7 15-6" />
        <path d="M87 30c3-4 7-5 12-4" />
        <g transform="rotate(-2 144 42)">
          <path d="M134 29c5-3 10-2 14 1" />
        </g>
        <path d="M185 28v8" />
      </g>
    </svg>
  );
}
