import type { Visual } from "@/catalog/types";

const M = "#e5007d", C = "#009fe3", Y = "#ffe500", K = "#14110f", W = "#ffffff";

function Art({ v }: { v: Visual }) {
  switch (v) {
    case "card":
      return (<g>
        <rect x="50" y="95" width="150" height="92" rx="5" fill={K} transform="rotate(-8 125 140)" />
        <rect x="100" y="80" width="150" height="92" rx="5" fill={W} stroke="#ddd" transform="rotate(6 175 126)" />
        <circle cx="130" cy="112" r="10" fill={M} transform="rotate(6 175 126)" />
        <rect x="150" y="140" width="70" height="6" rx="3" fill={K} transform="rotate(6 175 126)" />
        <rect x="150" y="152" width="45" height="5" rx="2.5" fill="#bbb" transform="rotate(6 175 126)" />
      </g>);
    case "flyer":
      return (<g>
        <rect x="95" y="40" width="120" height="170" rx="3" fill={W} stroke="#ddd" transform="rotate(-6 155 125)" />
        <rect x="105" y="50" width="120" height="170" rx="3" fill={M} />
        <circle cx="190" cy="85" r="24" fill={Y} />
        <rect x="118" y="160" width="80" height="10" rx="5" fill={W} />
        <rect x="118" y="178" width="55" height="7" rx="3.5" fill={W} opacity=".7" />
      </g>);
    case "folded":
      return (<g>
        <polygon points="60,60 120,50 120,200 60,210" fill={C} />
        <polygon points="120,50 180,60 180,210 120,200" fill={W} stroke="#ddd" />
        <polygon points="180,60 240,50 240,200 180,210" fill={M} />
        <rect x="132" y="90" width="36" height="6" rx="3" fill={K} />
        <rect x="132" y="104" width="28" height="5" rx="2.5" fill="#bbb" />
      </g>);
    case "postcard":
      return (<g>
        <rect x="55" y="70" width="190" height="125" rx="4" fill={W} stroke="#ddd" transform="rotate(-4 150 132)" />
        <rect x="65" y="80" width="90" height="105" fill={C} transform="rotate(-4 150 132)" />
        <circle cx="110" cy="120" r="18" fill={Y} transform="rotate(-4 150 132)" />
        <rect x="200" y="88" width="26" height="30" fill={M} transform="rotate(-4 150 132)" />
      </g>);
    case "letter":
      return (<g>
        <rect x="85" y="35" width="130" height="185" fill={W} stroke="#ddd" />
        <circle cx="110" cy="62" r="9" fill={M} />
        {[100, 112, 124, 136, 148, 160].map((y) => <rect key={y} x="100" y={y} width={y % 24 ? 100 : 80} height="4" rx="2" fill="#ccc" />)}
        <rect x="85" y="205" width="130" height="15" fill={K} />
      </g>);
    case "brochure":
      return (<g>
        <rect x="80" y="50" width="140" height="170" rx="3" fill={K} />
        <rect x="88" y="44" width="140" height="170" rx="3" fill={W} stroke="#ddd" />
        <rect x="88" y="44" width="140" height="95" rx="3" fill={C} />
        <circle cx="200" cy="80" r="20" fill={M} />
        <rect x="102" y="155" width="90" height="9" rx="4.5" fill={K} />
        <rect x="102" y="172" width="60" height="6" rx="3" fill="#bbb" />
      </g>);
    case "poster":
      return (<g>
        <rect x="90" y="25" width="120" height="200" fill={K} />
        <circle cx="140" cy="95" r="40" fill={M} />
        <circle cx="178" cy="130" r="24" fill={Y} />
        <rect x="105" y="180" width="90" height="12" rx="2" fill={W} />
        <rect x="105" y="198" width="60" height="7" rx="2" fill={W} opacity=".5" />
      </g>);
    case "rollup":
      return (<g>
        <rect x="110" y="20" width="80" height="200" fill={W} stroke="#ddd" />
        <rect x="110" y="20" width="80" height="110" fill={M} />
        <circle cx="150" cy="75" r="22" fill={Y} />
        <rect x="120" y="150" width="60" height="8" rx="4" fill={K} />
        <rect x="120" y="166" width="40" height="6" rx="3" fill="#bbb" />
        <rect x="100" y="220" width="100" height="12" rx="3" fill="#9a9a9a" />
      </g>);
    case "banner":
      return (<g>
        <rect x="30" y="80" width="240" height="95" fill={C} />
        {[40, 100, 160, 220, 260].map((x) => <circle key={x} cx={x} cy="90" r="4" fill={W} stroke="#888" />)}
        {[40, 100, 160, 220, 260].map((x) => <circle key={x} cx={x} cy="165" r="4" fill={W} stroke="#888" />)}
        <rect x="60" y="112" width="130" height="16" rx="3" fill={W} />
        <rect x="60" y="135" width="80" height="9" rx="3" fill={Y} />
      </g>);
    case "sticker":
      return (<g>
        <circle cx="120" cy="120" r="55" fill={M} />
        <circle cx="120" cy="120" r="55" fill="none" stroke={W} strokeWidth="6" />
        <circle cx="195" cy="160" r="38" fill={Y} stroke={W} strokeWidth="5" />
        <path d="M95 120 l15 15 l30 -32" stroke={W} strokeWidth="9" fill="none" strokeLinecap="round" />
      </g>);
    case "sign":
      return (<g>
        <rect x="50" y="70" width="200" height="120" rx="6" fill="#d9dbde" />
        <rect x="58" y="78" width="184" height="104" rx="3" fill={K} />
        {[[66, 86], [234, 86], [66, 174], [234, 174]].map(([x, y]) => <circle key={x + "" + y} cx={x} cy={y} r="4" fill="#bbb" />)}
        <circle cx="100" cy="130" r="18" fill={M} />
        <rect x="130" y="118" width="90" height="10" rx="5" fill={W} />
        <rect x="130" y="135" width="60" height="7" rx="3.5" fill={W} opacity=".6" />
      </g>);
    case "shirt":
      return (<g>
        <path d="M100 50 L130 40 Q150 60 170 40 L200 50 L240 90 L215 115 L200 100 L200 220 L100 220 L100 100 L85 115 L60 90 Z" fill={K} />
        <circle cx="150" cy="120" r="22" fill={M} />
        <rect x="128" y="152" width="44" height="7" rx="3.5" fill={W} />
      </g>);
    case "hoodie":
      return (<g>
        <path d="M95 60 Q150 15 205 60 L245 100 L220 125 L205 110 L205 225 L95 225 L95 110 L80 125 L55 100 Z" fill="#3b3f4a" />
        <path d="M120 60 Q150 90 180 60" fill="none" stroke="#2a2d35" strokeWidth="6" />
        <rect x="115" y="180" width="70" height="35" rx="6" fill="#2a2d35" />
        <circle cx="150" cy="130" r="20" fill={Y} />
      </g>);
    case "mug":
      return (<g>
        <path d="M205 100 q40 0 40 35 q0 35 -40 35" fill="none" stroke={W} strokeWidth="14" />
        <path d="M205 100 q40 0 40 35 q0 35 -40 35" fill="none" stroke="#ddd" strokeWidth="1" />
        <rect x="85" y="70" width="125" height="145" rx="10" fill={W} stroke="#ddd" />
        <circle cx="148" cy="135" r="30" fill={M} />
        <circle cx="168" cy="150" r="18" fill={C} style={{ mixBlendMode: "multiply" }} />
      </g>);
    case "pen":
      return (<g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${-35 + i * 12} 150 130) translate(0 ${i * 22 - 22})`}>
            <rect x="60" y="122" width="170" height="16" rx="8" fill={[M, C, K][i]} />
            <polygon points="230,122 255,130 230,138" fill="#c9c9c9" />
            <rect x="80" y="117" width="50" height="5" rx="2" fill="#c9c9c9" />
          </g>
        ))}
      </g>);
    case "bundle":
      return (<g>
        <rect x="150" y="30" width="70" height="170" fill={M} />
        <circle cx="185" cy="80" r="16" fill={Y} />
        <rect x="70" y="70" width="95" height="135" rx="2" fill={W} stroke="#ddd" />
        <rect x="70" y="70" width="95" height="55" fill={C} />
        <rect x="60" y="165" width="85" height="52" rx="4" fill={K} transform="rotate(-6 100 190)" />
        <circle cx="80" cy="185" r="7" fill={M} transform="rotate(-6 100 190)" />
        <rect x="190" y="180" width="70" height="40" rx="5" fill={Y} transform="rotate(8 225 200)" />
      </g>);
  }
}

const bg: Partial<Record<Visual, string>> = { poster: "#efe9e0", bundle: "#efe6f0", shirt: "#e8eef2", hoodie: "#efe9e0" };

export function ProductVisual({ visual, className = "" }: { visual: Visual; className?: string }) {
  return (
    <svg viewBox="0 0 300 250" className={className} role="img" aria-hidden>
      <rect width="300" height="250" fill={bg[visual] ?? "#ede8e0"} />
      <Art v={visual} />
    </svg>
  );
}
