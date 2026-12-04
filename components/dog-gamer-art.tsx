/** Original illustration: a dog holding a controller. Built in, so it can't fail to load. */
export function DogGamerArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 360" role="img" aria-label="A cartoon dog holding a game controller" className={className}>
      <defs>
        <radialGradient id="dg-bg" cx="50%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#1f3d24" />
          <stop offset="100%" stopColor="#0b0f0c" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="url(#dg-bg)" />
      {/* TV glow and screen */}
      <rect x="440" y="40" width="160" height="104" rx="10" fill="#141414" stroke="#2c2c2c" strokeWidth="6" />
      <rect x="452" y="52" width="136" height="80" rx="4" fill="#5ee08a" opacity="0.25" />
      <text x="520" y="100" textAnchor="middle" fontFamily="monospace" fontSize="18" fontWeight="700" fill="#5ee08a">
        PING 999
      </text>
      {/* Body */}
      <ellipse cx="300" cy="300" rx="120" ry="70" fill="#c98a4b" />
      {/* Ears */}
      <ellipse cx="215" cy="150" rx="38" ry="70" fill="#7a4a24" transform="rotate(18 215 150)" />
      <ellipse cx="385" cy="150" rx="38" ry="70" fill="#7a4a24" transform="rotate(-18 385 150)" />
      {/* Head */}
      <circle cx="300" cy="160" r="92" fill="#d99a58" />
      <ellipse cx="300" cy="200" rx="52" ry="40" fill="#f3d3a8" />
      {/* Headset */}
      <path d="M210 150 Q300 40 390 150" fill="none" stroke="#1b1b1b" strokeWidth="12" strokeLinecap="round" />
      <rect x="196" y="140" width="26" height="44" rx="10" fill="#1b1b1b" />
      <rect x="378" y="140" width="26" height="44" rx="10" fill="#1b1b1b" />
      <path d="M210 182 Q232 222 262 214" fill="none" stroke="#1b1b1b" strokeWidth="5" strokeLinecap="round" />
      <circle cx="264" cy="214" r="6" fill="#5ee08a" />
      {/* Eyes (focused) */}
      <ellipse cx="268" cy="146" rx="13" ry="15" fill="#fff" />
      <ellipse cx="332" cy="146" rx="13" ry="15" fill="#fff" />
      <circle cx="272" cy="150" r="7" fill="#1b1b1b" />
      <circle cx="336" cy="150" r="7" fill="#1b1b1b" />
      <path d="M252 126 L282 132" stroke="#5a3418" strokeWidth="5" strokeLinecap="round" />
      <path d="M348 126 L318 132" stroke="#5a3418" strokeWidth="5" strokeLinecap="round" />
      {/* Nose, mouth, tongue */}
      <ellipse cx="300" cy="184" rx="15" ry="11" fill="#1b1b1b" />
      <path d="M300 195 Q300 210 286 214 M300 195 Q300 210 314 214" fill="none" stroke="#1b1b1b" strokeWidth="4" strokeLinecap="round" />
      <path d="M306 214 Q312 236 324 228 Q326 216 316 212 Z" fill="#e8667a" />
      {/* Paws on controller */}
      <rect x="214" y="250" width="172" height="64" rx="32" fill="#2a2a2a" />
      <circle cx="252" cy="282" r="10" fill="#444" />
      <rect x="244" y="276" width="16" height="12" rx="2" fill="#666" />
      <circle cx="340" cy="272" r="7" fill="#5ee08a" />
      <circle cx="356" cy="286" r="7" fill="#f5c451" />
      <circle cx="324" cy="286" r="7" fill="#4aa3ff" />
      <circle cx="340" cy="300" r="7" fill="#ff5c6c" />
      <ellipse cx="206" cy="292" rx="28" ry="22" fill="#d99a58" />
      <ellipse cx="394" cy="292" rx="28" ry="22" fill="#d99a58" />
      {/* Tail wag */}
      <path d="M412 300 Q470 270 470 230" fill="none" stroke="#c98a4b" strokeWidth="18" strokeLinecap="round" />
    </svg>
  );
}
