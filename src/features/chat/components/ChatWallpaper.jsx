'use client';

export function ChatWallpaper() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#F8F5FF] via-[#FBF9FF] to-[#F3E8FF]/60 dark:from-[#111022] dark:via-[#15132b] dark:to-[#1d1638] transition-colors duration-300"
    >
      <svg className="w-full h-full opacity-[0.09] dark:opacity-[0.12]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="fw-chat-doodles" width="180" height="180" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#9333EA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {/* Chat bubble */}
              <path d="M22 24 h24 a6 6 0 0 1 6 6 v12 a6 6 0 0 1 -6 6 h-14 l-7 6 v-6 h-3 a6 6 0 0 1 -6 -6 v-12 a6 6 0 0 1 6 -6 z" />
              {/* Paper plane */}
              <path d="M115 26 l26 -8 l-10 24 l-6 -9 z M125 33 l16 -15" />
              {/* Heart */}
              <path d="M84 74 c0 -4 5 -6 8 -2 c3 -4 8 -2 8 2 c0 5 -8 10 -8 10 s-8 -5 -8 -10 z" />
              {/* Smartphone */}
              <rect x="136" y="84" width="18" height="28" rx="3" />
              <line x1="142" y1="108" x2="148" y2="108" />
              {/* Smiley */}
              <circle cx="38" cy="112" r="11" />
              <circle cx="34" cy="109" r="1" fill="#B8B2A8" />
              <circle cx="42" cy="109" r="1" fill="#B8B2A8" />
              <path d="M33 115 q5 4 10 0" />
              {/* Star */}
              <path d="M88 136 l3 6 l6 1 l-4.5 4.5 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4.5 l6 -1 z" />
              {/* Mic */}
              <rect x="138" y="142" width="8" height="13" rx="4" />
              <path d="M134 150 a8 8 0 0 0 16 0 M142 158 v5" />
              {/* Document */}
              <path d="M26 146 h14 l5 5 v17 h-19 z M40 146 v5 h5" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#fw-chat-doodles)" />
      </svg>
    </div>
  );
}
