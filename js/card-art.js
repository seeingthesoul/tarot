(function (global) {
  'use strict';

  const AT = (global.AstralTarot = global.AstralTarot || {});

  const SUIT_THEMES = {
    major: { bg1: '#1a162b', bg2: '#0e0c1b', accent: '#e5c176', glow: '#d8b46c', secondary: '#9a7fd4' },
    wands: { bg1: '#281519', bg2: '#140b0e', accent: '#ea956e', glow: '#e07a5f', secondary: '#f2c57c' },
    cups: { bg1: '#111f2d', bg2: '#09111b', accent: '#7ec4db', glow: '#64a6bd', secondary: '#c9d9f0' },
    swords: { bg1: '#191a2e', bg2: '#0c0d1a', accent: '#c9c5f2', glow: '#a9a4e3', secondary: '#e4d8b4' },
    pentacles: { bg1: '#12221c', bg2: '#09130f', accent: '#98ccb2', glow: '#81b29a', secondary: '#e6c87a' }
  };

  // Bespoke centerpiece SVG art for each of the 22 Major Arcana (viewBox center ~ 100, 145)
  const MAJOR_ART = {
    0: // 愚者 The Fool: radiant sun, cliff ledge, white rose star, leap arc
      '<circle cx="136" cy="96" r="14" fill="url(#goldGrad)" opacity="0.9"/>' +
      '<g stroke="#f0d799" stroke-width="1.3" opacity="0.75">' +
      '<line x1="136" y1="74" x2="136" y2="66"/><line x1="158" y1="96" x2="164" y2="96"/>' +
      '<line x1="120" y1="80" x2="115" y2="75"/><line x1="152" y1="80" x2="157" y2="75"/>' +
      '<line x1="152" y1="112" x2="157" y2="117"/></g>' +
      '<path d="M36 218 L78 182 L106 196 L128 218 Z" fill="#2b2345" stroke="#d8b46c" stroke-width="1.2"/>' +
      '<path d="M72 178 Q104 106 146 146" fill="none" stroke="#f0d799" stroke-width="1.5" stroke-dasharray="3 3"/>' +
      '<circle cx="100" cy="142" r="24" fill="none" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<path d="M100 122 L105 137 L120 142 L105 147 L100 162 L95 147 L80 142 L95 137 Z" fill="url(#goldGrad)"/>' +
      '<circle cx="100" cy="142" r="4" fill="#141024"/>',

    1: // 魔術師 The Magician: lemniscate infinity, raised wand, four elemental symbols
      '<path d="M76 92 C76 80 94 80 100 92 C106 104 124 104 124 92 C124 80 106 80 100 92 C94 104 76 104 76 92 Z" fill="none" stroke="#f0d799" stroke-width="2.2"/>' +
      '<line x1="100" y1="108" x2="100" y2="196" stroke="url(#goldGrad)" stroke-width="3.2" stroke-linecap="round"/>' +
      '<polygon points="100,102 106,114 94,114" fill="#f0d799"/>' +
      '<circle cx="100" cy="152" r="28" fill="none" stroke="#d8b46c" stroke-width="1.2" opacity="0.65"/>' +
      '<polygon points="62,146 70,132 78,146" fill="none" stroke="#e07a5f" stroke-width="1.6"/>' +
      '<polygon points="122,134 138,134 130,148" fill="none" stroke="#64a6bd" stroke-width="1.6"/>' +
      '<polygon points="62,182 70,168 78,182" fill="none" stroke="#b8b5e8" stroke-width="1.6"/><line x1="64" y1="175" x2="76" y2="175" stroke="#b8b5e8" stroke-width="1.2"/>' +
      '<circle cx="130" cy="176" r="8" fill="none" stroke="#81b29a" stroke-width="1.6"/><circle cx="130" cy="176" r="2.2" fill="#81b29a"/>',

    2: // 女祭司 The High Priestess: twin pillars B & J, triple moon, veil
      '<rect x="44" y="96" width="20" height="114" rx="2" fill="#0c0b16" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<rect x="136" y="96" width="20" height="114" rx="2" fill="#e6dcc8" stroke="#d8b46c" stroke-width="1.4" opacity="0.9"/>' +
      '<text x="54" y="158" text-anchor="middle" fill="#d8b46c" font-size="13" font-family="Cinzel,serif">B</text>' +
      '<text x="146" y="158" text-anchor="middle" fill="#181428" font-size="13" font-family="Cinzel,serif">J</text>' +
      '<circle cx="100" cy="126" r="16" fill="url(#goldGrad)"/>' +
      '<path d="M74 114 A14 14 0 0 0 74 138 A10 10 0 0 1 74 114 Z" fill="#f0d799"/>' +
      '<path d="M126 114 A14 14 0 0 1 126 138 A10 10 0 0 0 126 114 Z" fill="#f0d799"/>' +
      '<path d="M76 178 A26 26 0 0 0 124 178 A22 22 0 0 1 76 178 Z" fill="#d8b46c"/>' +
      '<line x1="100" y1="146" x2="100" y2="174" stroke="#f0d799" stroke-width="1.4"/>' +
      '<line x1="88" y1="160" x2="112" y2="160" stroke="#f0d799" stroke-width="1.4"/>',

    3: // 皇后 The Empress: crown of 12 stars, Venus emblem, wheat stalks
      '<g fill="#f0d799">' +
      '<circle cx="70" cy="96" r="2.3"/><circle cx="80" cy="86" r="2.5"/><circle cx="93" cy="81" r="2.7"/>' +
      '<circle cx="107" cy="81" r="2.7"/><circle cx="120" cy="86" r="2.5"/><circle cx="130" cy="96" r="2.3"/>' +
      '</g>' +
      '<circle cx="100" cy="134" r="24" fill="none" stroke="url(#goldGrad)" stroke-width="3"/>' +
      '<line x1="100" y1="158" x2="100" y2="196" stroke="url(#goldGrad)" stroke-width="3"/>' +
      '<line x1="82" y1="176" x2="118" y2="176" stroke="url(#goldGrad)" stroke-width="3"/>' +
      '<path d="M56 202 Q66 164 78 148" fill="none" stroke="#81b29a" stroke-width="1.6"/>' +
      '<path d="M144 202 Q134 164 122 148" fill="none" stroke="#81b29a" stroke-width="1.6"/>' +
      '<circle cx="100" cy="134" r="9" fill="#d8b46c" opacity="0.28"/>',

    4: // 皇帝 The Emperor: geometric crown, ankh scepter, architectural throne & ram horns
      '<path d="M62 114 L74 88 L88 106 L100 82 L112 106 L126 88 L138 114 Z" fill="none" stroke="url(#goldGrad)" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="64" y="114" width="72" height="8" fill="url(#goldGrad)" opacity="0.85"/>' +
      '<circle cx="100" cy="146" r="14" fill="none" stroke="#f0d799" stroke-width="2.6"/>' +
      '<line x1="100" y1="160" x2="100" y2="204" stroke="#f0d799" stroke-width="2.8"/>' +
      '<line x1="82" y1="174" x2="118" y2="174" stroke="#f0d799" stroke-width="2.8"/>' +
      '<path d="M48 164 C42 146 60 138 66 152" fill="none" stroke="#e07a5f" stroke-width="2"/>' +
      '<path d="M152 164 C158 146 140 138 134 152" fill="none" stroke="#e07a5f" stroke-width="2"/>',

    5: // 教皇 The Hierophant: triple papal cross, crossed sacred keys
      '<line x1="100" y1="84" x2="100" y2="168" stroke="url(#goldGrad)" stroke-width="2.8"/>' +
      '<line x1="84" y1="98" x2="116" y2="98" stroke="url(#goldGrad)" stroke-width="2.4"/>' +
      '<line x1="78" y1="114" x2="122" y2="114" stroke="url(#goldGrad)" stroke-width="2.4"/>' +
      '<line x1="72" y1="130" x2="128" y2="130" stroke="url(#goldGrad)" stroke-width="2.4"/>' +
      '<g stroke="#e6dcc8" stroke-width="2" fill="none">' +
      '<line x1="72" y1="196" x2="128" y2="156"/><circle cx="70" cy="198" r="8"/>' +
      '<line x1="128" y1="196" x2="72" y2="156"/><circle cx="130" cy="198" r="8"/>' +
      '</g>',

    6: // 戀人 The Lovers: radiant angel sun above twin interlocking rings & chalice heart
      '<circle cx="100" cy="98" r="14" fill="url(#goldGrad)"/>' +
      '<path d="M54 114 Q78 88 100 108 Q122 88 146 114" fill="none" stroke="#f0d799" stroke-width="1.8"/>' +
      '<circle cx="84" cy="154" r="24" fill="none" stroke="#e08ca5" stroke-width="2.2"/>' +
      '<circle cx="116" cy="154" r="24" fill="none" stroke="#f0d799" stroke-width="2.2"/>' +
      '<path d="M100 144 L104 154 L100 164 L96 154 Z" fill="#f4efe6"/>' +
      '<path d="M72 198 Q100 182 128 198" fill="none" stroke="#d8b46c" stroke-width="1.5"/>',

    7: // 戰車 The Chariot: starry canopy, winged sun emblem, twin opposing moons, chariot wheel
      '<path d="M52 104 Q100 76 148 104" fill="none" stroke="#d8b46c" stroke-width="2"/>' +
      '<polygon points="100,98 134,126 100,154 66,126" fill="none" stroke="url(#goldGrad)" stroke-width="2"/>' +
      '<circle cx="100" cy="126" r="10" fill="url(#goldGrad)"/>' +
      '<path d="M62 126 Q48 118 42 126 Q48 134 62 126 Z" fill="#c9c5f2" opacity="0.8"/>' +
      '<path d="M138 126 Q152 118 158 126 Q152 134 138 126 Z" fill="#c9c5f2" opacity="0.8"/>' +
      '<circle cx="72" cy="182" r="15" fill="none" stroke="#f0d799" stroke-width="1.8"/>' +
      '<circle cx="128" cy="182" r="15" fill="none" stroke="#64a6bd" stroke-width="1.8"/>' +
      '<line x1="72" y1="167" x2="72" y2="197" stroke="#f0d799" stroke-width="1.2"/>' +
      '<line x1="128" y1="167" x2="128" y2="197" stroke="#64a6bd" stroke-width="1.2"/>',

    8: // 力量 Strength: infinity halo above radiant lion solar crest
      '<path d="M76 92 C76 80 94 80 100 92 C106 104 124 104 124 92 C124 80 106 80 100 92 C94 104 76 104 76 92 Z" fill="none" stroke="#f0d799" stroke-width="2.2"/>' +
      '<circle cx="100" cy="154" r="34" fill="none" stroke="#e07a5f" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<circle cx="100" cy="154" r="24" fill="none" stroke="url(#goldGrad)" stroke-width="2.4"/>' +
      '<path d="M84 146 Q100 130 116 146 Q118 168 100 176 Q82 168 84 146 Z" fill="#d8b46c" opacity="0.22" stroke="#f0d799" stroke-width="1.8"/>' +
      '<circle cx="92" cy="150" r="2" fill="#f0d799"/><circle cx="108" cy="150" r="2" fill="#f0d799"/>' +
      '<path d="M95 162 Q100 166 105 162" fill="none" stroke="#f0d799" stroke-width="1.6"/>',

    9: // 隱者 The Hermit: lantern containing 6-pointed star above mountain peak
      '<polygon points="44,206 100,148 156,206" fill="#18162c" stroke="#d8b46c" stroke-width="1.5"/>' +
      '<polygon points="78,172 100,148 122,172 108,168 100,174 92,168" fill="#d8b46c" opacity="0.35"/>' +
      '<polygon points="100,82 122,102 116,136 84,136 78,102" fill="rgba(240,215,153,0.12)" stroke="url(#goldGrad)" stroke-width="2"/>' +
      '<polygon points="100,96 111,116 89,116" fill="none" stroke="#f0d799" stroke-width="1.4"/>' +
      '<polygon points="100,122 111,102 89,102" fill="none" stroke="#f0d799" stroke-width="1.4"/>' +
      '<circle cx="100" cy="109" r="3" fill="#fff7df"/>',

    10: // 命運之輪 Wheel of Fortune: 8-spoked cosmic wheel + corner alchemy stars
      '<circle cx="100" cy="146" r="46" fill="none" stroke="url(#goldGrad)" stroke-width="2.4"/>' +
      '<circle cx="100" cy="146" r="32" fill="none" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<circle cx="100" cy="146" r="11" fill="url(#goldGrad)"/>' +
      '<g stroke="#f0d799" stroke-width="1.5">' +
      '<line x1="100" y1="100" x2="100" y2="192"/><line x1="54" y1="146" x2="146" y2="146"/>' +
      '<line x1="67" y1="113" x2="133" y2="179"/><line x1="133" y1="113" x2="67" y2="179"/>' +
      '</g>' +
      '<circle cx="52" cy="96" r="3" fill="#e07a5f"/><circle cx="148" cy="96" r="3" fill="#64a6bd"/>' +
      '<circle cx="52" cy="196" r="3" fill="#81b29a"/><circle cx="148" cy="196" r="3" fill="#b8b5e8"/>',

    11: // 正義 Justice: upright sword + balanced golden scales
      '<line x1="100" y1="84" x2="100" y2="206" stroke="#f4efe6" stroke-width="2.6"/>' +
      '<polygon points="100,78 105,92 95,92" fill="#f4efe6"/>' +
      '<line x1="82" y1="184" x2="118" y2="184" stroke="url(#goldGrad)" stroke-width="3"/>' +
      '<line x1="56" y1="124" x2="144" y2="124" stroke="url(#goldGrad)" stroke-width="2.4"/>' +
      '<path d="M56 124 L46 154 L66 154 Z" fill="none" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<path d="M44 154 Q56 168 68 154 Z" fill="url(#goldGrad)"/>' +
      '<path d="M144 124 L134 154 L154 154 Z" fill="none" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<path d="M132 154 Q144 168 156 154 Z" fill="url(#goldGrad)"/>',

    12: // 倒吊人 The Hanged Man: T-shaped living tree, suspended triangle & radiant halo
      '<line x1="54" y1="96" x2="146" y2="96" stroke="#81b29a" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="100" y1="96" x2="100" y2="152" stroke="url(#goldGrad)" stroke-width="2"/>' +
      '<polygon points="78,132 122,132 100,176" fill="none" stroke="#f0d799" stroke-width="2"/>' +
      '<circle cx="100" cy="186" r="14" fill="url(#goldGrad)" opacity="0.25" stroke="#f0d799" stroke-width="1.8"/>' +
      '<circle cx="100" cy="186" r="6" fill="#f0d799"/>' +
      '<g stroke="#f0d799" stroke-width="1.1" opacity="0.75">' +
      '<line x1="100" y1="204" x2="100" y2="212"/><line x1="82" y1="196" x2="75" y2="201"/><line x1="118" y1="196" x2="125" y2="201"/>' +
      '</g>',

    13: // 死神 Death: mystic white 5-petal rose, crescent eclipse & rising horizon sun
      '<circle cx="100" cy="128" r="30" fill="none" stroke="#e6dcc8" stroke-width="1.8"/>' +
      '<g stroke="#f4efe6" stroke-width="1.4" fill="rgba(244,239,230,0.12)">' +
      '<circle cx="100" cy="112" r="10"/><circle cx="115" cy="123" r="10"/><circle cx="109" cy="141" r="10"/>' +
      '<circle cx="91" cy="141" r="10"/><circle cx="85" cy="123" r="10"/>' +
      '</g>' +
      '<circle cx="100" cy="128" r="6" fill="#d8b46c"/>' +
      '<line x1="42" y1="192" x2="158" y2="192" stroke="#d8b46c" stroke-width="1.6"/>' +
      '<path d="M74 192 A26 26 0 0 1 126 192 Z" fill="url(#goldGrad)" opacity="0.85"/>',

    14: // 節制 Temperance: two chalices with golden flowing stream & winged triangle
      '<polygon points="100,88 118,116 82,116" fill="none" stroke="#f0d799" stroke-width="1.8"/>' +
      '<path d="M56 122 L76 122 L70 144 L62 144 Z" fill="url(#goldGrad)"/>' +
      '<path d="M124 166 L144 166 L138 188 L130 188 Z" fill="url(#goldGrad)"/>' +
      '<path d="M72 134 C102 126 98 172 128 172" fill="none" stroke="#7ec4db" stroke-width="3.2"/>' +
      '<path d="M72 139 C98 134 102 178 128 177" fill="none" stroke="#f0d799" stroke-width="1.6" stroke-dasharray="3 2"/>' +
      '<circle cx="100" cy="198" r="10" fill="none" stroke="#d8b46c" stroke-width="1.4"/>',

    15: // 惡魔 The Devil: inverted pentagram, twin loose chain links, torch flame
      '<circle cx="100" cy="134" r="36" fill="none" stroke="#e07a5f" stroke-width="1.8"/>' +
      '<polygon points="100,168 77,104 132,144 68,144 123,104" fill="none" stroke="url(#goldGrad)" stroke-width="1.9" stroke-linejoin="round"/>' +
      '<ellipse cx="72" cy="192" rx="14" ry="8" fill="none" stroke="#d8b46c" stroke-width="2"/>' +
      '<ellipse cx="100" cy="192" rx="14" ry="8" fill="none" stroke="#e07a5f" stroke-width="2"/>' +
      '<ellipse cx="128" cy="192" rx="14" ry="8" fill="none" stroke="#d8b46c" stroke-width="2"/>',

    16: // 高塔 The Tower: tall spire struck by golden lightning, falling crown
      '<rect x="76" y="122" width="48" height="86" fill="#211b36" stroke="#d8b46c" stroke-width="1.8"/>' +
      '<rect x="92" y="142" width="16" height="22" rx="8" fill="#0d0b17" stroke="#e07a5f" stroke-width="1.4"/>' +
      '<path d="M74 116 L84 102 L100 112 L116 102 L126 116 Z" fill="none" stroke="url(#goldGrad)" stroke-width="2" transform="rotate(14 100 110)"/>' +
      '<polyline points="148,78 112,114 126,118 90,152" fill="none" stroke="#f6dd8d" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="144" r="3" fill="#e07a5f"/><circle cx="144" cy="162" r="3" fill="#f0d799"/>',

    17: // 星星 The Star: large luminous 8-pointed star surrounded by 7 smaller stars & water ripples
      '<path d="M100 84 L107 118 L140 124 L107 130 L100 164 L93 130 L60 124 L93 118 Z" fill="url(#goldGrad)"/>' +
      '<path d="M76 100 L96 120 L100 124 L104 120 L124 100 L104 124 L124 148 L100 128 L76 148 L96 124 Z" fill="#fff7df" opacity="0.75"/>' +
      '<g fill="#f0d799">' +
      '<circle cx="56" cy="96" r="2.6"/><circle cx="144" cy="96" r="2.6"/>' +
      '<circle cx="48" cy="134" r="2.2"/><circle cx="152" cy="134" r="2.2"/>' +
      '<circle cx="66" cy="160" r="2.4"/><circle cx="134" cy="160" r="2.4"/><circle cx="100" cy="172" r="2.2"/>' +
      '</g>' +
      '<path d="M46 190 Q73 182 100 190 T154 190" fill="none" stroke="#7ec4db" stroke-width="1.8"/>' +
      '<path d="M56 202 Q78 195 100 202 T144 202" fill="none" stroke="#7ec4db" stroke-width="1.4" opacity="0.7"/>',

    18: // 月亮 The Moon: full moon & crescent, twin distant towers, winding path through water
      '<circle cx="100" cy="112" r="24" fill="url(#goldGrad)" opacity="0.9"/>' +
      '<circle cx="110" cy="108" r="20" fill="#171429"/>' +
      '<rect x="46" y="144" width="20" height="58" fill="#1e1b36" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<rect x="134" y="144" width="20" height="58" fill="#1e1b36" stroke="#d8b46c" stroke-width="1.4"/>' +
      '<path d="M96 206 Q86 182 100 164 Q112 148 100 140" fill="none" stroke="#f0d799" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<path d="M44 202 Q100 190 156 202" fill="none" stroke="#64a6bd" stroke-width="1.8"/>',

    19: // 太陽 The Sun: grand 16-ray radiant golden sun & blooming sunflower ring
      '<circle cx="100" cy="144" r="26" fill="url(#goldGrad)"/>' +
      '<circle cx="100" cy="144" r="18" fill="none" stroke="#1b162d" stroke-width="1.2" opacity="0.45"/>' +
      (function () {
        let rays = '';
        for (let i = 0; i < 16; i++) {
          const deg = i * 22.5;
          const len = i % 2 === 0 ? 52 : 41;
          rays += '<line x1="100" y1="112" x2="100" y2="' + (144 - len) + '" stroke="' + (i % 2 === 0 ? '#f6dd8d' : '#e07a5f') + '" stroke-width="' + (i % 2 === 0 ? '2.4' : '1.4') + '" transform="rotate(' + deg + ' 100 144)"/>';
        }
        return rays;
      })(),

    20: // 審判 Judgement: golden trumpet with sound waves, soaring wings & rising stars
      '<path d="M52 126 Q76 92 100 120 Q124 92 148 126 Q124 128 100 144 Q76 128 52 126 Z" fill="rgba(240,215,153,0.16)" stroke="url(#goldGrad)" stroke-width="1.8"/>' +
      '<polygon points="100,84 106,138 94,138" fill="url(#goldGrad)"/>' +
      '<ellipse cx="100" cy="140" rx="14" ry="4.5" fill="#f0d799"/>' +
      '<path d="M74 162 Q100 176 126 162" fill="none" stroke="#f0d799" stroke-width="1.6"/>' +
      '<path d="M62 178 Q100 198 138 178" fill="none" stroke="#d8b46c" stroke-width="1.4" opacity="0.75"/>' +
      '<path d="M52 194 Q100 216 148 194" fill="none" stroke="#d8b46c" stroke-width="1.2" opacity="0.5"/>',

    21: // 世界 The World: grand laurel oval wreath, center radiant orb, four corner emblems
      '<ellipse cx="100" cy="146" rx="34" ry="52" fill="none" stroke="#81b29a" stroke-width="3"/>' +
      '<ellipse cx="100" cy="146" rx="28" ry="46" fill="none" stroke="url(#goldGrad)" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<circle cx="100" cy="146" r="14" fill="url(#goldGrad)"/>' +
      '<circle cx="100" cy="146" r="22" fill="none" stroke="#f0d799" stroke-width="1.2" opacity="0.65"/>' +
      '<polygon points="50,94 56,104 44,104" fill="#e07a5f"/>' +
      '<polygon points="150,104 156,94 144,94" fill="#64a6bd"/>' +
      '<circle cx="50" cy="196" r="5" fill="#81b29a"/>' +
      '<polygon points="150,190 156,196 150,202 144,196" fill="#b8b5e8"/>'
  };

  function suitIcon(suit, x, y, scale, color) {
    const s = scale || 1;
    if (suit === 'wands') {
      return (
        '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
        '<line x1="0" y1="-15" x2="0" y2="15" stroke="' + color + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M0 -8 C7 -12 9 -6 2 -3" fill="#81b29a"/>' +
        '<path d="M0 3 C-7 -1 -9 5 -2 8" fill="#81b29a"/>' +
        '<circle cx="0" cy="-16" r="3" fill="#f6dd8d"/>' +
        '</g>'
      );
    }
    if (suit === 'cups') {
      return (
        '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
        '<path d="M-11 -11 L11 -11 C10 1 6 5 0 6 C-6 5 -10 1 -11 -11 Z" fill="' + color + '" opacity="0.9"/>' +
        '<line x1="0" y1="5" x2="0" y2="13" stroke="' + color + '" stroke-width="2.6"/>' +
        '<line x1="-8" y1="14" x2="8" y2="14" stroke="' + color + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M-8 -11 Q0 -6 8 -11" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/>' +
        '</g>'
      );
    }
    if (suit === 'swords') {
      return (
        '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
        '<polygon points="0,-18 3.2,-10 2.2,8 -2.2,8 -3.2,-10" fill="' + color + '"/>' +
        '<line x1="-10" y1="8" x2="10" y2="8" stroke="#f0d799" stroke-width="2.6" stroke-linecap="round"/>' +
        '<line x1="0" y1="8" x2="0" y2="15" stroke="#f0d799" stroke-width="2.4"/>' +
        '<circle cx="0" cy="16.5" r="2.4" fill="#f0d799"/>' +
        '</g>'
      );
    }
    // pentacles
    return (
      '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<circle cx="0" cy="0" r="13" fill="rgba(216,180,108,0.16)" stroke="' + color + '" stroke-width="2"/>' +
      '<polygon points="0,-10 3,-3 10,-3 4.5,1.5 6.5,8.5 0,4.5 -6.5,8.5 -4.5,1.5 -10,-3 -3,-3" fill="none" stroke="#f0d799" stroke-width="1.3" stroke-linejoin="round"/>' +
      '</g>'
    );
  }

  // Pip coordinates for ranks 1..10 inside card center area (x: 52..148, y: 92..198)
  const PIP_COORDS = {
    1: [[100, 145, 2.2]],
    2: [[100, 114, 1.25], [100, 176, 1.25]],
    3: [[100, 108, 1.1], [72, 174, 1.1], [128, 174, 1.1]],
    4: [[72, 114, 1.05], [128, 114, 1.05], [72, 176, 1.05], [128, 176, 1.05]],
    5: [[70, 108, 0.95], [130, 108, 0.95], [100, 145, 1.05], [70, 182, 0.95], [130, 182, 0.95]],
    6: [[72, 105, 0.9], [128, 105, 0.9], [72, 145, 0.9], [128, 145, 0.9], [72, 185, 0.9], [128, 185, 0.9]],
    7: [[100, 102, 0.85], [68, 128, 0.85], [132, 128, 0.85], [100, 152, 0.85], [68, 182, 0.85], [132, 182, 0.85], [100, 194, 0.85]],
    8: [[68, 100, 0.82], [132, 100, 0.82], [68, 130, 0.82], [132, 130, 0.82], [68, 160, 0.82], [132, 160, 0.82], [68, 190, 0.82], [132, 190, 0.82]],
    9: [[66, 102, 0.78], [100, 102, 0.78], [134, 102, 0.78], [66, 145, 0.78], [100, 145, 0.82], [134, 145, 0.78], [66, 188, 0.78], [100, 188, 0.78], [134, 188, 0.78]],
    10: [[66, 98, 0.74], [134, 98, 0.74], [100, 118, 0.74], [66, 138, 0.74], [134, 138, 0.74], [66, 166, 0.74], [134, 166, 0.74], [100, 184, 0.74], [66, 198, 0.74], [134, 198, 0.74]]
  };

  function renderCourtArt(card, theme) {
    let crest = '';
    if (card.rank === 'page') {
      // Feather / star banner crest
      crest =
        '<path d="M72 104 Q100 84 128 104" fill="none" stroke="#f0d799" stroke-width="1.8"/>' +
        '<polygon points="100,82 105,94 117,96 106,102 109,114 100,106 91,114 94,102 83,96 95,94" fill="url(#goldGrad)"/>';
    } else if (card.rank === 'knight') {
      // Winged shield & chevron crest
      crest =
        '<path d="M58 106 Q78 88 100 100 Q122 88 142 106" fill="none" stroke="url(#goldGrad)" stroke-width="2.2"/>' +
        '<polyline points="82,110 100,90 118,110" fill="none" stroke="#f4efe6" stroke-width="2"/>';
    } else if (card.rank === 'queen') {
      // Tiara with crescent moon & pearls
      crest =
        '<path d="M66 112 Q82 88 100 102 Q118 88 134 112 Z" fill="rgba(240,215,153,0.18)" stroke="url(#goldGrad)" stroke-width="2"/>' +
        '<circle cx="100" cy="88" r="5" fill="#f0d799"/>' +
        '<circle cx="78" cy="96" r="3" fill="#f0d799"/><circle cx="122" cy="96" r="3" fill="#f0d799"/>';
    } else {
      // Royal sovereign 5-point crown
      crest =
        '<path d="M62 114 L70 86 L86 102 L100 80 L114 102 L130 86 L138 114 Z" fill="rgba(240,215,153,0.22)" stroke="url(#goldGrad)" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<rect x="64" y="112" width="72" height="6" fill="url(#goldGrad)"/>';
    }

    return (
      crest +
      '<circle cx="100" cy="158" r="34" fill="none" stroke="' + theme.accent + '" stroke-width="1.5" opacity="0.65"/>' +
      '<circle cx="100" cy="158" r="26" fill="rgba(255,255,255,0.03)" stroke="#d8b46c" stroke-width="1"/>' +
      suitIcon(card.suit, 100, 158, 1.55, theme.accent) +
      '<text x="100" y="208" text-anchor="middle" fill="#d8b46c" font-size="9.5" letter-spacing="2.4" font-family="Cinzel,serif">' +
      card.en.split(' ')[0].toUpperCase() +
      '</text>'
    );
  }

  function renderMinorArt(card, theme) {
    if (card.isCourt) {
      return renderCourtArt(card, theme);
    }
    const coords = PIP_COORDS[card.number] || PIP_COORDS[1];
    let out = '';
    if (card.number === 1) {
      // Radiant halo for Aces
      out +=
        '<circle cx="100" cy="145" r="46" fill="none" stroke="' + theme.accent + '" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.6"/>' +
        '<circle cx="100" cy="145" r="34" fill="' + theme.glow + '" opacity="0.12"/>';
    }
    coords.forEach(function (pt) {
      out += suitIcon(card.suit, pt[0], pt[1], pt[2], theme.accent);
    });
    return out;
  }

  let svgUidCounter = 0;

  AT.renderCardFrontSVG = function (card) {
    const theme = SUIT_THEMES[card.suit] || SUIT_THEMES.major;
    const uid = card.id.replace(/[^a-z0-9]/gi, '') + '-' + (++svgUidCounter);
    const goldId = 'gold-' + uid;
    const rawInnerArt = card.arcana === 'major'
      ? (MAJOR_ART[card.number] || MAJOR_ART[0])
      : renderMinorArt(card, theme);
    const innerArt = rawInnerArt.replace(/url\(#goldGrad\)/g, 'url(#' + goldId + ')');

    return (
      '<svg class="tarot-svg" viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + card.name + '">' +
      '<defs>' +
      '<linearGradient id="bg-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + theme.bg1 + '"/>' +
      '<stop offset="100%" stop-color="' + theme.bg2 + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + goldId + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#f6e0a4"/>' +
      '<stop offset="50%" stop-color="#d8b46c"/>' +
      '<stop offset="100%" stop-color="#a8833c"/>' +
      '</linearGradient>' +
      '<radialGradient id="halo-' + uid + '" cx="50%" cy="46%" r="48%">' +
      '<stop offset="0%" stop-color="' + theme.glow + '" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="' + theme.bg2 + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      // Base card surface
      '<rect x="2" y="2" width="196" height="316" rx="14" fill="url(#bg-' + uid + ')" stroke="#d8b46c" stroke-width="1.8"/>' +
      '<rect x="9" y="9" width="182" height="302" rx="9" fill="none" stroke="#d8b46c" stroke-width="0.9" opacity="0.65"/>' +
      // Arch window backdrop
      '<path d="M22 252 L22 72 Q100 34 178 72 L178 252 Z" fill="url(#halo-' + uid + ')" stroke="#d8b46c" stroke-width="0.85" opacity="0.85"/>' +
      // Subtle starlight speckles
      '<g fill="#f6e0a4" opacity="0.5">' +
      '<circle cx="34" cy="68" r="1.1"/><circle cx="166" cy="68" r="1.1"/>' +
      '<circle cx="38" cy="236" r="1.1"/><circle cx="162" cy="236" r="1.1"/>' +
      '<circle cx="100" cy="56" r="1.4"/>' +
      '</g>' +
      // Top numeral badge
      '<rect x="76" y="17" width="48" height="22" rx="11" fill="' + theme.bg2 + '" stroke="#d8b46c" stroke-width="1"/>' +
      '<text x="100" y="32" text-anchor="middle" fill="#f0d799" font-size="11.5" font-weight="600" letter-spacing="1.2" font-family="Cinzel, \'Noto Serif TC\', serif">' + card.roman + '</text>' +
      // Bespoke center art
      '<g class="tarot-emblem">' + innerArt + '</g>' +
      // Bottom ornate nameplate
      '<line x1="26" y1="258" x2="174" y2="258" stroke="#d8b46c" stroke-width="0.8" opacity="0.6"/>' +
      '<text x="100" y="281" text-anchor="middle" fill="#f5efe2" font-size="16" font-weight="600" letter-spacing="2" font-family="\'Noto Serif TC\', serif">' + card.name + '</text>' +
      '<text x="100" y="298" text-anchor="middle" fill="' + theme.accent + '" font-size="8.6" letter-spacing="1.4" font-family="Cinzel, serif" opacity="0.85">' + card.en.toUpperCase() + '</text>' +
      '</svg>'
    );
  };

  AT.renderCardBackSVG = function () {
    const uid = 'bk-' + (++svgUidCounter);
    return (
      '<svg class="tarot-svg" viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="bg-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#191b34"/>' +
      '<stop offset="50%" stop-color="#111326"/>' +
      '<stop offset="100%" stop-color="#0b0d1b"/>' +
      '</linearGradient>' +
      '<radialGradient id="glow-' + uid + '" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#d8b46c" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="#0b0d1b" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<rect x="2" y="2" width="196" height="316" rx="14" fill="url(#bg-' + uid + ')" stroke="#d8b46c" stroke-width="1.8"/>' +
      '<rect x="10" y="10" width="180" height="300" rx="9" fill="none" stroke="#d8b46c" stroke-width="0.9" opacity="0.7"/>' +
      '<rect x="17" y="17" width="166" height="286" rx="6" fill="url(#glow-' + uid + ')" stroke="#d8b46c" stroke-width="0.6" stroke-dasharray="3 3" opacity="0.6"/>' +
      // Diamond lattice
      '<polygon points="100,32 164,160 100,288 36,160" fill="none" stroke="#d8b46c" stroke-width="0.9" opacity="0.55"/>' +
      '<polygon points="100,56 148,160 100,264 52,160" fill="none" stroke="#f0d799" stroke-width="0.7" opacity="0.45"/>' +
      // Top & bottom crescents
      '<path d="M90 68 A14 14 0 1 0 110 68 A11 11 0 1 1 90 68 Z" fill="#f0d799" opacity="0.85"/>' +
      '<path d="M90 252 A14 14 0 1 1 110 252 A11 11 0 1 0 90 252 Z" fill="#f0d799" opacity="0.85"/>' +
      // Central astrolabe rose
      '<circle cx="100" cy="160" r="38" fill="none" stroke="#d8b46c" stroke-width="1.3"/>' +
      '<circle cx="100" cy="160" r="26" fill="none" stroke="#f0d799" stroke-width="0.8" stroke-dasharray="2 3"/>' +
      '<path d="M100 124 L106 154 L136 160 L106 166 L100 196 L94 166 L64 160 L94 154 Z" fill="#d8b46c" opacity="0.88"/>' +
      '<path d="M78 138 L97 157 L122 138 L103 160 L122 182 L100 163 L78 182 L97 160 Z" fill="#f6e0a4" opacity="0.48"/>' +
      '<circle cx="100" cy="160" r="5" fill="#111326" stroke="#f6e0a4" stroke-width="1.3"/>' +
      // Corner stars
      '<g fill="#f0d799" opacity="0.75">' +
      '<circle cx="30" cy="30" r="2"/><circle cx="170" cy="30" r="2"/>' +
      '<circle cx="30" cy="290" r="2"/><circle cx="170" cy="290" r="2"/>' +
      '</g>' +
      '</svg>'
    );
  };
})(window);
