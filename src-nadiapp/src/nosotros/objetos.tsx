/* Los objetos de la repisa, dibujados a mano. Todos se apoyan en y = 120. */
export const Sobres = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <g transform="rotate(-9 40 120)"><rect x="12" y="50" width="78" height="66" rx="4" fill="#8e78d9" /><path d="M12 54L51 86L90 54" fill="none" stroke="#6c50c0" strokeWidth="3.500" strokeLinejoin="round" /></g>
    <g transform="rotate(7 110 120)"><rect x="62" y="44" width="76" height="72" rx="4" fill="#ffc555" /><path d="M62 48L100 80L138 48" fill="none" stroke="#dd9110" strokeWidth="3.500" strokeLinejoin="round" /></g>
    <rect x="38" y="22" width="68" height="70" rx="3" fill="#fffdf6" /><path d="M48 34H92M48 43H86M48 52H90" stroke="#cfc4dc" strokeWidth="3" strokeLinecap="round" />
    <path d="M30 60L72 88L114 60V114C114 117.500 111.500 120 108 120H36C32.500 120 30 117.500 30 114Z" fill="#f2739f" /><path d="M32 118L62 90M112 118L82 90" stroke="#d44d80" strokeWidth="3" strokeLinecap="round" />
    <circle cx="72" cy="93" r="11" fill="#c2255c" /><path d="M72 99C66 95 64.500 91 66.500 89C68.500 87.500 71 88.500 72 91C73 88.500 75.500 87.500 77.500 89C79.500 91 78 95 72 99Z" fill="#ffd3e1" />
  </svg>
);
export const Libros = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    {[[8, 30, 20, "#c2255c", "#ffb3cc"], [29, 44, 17, "#2a78c4", "#bfe0ff"], [47, 22, 23, "#ffb62e", "#8a5200"], [71, 38, 18, "#1f7a57", "#c4f0dc"], [90, 28, 19, "#6c50c0", "#dccfff"]].map(([x, y, w, c, d]) => (
      <g key={x as number}><rect x={x as number} y={y as number} width={w as number} height={120 - (y as number)} rx="3" fill={c as string} /><path d={`M${x} ${(y as number) + 13}h${w}M${x} ${(y as number) + 18}h${w}`} stroke={d as string} strokeWidth="2" /><path d={`M${(x as number) + (w as number) / 2} ${(y as number) + 30}V${120 - 16}`} stroke={d as string} strokeWidth="3" strokeLinecap="round" opacity=".75" /></g>
    ))}
    <g transform="rotate(17 112 120)"><rect x="112" y="36" width="18" height="84" rx="3" fill="#ef7b52" /><path d="M112 50h18M112 100h18" stroke="#ffe0cf" strokeWidth="2.500" /></g>
  </svg>
);
export const Frasco = ({ c = "#e2447f" }: { c?: string }) => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <path d="M44 26H106V37C116 43 119 51 119 62V104C119 114 112 120 103 120H47C38 120 31 114 31 104V62C31 51 34 43 44 37Z" fill="#cfe6fa" opacity=".85" />
    <g fill={c}>{[[50, 106, -18], [72, 108, 8], [96, 105, 24], [60, 91, 20], [84, 92, -12], [103, 88, 30], [47, 85, -30], [72, 77, 4], [94, 74, -24], [57, 70, 14]].map(([x, y, a], i) => <path key={i} d="M0 8C-10 1 -9 -7 -4.500 -7C-2.200 -7 0 -5 0 -3.500C0 -5 2.200 -7 4.500 -7C9 -7 10 1 0 8Z" transform={`translate(${x} ${y}) rotate(${a}) scale(1.150)`} opacity={i % 3 === 1 ? .62 : 1} />)}</g>
    <path d="M41 64C41 54 43 49 50 45" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    <rect x="39" y="10" width="72" height="19" rx="6" fill="#6c50c0" /><path d="M48 16H102" stroke="#a892ea" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
