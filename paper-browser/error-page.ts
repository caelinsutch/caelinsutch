// Use the same print for the interactive page and its detachable texture.
export function errorPrint(reason: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1092" viewBox="0 0 900 546">
  <rect width="900" height="546" fill="#fffef8"/>
  <g fill="none" stroke="#193e91" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(450 150)">
    <ellipse cx="0" cy="85" rx="96" ry="8" fill="#dce7ff" stroke="none"/>
    <g transform="rotate(-10 -40 0)">
      <path fill="#fff" d="M-76 -73 Q-42 -76 1 -74 L-14 -45 -5 -32 -24 -12 -14 2 -29 19 -16 31 -27 67 -78 66 Q-74 0 -76 -73Z"/>
      <path d="M-76 12 Q-104 16 -99 44 M-107 40 L-99 46 -93 38 M-47 67 Q-47 85 -65 80"/>
      <path d="M-60 -24 l14 -6 M-41 11 Q-35 6 -29 8"/>
      <ellipse cx="-48" cy="-10" rx="3" ry="6" fill="#193e91"/>
      <path stroke="#ff795f" stroke-width="6" d="M-64 3l9 1"/>
    </g>
    <g transform="rotate(11 40 0)">
      <path fill="#fff" d="M20 -74 L55 -74 84 -46 Q82 9 85 65 L6 68 18 32 5 20 20 3 10 -11 29 -31 19 -44Z"/>
      <path fill="#a6cbff" d="M55 -74 L54 -44 84 -46Z"/>
      <path d="M83 6 Q105 2 107 28 M99 24l8 6 6 -9 M49 68 Q49 84 65 78 M39 -29 l13 5 M24 10 Q29 8 36 14"/>
      <ellipse cx="40" cy="-10" rx="3" ry="6" fill="#193e91"/>
      <path stroke="#ff795f" stroke-width="6" d="M50 3h9"/>
    </g>
    <path stroke="#ee5835" stroke-width="4" d="M-15 -88l-10 -13 M0 -91l2 -20 M15 -86l12 -12"/>
  </g>
  <g text-anchor="middle" fill="#183877">
    <text x="450" y="301" font-family="Georgia,serif" font-size="49" letter-spacing="-1.8" font-weight="bold">This page fell apart.</text>
    <text x="450" y="343" font-family="Arial,sans-serif" font-size="18">${reason}</text>
    <rect x="371" y="377" width="158" height="48" rx="24" fill="#1545b4"/>
    <text x="450" y="407" fill="white" font-family="Arial,sans-serif" font-size="18" font-weight="bold">Try again</text>
    <g transform="translate(736 472) rotate(-6)" fill="#244ea1">
      <text font-size="20" font-family="Bradley Hand, cursive">or tear me off</text>
      <path d="M61 0 Q104 0 119 46 M106 39l14 9 1 -16" fill="none" stroke="#244ea1" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
