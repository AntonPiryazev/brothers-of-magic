// The face, fins and tail animate independently so the spirit can speak while pointing.
export function ember(){
 const eye=(x,y)=>`<g transform="translate(${x} ${y})">
 <g class="blink">
 <ellipse rx="11.3" ry="15.3" fill="#f3ffff" stroke="#246195" stroke-width="1.6"/>
 <g class="look"><ellipse rx="8.7" ry="12.6" fill="url(#iris)"/>
 <ellipse rx="6.1" ry="9.5" cy="-1.8" fill="#0c163c"/>
 <circle r="3.9" cx="-2.7" cy="-5.5" fill="white"/><circle r="1.9" cx="4.3" cy="3" fill="white"/></g>
 </g></g>`
 return `<div class="wisp" aria-hidden="true">
 <div class="dust">${Array.from({length:14},(_,j)=>`<i style="--spin:${j*137.5}deg;--delay:-${j*.21}s;--size:${j%3+2}px"></i>`).join('')}</div>
 <svg viewBox="0 0 128 147" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <radialGradient id="spirit" cx=".62" cy=".29" r=".74">
 <stop stop-color="#f6ffff"/><stop offset=".34" stop-color="#95f6ff"/><stop offset=".71" stop-color="#40cfff"/><stop offset="1" stop-color="#326fe2" stop-opacity=".75"/></radialGradient>
 <linearGradient id="wake" x1="0" x2="0.5" y2="1"><stop stop-color="#54dcff"/><stop offset="1" stop-color="#387af9" stop-opacity=".38"/></linearGradient>
 <linearGradient id="iris" x2="0" y2="1"><stop stop-color="#101040"/><stop offset=".63" stop-color="#2058a1"/><stop offset="1" stop-color="#45ffec"/></linearGradient>
 <path id="glint" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10" fill="#fffabe"/>
 </defs>
 <g class="float">
 <path fill="url(#wake)" stroke="#82f5ff" stroke-width="1.7" d="M34 79 C15 104 60 112 31 139 C78 129 104 115 93 71Z">
 <animate attributeName="d" dur="2.8s" repeatCount="indefinite" values="M34 79 C15 104 60 112 31 139 C78 129 104 115 93 71Z;M34 79 C30 101 15 130 58 138 C36 116 102 121 93 71Z;M34 79 C15 104 60 112 31 139 C78 129 104 115 93 71Z"/></path>
 <path fill="#cbffff" opacity=".8" d="M45 87Q42 102 58 119Q59 107 83 92Z"/>
 <path fill="url(#spirit)" stroke="#a8fbff" stroke-width="2" d="M39 87Q22 86 13 61Q25 65 34 55L47 67ZM87 62Q101 69 114 54Q116 76 95 83Z"/>
 <g class="face">
 <path fill="url(#spirit)" stroke="#c3ffff" stroke-width="2.2" d="M26 61C28 36 50 38 44 14Q60 18 63 30Q77 12 96 10Q83 24 88 37C114 53 111 94 79 99C42 106 21 91 26 61Z"/>
 <path d="M32 58Q35 43 48 40M63 36Q70 23 84 19" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="3" opacity=".8"/>
 <g fill="#e1a3e1" opacity=".83"><ellipse cx="41" cy="81" rx="8" ry="4"/><ellipse cx="97" cy="78" rx="7" ry="4"/></g>
 <g class="brows" stroke="#1b638c" stroke-width="3" fill="none" stroke-linecap="round"><path d="M42 49Q48 43 55 46M80 44Q87 40 93 45"/></g>
 ${eye(53,66)}${eye(85,64)}
 <g transform="translate(70 84) rotate(-4)">
 <path class="smile" d="M-7 -2Q0 5 7 -2" stroke="#193674" stroke-width="2.4" fill="none" stroke-linecap="round"/>
 <g class="mouth"><ellipse rx="6" ry="5.6" fill="#2a2968"/><ellipse cy="2.85" rx="4.1" ry="2.2" fill="#ff9bb2"/></g>
 </g><use href="#glint" transform="translate(69 44) scale(.64)"/>
 </g>
 <path class="fin" d="M42 94Q22 79 17 96C15 107 37 110 42 94Z" fill="url(#spirit)" stroke="#bcffff" stroke-width="2"/>
 <g class="hand"><path d="M87 95Q93 84 106 88Q114 94 104 101Q93 105 87 95" fill="url(#spirit)" stroke="#bcffff" stroke-width="2"/>
 <path class="finger" d="M100 89Q124 80 121 89L104 97" fill="#a5f8ff" stroke="#d7ffff" stroke-width="1.4"/></g>
 <g class="orb"><circle cx="105" cy="89" r="13" stroke="currentColor" fill="#6a39c7" stroke-width="2"/>
 <ellipse cx="105" cy="89" rx="22" ry="7" stroke="#ffe8b6" fill="none" transform="rotate(-32 105 89)"/><use href="#glint" x="105" y="89"/></g>
 <use href="#glint" transform="translate(18 41) scale(.7)"/><use href="#glint" transform="translate(80 112) scale(.55)"/>
 </g></svg></div>`
}
