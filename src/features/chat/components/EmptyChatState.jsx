'use client';

import './EmptyChatState.css';

export function EmptyChatState({ isGroup = false, title = 'colleague' }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 select-none">
      <div className="empty-mascot-enter w-44 h-44 sm:w-52 sm:h-52 md:w-56 md:h-56 mb-3">
        <svg viewBox="0 0 240 240" className="w-full h-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="botBodyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
            <linearGradient id="botHeadGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F3E8FF" />
            </linearGradient>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="120" cy="212" rx="52" ry="9" fill="#E2E8F0" opacity="0.65" />

          {/* Floating decorative chat bubble (left) */}
          <g className="bubble-float-a">
            <rect x="20" y="54" width="44" height="26" rx="11" fill="#F3E8FF" stroke="#D8B4FE" strokeWidth="1.5" />
            <circle cx="33" cy="67" r="2.5" fill="#9333EA" />
            <circle cx="42" cy="67" r="2.5" fill="#A855F7" />
            <circle cx="51" cy="67" r="2.5" fill="#C084FC" />
          </g>

          {/* Floating paper plane (top right) */}
          <g className="plane-glide">
            <path
              d="M188 46 L216 36 L204 62 L197 52 Z"
              fill="#9333EA"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M197 52 L216 36" stroke="#F3E8FF" strokeWidth="1.3" />
          </g>

          {/* Floating heart/star (bottom right) */}
          <g className="bubble-float-b">
            <circle cx="198" cy="148" r="14" fill="#F3E8FF" stroke="#E9D5FF" strokeWidth="1.5" />
            <path
              d="M198 153.5 C198 153.5 191 149 191 144.8 C191 142.8 192.6 141.5 194.4 141.5 C195.8 141.5 197.1 142.3 198 143.5 C198.9 142.3 200.2 141.5 201.6 141.5 C203.4 141.5 205 142.8 205 144.8 C205 149 198 153.5 198 153.5 Z"
              fill="#9333EA"
            />
          </g>

          {/* Tiny star */}
          <path
            d="M46 154 L48.5 160 L54.5 162.5 L48.5 165 L46 171 L43.5 165 L37.5 162.5 L43.5 160 Z"
            fill="#C084FC"
            opacity="0.85"
          />

          {/* Main floating robot mascot */}
          <g className="mascot-float">
            {/* Headset band */}
            <path
              d="M72 94 C72 60, 168 60, 168 94"
              fill="none"
              stroke="#9333EA"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Headset earcups */}
            <rect x="63" y="84" width="14" height="26" rx="7" fill="#9333EA" />
            <rect x="163" y="84" width="14" height="26" rx="7" fill="#9333EA" />

            {/* Robot head */}
            <rect x="74" y="64" width="92" height="68" rx="30" fill="url(#botHeadGrad)" stroke="#D8B4FE" strokeWidth="2.5" />
            {/* Face visor */}
            <rect x="86" y="78" width="68" height="40" rx="18" fill="#1E1B4B" />

            {/* Blinking expressive eyes */}
            <ellipse cx="106" cy="96" rx="6.5" ry="8" fill="#FFFFFF" className="mascot-eye" />
            <ellipse cx="134" cy="96" rx="6.5" ry="8" fill="#FFFFFF" className="mascot-eye" />
            <circle cx="107.5" cy="94" r="2.2" fill="#A855F7" />
            <circle cx="135.5" cy="94" r="2.2" fill="#A855F7" />

            {/* Cute smile */}
            <path d="M113 108 Q120 114 127 108" fill="none" stroke="#C084FC" strokeWidth="2.4" strokeLinecap="round" />

            {/* Robot body */}
            <rect x="82" y="135" width="76" height="58" rx="26" fill="url(#botBodyGrad)" />
            <rect x="98" y="147" width="44" height="24" rx="12" fill="#F3E8FF" opacity="0.22" />

            {/* Left arm */}
            <path d="M84 148 C68 152, 66 168, 76 175" fill="none" stroke="#9333EA" strokeWidth="11" strokeLinecap="round" />

            {/* Right arm holding smartphone */}
            <path d="M156 148 C170 152, 174 164, 164 172" fill="none" stroke="#9333EA" strokeWidth="11" strokeLinecap="round" />

            {/* Smartphone */}
            <rect x="148" y="152" width="28" height="42" rx="6" fill="#1E1B4B" stroke="#E9D5FF" strokeWidth="2" />
            <rect x="152" y="158" width="20" height="28" rx="3" fill="#F3E8FF" />
            {/* Notification bubble on phone */}
            <g className="notif-pulse">
              <circle cx="174" cy="152" r="8" fill="#9333EA" stroke="#FFFFFF" strokeWidth="1.8" />
              <circle cx="174" cy="152" r="2.5" fill="#FFFFFF" />
            </g>
          </g>
        </svg>
      </div>

      <div className="empty-text-enter space-y-1.5">
        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
          {isGroup ? 'Start the conversation!' : `Say hello to ${title}!`}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
          {isGroup
            ? 'Bring your team together. Share updates, ideas and files in one place.'
            : 'Start your conversation, share files, exchange ideas, or send a voice message.'}
        </p>
      </div>
    </div>
  );
}
