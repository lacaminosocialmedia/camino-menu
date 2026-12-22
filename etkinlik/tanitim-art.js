// Köstebek Delikleri çizimleri (kostebek-delikleri.html'den kopya)
const O = '#2b1608';
const DEFS = `<defs>
<linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b7d"/><stop offset="1" stop-color="#c2142f"/></linearGradient>
<linearGradient id="gG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#ffc83a"/><stop offset="1" stop-color="#d98a0b"/></linearGradient>
<linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c6a47"/><stop offset="1" stop-color="#5b3622"/></linearGradient>
<linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc0d3"/><stop offset="1" stop-color="#f0648f"/></linearGradient>
<linearGradient id="gW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d79a5a"/><stop offset="1" stop-color="#9a5f2c"/></linearGradient>
<linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e8ee"/><stop offset="1" stop-color="#8d8d9a"/></linearGradient>
<radialGradient id="gL" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffe66b"/><stop offset="1" stop-color="#ffb81c"/></radialGradient>
<radialGradient id="gGlow"><stop offset="0" stop-color="#fff3a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe14a" stop-opacity="0"/></radialGradient>
</defs>`;
const svg = (vb, body) => '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' + DEFS + body + '</svg>';
const S = 'stroke="' + O + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';

const ART = {
gift: svg('0 0 220 240', `
  <rect x="30" y="118" width="160" height="114" rx="12" fill="url(#gR)" ${S}/>
  <rect x="96" y="118" width="28" height="114" fill="url(#gG)" ${S}/>
  <rect x="42" y="130" width="14" height="88" rx="7" fill="#fff" opacity=".35"/>
  <rect x="16" y="86" width="188" height="42" rx="12" fill="url(#gR)" ${S}/>
  <rect x="96" y="86" width="28" height="42" fill="url(#gG)" ${S}/>
  <rect x="28" y="93" width="58" height="9" rx="4.5" fill="#fff" opacity=".45"/>
  <path d="M110 86 C70 22 22 52 50 82 C62 94 90 90 110 86Z" fill="url(#gG)" ${S}/>
  <path d="M110 86 C150 22 198 52 170 82 C158 94 130 90 110 86Z" fill="url(#gG)" ${S}/>
  <path d="M62 66 C74 56 88 64 96 76" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="110" cy="86" rx="17" ry="14" fill="url(#gG)" ${S}/>`),
trophy: svg('0 0 220 240', `
  <path d="M58 52 C14 50 16 118 66 118" fill="none" stroke="${O}" stroke-width="22" stroke-linecap="round"/>
  <path d="M162 52 C206 50 204 118 154 118" fill="none" stroke="${O}" stroke-width="22" stroke-linecap="round"/>
  <path d="M58 52 C14 50 16 118 66 118" fill="none" stroke="#ffc83a" stroke-width="10" stroke-linecap="round"/>
  <path d="M162 52 C206 50 204 118 154 118" fill="none" stroke="#ffc83a" stroke-width="10" stroke-linecap="round"/>
  <path d="M48 30 H172 V78 C172 132 142 160 110 162 C78 160 48 132 48 78Z" fill="url(#gG)" ${S}/>
  <path d="M64 42 V80 C64 110 76 132 92 144" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="9" stroke-linecap="round"/>
  <path d="M110 64 l9 19 21 3 -15 14 4 21 -19 -10 -19 10 4 -21 -15 -14 21 -3z" fill="#fff8d6" ${S} stroke-width="4"/>
  <rect x="96" y="160" width="28" height="30" fill="url(#gG)" ${S}/>
  <rect x="58" y="188" width="104" height="40" rx="8" fill="#6b3416" ${S}/>
  <rect x="82" y="198" width="56" height="16" rx="4" fill="url(#gG)" ${O ? 'stroke="' + O + '" stroke-width="3"' : ''}/>`),
mole: (spy) => svg('0 0 220 250', `
  <path d="M26 250 V128 C26 56 74 22 110 22 C146 22 194 56 194 128 V250Z" fill="url(#gB)" ${S}/>
  <path d="M52 92 C60 62 80 44 104 40" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="110" cy="200" rx="56" ry="62" fill="#d6a77d"/>
  <circle cx="64" cy="118" r="13" fill="#ff8fab" opacity=".55"/><circle cx="156" cy="118" r="13" fill="#ff8fab" opacity=".55"/>
  ${spy ? `<path d="M40 82 H180" stroke="${O}" stroke-width="7"/><rect x="44" y="72" width="56" height="38" rx="14" fill="#111" ${S}/><rect x="120" y="72" width="56" height="38" rx="14" fill="#111" ${S}/>
    <path d="M54 80 l14 0" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/><path d="M130 80 l14 0" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>`
  : `<circle cx="80" cy="88" r="10" fill="${O}"/><circle cx="140" cy="88" r="10" fill="${O}"/><circle cx="83" cy="84" r="3.5" fill="#fff"/><circle cx="143" cy="84" r="3.5" fill="#fff"/>`}
  <ellipse cx="110" cy="128" rx="36" ry="26" fill="#f2c4a8" ${S}/>
  <ellipse cx="110" cy="114" rx="18" ry="12" fill="#ff6f91" ${S} stroke-width="5"/>
  <ellipse cx="105" cy="110" rx="5" ry="3" fill="#fff" opacity=".7"/>
  <path d="M100 138 h20 v16 h-20z" fill="#fff" ${S} stroke-width="4"/><path d="M110 138 v16" stroke="${O}" stroke-width="3"/>
  <path d="M74 126 L40 118 M74 134 L38 136 M146 126 L180 118 M146 134 L182 136" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="62" cy="236" rx="30" ry="18" fill="#f2c4a8" ${S}/><ellipse cx="158" cy="236" rx="30" ry="18" fill="#f2c4a8" ${S}/>
  <path d="M50 226 v12 M62 224 v14 M74 226 v12 M146 226 v12 M158 224 v14 M170 226 v12" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`),
brain: svg('0 0 220 230', `
  <path d="M58 168 C18 166 14 116 42 104 C24 66 66 40 90 54 C100 24 148 24 154 52 C186 40 212 80 190 106 C214 126 194 168 160 164 C150 186 72 190 58 168Z" fill="url(#gP)" ${S}/>
  <path d="M110 50 C98 84 122 116 108 172" fill="none" stroke="#c9446c" stroke-width="6" stroke-linecap="round"/>
  <path d="M50 110 C64 100 74 112 70 124 M150 66 C162 74 160 88 150 92 M64 70 C76 64 86 72 84 82 M160 128 C172 132 176 146 166 152" fill="none" stroke="#c9446c" stroke-width="5" stroke-linecap="round"/>
  <path d="M60 80 C66 70 76 66 84 66" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>
  <circle cx="86" cy="124" r="24" fill="#fff" fill-opacity=".35" ${S} stroke-width="5"/><circle cx="138" cy="124" r="24" fill="#fff" fill-opacity=".35" ${S} stroke-width="5"/>
  <path d="M110 122 h4" stroke="${O}" stroke-width="5"/>
  <circle cx="90" cy="126" r="7" fill="${O}"/><circle cx="134" cy="126" r="7" fill="${O}"/>
  <path d="M98 154 C106 162 118 162 126 154" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`),
qblock: svg('0 0 220 230', `
  <rect x="22" y="18" width="176" height="176" rx="26" fill="url(#gG)" ${S} stroke-width="7"/>
  <rect x="38" y="34" width="144" height="144" rx="16" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6"/>
  <circle cx="46" cy="42" r="7" fill="#a86b12"/><circle cx="174" cy="42" r="7" fill="#a86b12"/><circle cx="46" cy="170" r="7" fill="#a86b12"/><circle cx="174" cy="170" r="7" fill="#a86b12"/>
  <path d="M82 84 C82 56 138 52 138 84 C138 104 110 104 110 128" fill="none" stroke="${O}" stroke-width="30" stroke-linecap="round"/>
  <path d="M82 84 C82 56 138 52 138 84 C138 104 110 104 110 128" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/>
  <circle cx="110" cy="158" r="14" fill="#fff" ${S}/>`),
bulb: svg('0 0 220 250', `
  <circle cx="110" cy="92" r="104" fill="url(#gGlow)"/>
  <path d="M110 20 C160 20 186 60 180 98 C175 128 150 142 142 168 H78 C70 142 45 128 40 98 C34 60 60 20 110 20Z" fill="url(#gL)" ${S}/>
  <path d="M86 140 C86 112 96 96 102 88 C108 98 112 98 118 88 C124 96 134 112 134 140" fill="none" stroke="#c97a00" stroke-width="5" stroke-linecap="round"/>
  <path d="M64 70 C70 50 86 40 100 38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <rect x="76" y="166" width="68" height="44" rx="8" fill="url(#gS)" ${S}/>
  <path d="M78 180 H142 M78 194 H142" stroke="${O}" stroke-width="4"/>
  <path d="M90 210 H130 L120 226 H100Z" fill="#555" ${S} stroke-width="5"/>`),
hammer: svg('0 0 320 130', `
  <rect x="0" y="54" width="226" height="22" rx="11" fill="url(#gW)" ${S}/>
  <rect x="12" y="58" width="190" height="6" rx="3" fill="#fff" opacity=".3"/>
  <rect x="206" y="8" width="104" height="114" rx="22" fill="url(#gR)" ${S}/>
  <rect x="222" y="8" width="16" height="114" fill="url(#gG)" ${S} stroke-width="4"/><rect x="278" y="8" width="16" height="114" fill="url(#gG)" ${S} stroke-width="4"/>
  <rect x="244" y="20" width="26" height="12" rx="6" fill="#fff" opacity=".45"/>`),
burst: '<svg viewBox="0 0 360 200"><g fill="#ffe14a" stroke="' + O + '" stroke-width="5" stroke-linejoin="round">' +
  [[60, 90, 26], [300, 80, 30], [110, 30, 18], [250, 26, 20], [180, 10, 22], [30, 160, 16], [330, 160, 18]].map(([x, y, r]) =>
    '<path d="M' + x + ' ' + (y - r) + ' Q' + (x + r * .25) + ' ' + (y - r * .25) + ' ' + (x + r) + ' ' + y + ' Q' + (x + r * .25) + ' ' + (y + r * .25) + ' ' + x + ' ' + (y + r) + ' Q' + (x - r * .25) + ' ' + (y + r * .25) + ' ' + (x - r) + ' ' + y + ' Q' + (x - r * .25) + ' ' + (y - r * .25) + ' ' + x + ' ' + (y - r) + 'Z"/>').join('') + '</g></svg>',
giftIcon: svg('0 0 220 240', `<rect x="30" y="118" width="160" height="114" rx="12" fill="url(#gR)" ${S} stroke-width="10"/><rect x="96" y="118" width="28" height="114" fill="url(#gG)" ${S} stroke-width="8"/><rect x="16" y="86" width="188" height="42" rx="12" fill="url(#gR)" ${S} stroke-width="10"/><rect x="96" y="86" width="28" height="42" fill="url(#gG)" ${S} stroke-width="8"/><path d="M110 86 C70 22 22 52 50 82 C62 94 90 90 110 86Z M110 86 C150 22 198 52 170 82 C158 94 130 90 110 86Z" fill="url(#gG)" ${S} stroke-width="10"/>`),
};
const IMG = n => '<img src="../etkinlik/img/' + n + '.webp" alt="">';
const arrow = '<svg viewBox="0 0 70 30"><path d="M2 15 H62 M48 3 L64 15 L48 27" fill="none" stroke="#ffe14a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