export const Tocadiscos = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <rect x="8" y="78" width="134" height="38" rx="7" fill="#a5623e" /><rect x="8" y="78" width="134" height="11" rx="5" fill="#c47d54" /><rect x="18" y="114" width="16" height="6" rx="2" fill="#5d3422" /><rect x="116" y="114" width="16" height="6" rx="2" fill="#5d3422" />
    <ellipse cx="62" cy="76" rx="52" ry="17" fill="#2b2147" /><g className="gira-disco"><ellipse cx="62" cy="74" rx="50" ry="16" fill="#3a2f63" /><ellipse cx="62" cy="74" rx="38" ry="12" fill="none" stroke="#5c4f8f" strokeWidth="1.500" /><ellipse cx="62" cy="74" rx="28" ry="8.600" fill="none" stroke="#5c4f8f" strokeWidth="1.500" /><ellipse cx="62" cy="74" rx="16" ry="5" fill="#f2739f" /></g>
    <path d="M124 70L118 50L88 66" fill="none" stroke="#e9e3f7" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" /><circle cx="124" cy="72" r="7" fill="#e9e3f7" /><circle cx="120" cy="102" r="5" fill="#ffc555" /><circle cx="104" cy="102" r="5" fill="#f3d9c8" />
    <g fill="#c2255c" className="notas"><path d="M36 44V22L52 18V39" fill="none" stroke="#c2255c" strokeWidth="4" strokeLinejoin="round" /><ellipse cx="31.500" cy="45" rx="6" ry="4.600" /><ellipse cx="47.500" cy="40" rx="6" ry="4.600" /></g>
  </svg>
);
export const Mapita = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <path d="M10 42L50 30V112L10 120Z" fill="#bfe6cf" /><path d="M50 30L96 42V120L50 112Z" fill="#e3f4e2" /><path d="M96 42L140 30V110L96 120Z" fill="#bfe6cf" />
    <path d="M10 78C26 70 38 92 50 84C68 72 80 98 96 88C112 78 124 92 140 82" fill="none" stroke="#7fb8ee" strokeWidth="7" /><path d="M24 104C40 98 44 62 66 66C88 70 84 104 104 100" fill="none" stroke="#8a5a3c" strokeWidth="3.200" strokeDasharray="1 7" strokeLinecap="round" />
    <path d="M104 100C86 78 82 66 82 55A22 22 0 0 1 126 55C126 66 122 78 104 100Z" fill="#c2255c" /><path d="M104 66C95 60 93 54 96 50.500C99 48 103 49.500 104 53C105 49.500 109 48 112 50.500C115 54 113 60 104 66Z" fill="#fff" />
  </svg>
);
export const Luna = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <path d="M36 120C36 112 114 112 114 120Z" fill="#8a5a3c" /><path d="M75 116V104" stroke="#8a5a3c" strokeWidth="6" />
    <circle cx="75" cy="62" r="46" fill="#ffe7a0" opacity=".35" /><path d="M92 24A40 40 0 1 0 112 84A44 44 0 0 1 92 24Z" fill="#ffd257" /><path d="M56 40C50 50 49 66 56 78" fill="none" stroke="#fff3cc" strokeWidth="5" strokeLinecap="round" />
    {[[100, 46, 9], [118, 62, 6], [104, 72, 5]].map(([x, y, r], i) => <path key={i} d="M0 -1L.28 -.3L1 -.24L.44 .22L.62 .95L0 .55L-.62 .95L-.44 .22L-1 -.24L-.28 -.3Z" transform={`translate(${x} ${y}) scale(${r})`} fill="#8e78d9" className="tita-lenta" style={{ animationDelay: `${i * -.9}s` }} />)}
  </svg>
);
export const Boletos = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <g transform="rotate(-14 75 90)"><path d="M20 46H130V60A9 9 0 0 0 130 78V92H20V78A9 9 0 0 0 20 60Z" fill="#1f7a57" /></g>
    <g transform="translate(0 14) rotate(5 75 90)"><path d="M18 46H132V60A9 9 0 0 0 132 78V94H18V78A9 9 0 0 0 18 60Z" fill="#35a578" /><path d="M100 48V92" stroke="#c4f0dc" strokeWidth="3" strokeDasharray="4 6" /><path d="M58 84C44 75 41 66 46 61.500C50 58.500 56 60.500 58 65.500C60 60.500 66 58.500 70 61.500C75 66 72 75 58 84Z" fill="#fff" /><path d="M110 62H122M110 71H122M110 80H118" stroke="#c4f0dc" strokeWidth="3" strokeLinecap="round" /></g>
  </svg>
);
export const Calendario = ({ n }: { n: number }) => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <path d="M34 120L46 26H104L116 120Z" fill="#6c50c0" /><rect x="22" y="22" width="106" height="82" rx="9" fill="#fffdf8" /><path d="M22 31A9 9 0 0 1 31 22H119A9 9 0 0 1 128 31V44H22Z" fill="#c2255c" />
    {[44, 64, 86, 106].map(x => <g key={x}><rect x={x - 3} y="12" width="6" height="20" rx="3" fill="#2b2147" /></g>)}
    <text x="75" y="89" textAnchor="middle" fontFamily="var(--rotulo)" fontWeight="600" fontSize={n > 999 ? 36 : 42} fill="#2b2147">{n}</text>
  </svg>
);
export const Tele = ({ ano }: { ano: number }) => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <path d="M52 8L75 32L100 6" fill="none" stroke="#5f5583" strokeWidth="4" strokeLinecap="round" /><rect x="14" y="30" width="122" height="80" rx="16" fill="#ef7b52" /><rect x="24" y="40" width="80" height="60" rx="12" fill="#221a4d" />
    <text x="64" y="79" textAnchor="middle" fontFamily="var(--rotulo)" fontWeight="600" fontSize="29" fill="#ffd98a">{ano}</text><path d="M32 52C34 47 38 45.500 42 45" fill="none" stroke="#ffffff66" strokeWidth="3" strokeLinecap="round" />
    <circle cx="120" cy="56" r="7" fill="#ffd9c6" /><circle cx="120" cy="76" r="7" fill="#ffd9c6" /><path d="M114 92H126" stroke="#ffd9c6" strokeWidth="3" strokeLinecap="round" /><path d="M36 110L31 120M114 110L119 120" stroke="#8a3f22" strokeWidth="6" strokeLinecap="round" />
  </svg>
);
export const Regalo = () => (
  <svg viewBox="0 0 150 120" aria-hidden="true">
    <rect x="28" y="58" width="94" height="62" rx="5" fill="#8e78d9" /><rect x="20" y="42" width="110" height="22" rx="5" fill="#a892ea" /><rect x="65" y="42" width="20" height="78" fill="#ffc555" /><path d="M75 42C52 12 28 22 38 36C46 46 64 44 75 42Z" fill="#ffc555" /><path d="M75 42C98 12 122 22 112 36C104 46 86 44 75 42Z" fill="#ffb62e" /><path d="M49 32C54 32 62 36 68 40M101 32C96 32 88 36 82 40" stroke="#c97a00" strokeWidth="2.500" strokeLinecap="round" fill="none" /><rect x="66" y="33" width="18" height="14" rx="5" fill="#ffd98a" />
  </svg>
);
