(function (global) {
  'use strict';

  const AT = (global.AstralTarot = global.AstralTarot || {});

  let svgUidCounter = 0;

  // Painterly celestial palettes per suit (luminous jewel-tone & antique-gold harmony)
  const SUIT_PALETTES = {
    major: {
      frameBg1: '#231c3d',
      frameBg2: '#141028',
      skyTop: '#2b2052',
      skyMid: '#48326e',
      skyBot: '#8b5e83',
      horizon: '#d8a48f',
      accent: '#f5d996',
      glow: '#f6d692',
      foil1: '#fff1c4',
      foil2: '#d8b263',
      foil3: '#9a7330',
      tint: '#c9b4f2'
    },
    wands: {
      frameBg1: '#2e1b24',
      frameBg2: '#1a0f16',
      skyTop: '#3c1e30',
      skyMid: '#7c3a44',
      skyBot: '#cf7d5e',
      horizon: '#f0b880',
      accent: '#f7c888',
      glow: '#f09467',
      foil1: '#fff0c8',
      foil2: '#dfa95b',
      foil3: '#9b642c',
      tint: '#f3a782'
    },
    cups: {
      frameBg1: '#152538',
      frameBg2: '#0d1726',
      skyTop: '#162d49',
      skyMid: '#2a5678',
      skyBot: '#6aa4bd',
      horizon: '#b4d8e6',
      accent: '#a9e0f2',
      glow: '#7bc7de',
      foil1: '#f9efcf',
      foil2: '#d4b46e',
      foil3: '#8e7135',
      tint: '#9fd7ea'
    },
    swords: {
      frameBg1: '#1e213b',
      frameBg2: '#111326',
      skyTop: '#21264a',
      skyMid: '#454b7d',
      skyBot: '#8f8fc4',
      horizon: '#d6d2f0',
      accent: '#dfdcf9',
      glow: '#b9b4f0',
      foil1: '#fff4d4',
      foil2: '#d3b572',
      foil3: '#8f743c',
      tint: '#cec9f7'
    },
    pentacles: {
      frameBg1: '#162924',
      frameBg2: '#0d1916',
      skyTop: '#18362e',
      skyMid: '#2d5c4c',
      skyBot: '#6fa188',
      horizon: '#cfe2b8',
      accent: '#c2e8cf',
      glow: '#92cca9',
      foil1: '#fff2c9',
      foil2: '#dbb768',
      foil3: '#947330',
      tint: '#a7d9bc'
    }
  };

  function sparkle(x, y, r, color, opacity) {
    const o = opacity === undefined ? 0.9 : opacity;
    const c = color || '#fff4d2';
    return (
      '<path d="M' + x + ' ' + (y - r) +
      ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y +
      ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) +
      ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y +
      ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z" fill="' + c + '" opacity="' + o + '"/>'
    );
  }

  function filigreeCorners() {
    return (
      '<g stroke="url(#GOLD)" fill="none" stroke-width="1" opacity="0.82">' +
      // Top-left flourish
      '<path d="M16 32 C16 18 22 16 36 16 M18 24 C22 24 24 22 24 18"/>' +
      // Top-right flourish
      '<path d="M184 32 C184 18 178 16 164 16 M182 24 C178 24 176 22 176 18"/>' +
      // Bottom-left flourish
      '<path d="M16 288 C16 302 22 304 36 304 M18 296 C22 296 24 298 24 302"/>' +
      // Bottom-right flourish
      '<path d="M184 288 C184 302 178 304 164 304 M182 296 C178 296 176 298 176 302"/>' +
      '</g>' +
      '<g fill="url(#GOLD)" opacity="0.85">' +
      '<circle cx="20" cy="20" r="1.8"/><circle cx="180" cy="20" r="1.8"/>' +
      '<circle cx="20" cy="300" r="1.8"/><circle cx="180" cy="300" r="1.8"/>' +
      '</g>'
    );
  }

  function scenicBackdrop(suit) {
    if (suit === 'wands') {
      return (
        '<path d="M18 224 Q64 198 106 216 T182 208 L182 252 L18 252 Z" fill="#3a1925" opacity="0.62"/>' +
        '<path d="M18 236 Q78 214 134 228 T182 222 L182 252 L18 252 Z" fill="#230e17" opacity="0.82"/>'
      );
    }
    if (suit === 'cups') {
      return (
        '<path d="M18 214 Q58 206 100 214 T182 214 L182 252 L18 252 Z" fill="#173852" opacity="0.68"/>' +
        '<path d="M26 226 Q62 220 100 226 T174 226" fill="none" stroke="#c8effa" stroke-width="1" opacity="0.45"/>' +
        '<path d="M36 238 Q70 233 100 238 T164 238" fill="none" stroke="#c8effa" stroke-width="0.8" opacity="0.35"/>'
      );
    }
    if (suit === 'swords') {
      return (
        '<path d="M18 210 Q56 196 86 206 Q120 190 156 204 Q170 200 182 206 L182 252 L18 252 Z" fill="#292c54" opacity="0.62"/>' +
        '<path d="M28 112 Q52 100 76 112 Q94 106 110 114" fill="none" stroke="#ece9ff" stroke-width="1.1" opacity="0.28"/>' +
        '<path d="M116 96 Q142 86 168 98" fill="none" stroke="#ece9ff" stroke-width="1" opacity="0.24"/>'
      );
    }
    if (suit === 'pentacles') {
      return (
        '<path d="M18 218 Q68 196 118 214 T182 204 L182 252 L18 252 Z" fill="#1c3d32" opacity="0.68"/>' +
        '<path d="M18 232 Q74 218 130 232 T182 226 L182 252 L18 252 Z" fill="#11261f" opacity="0.85"/>'
      );
    }
    // major
    return (
      '<ellipse cx="100" cy="144" rx="68" ry="82" fill="url(#HALO)" opacity="0.72"/>' +
      '<path d="M18 228 Q62 206 100 220 T182 212 L182 252 L18 252 Z" fill="#18122d" opacity="0.65"/>'
    );
  }

  // ==================== Bespoke Art-Nouveau Major Arcana (0..XXI) ====================
  const MAJOR_ART = {
    0: // 愚者 The Fool: golden sunrise, misty peaks, blooming white rose & starlight leap
      '<circle cx="140" cy="92" r="24" fill="url(#HALO)" opacity="0.9"/>' +
      '<circle cx="140" cy="92" r="13" fill="url(#GOLD)"/>' +
      '<g stroke="#fff0c2" stroke-width="1.2" opacity="0.8">' +
      '<line x1="140" y1="70" x2="140" y2="62"/><line x1="158" y1="76" x2="164" y2="70"/>' +
      '<line x1="162" y1="92" x2="170" y2="92"/><line x1="122" y1="76" x2="116" y2="70"/>' +
      '<line x1="156" y1="108" x2="162" y2="114"/></g>' +
      '<path d="M22 246 L68 186 L98 202 L124 246 Z" fill="#2c224c" stroke="url(#GOLD)" stroke-width="1.2"/>' +
      '<path d="M68 186 L82 204 L60 214 Z" fill="#4f3e7a" opacity="0.7"/>' +
      '<path d="M58 190 Q100 104 148 156" fill="none" stroke="#fff0c4" stroke-width="1.5" stroke-dasharray="3 4" opacity="0.85"/>' +
      // Blooming Mystic White Rose
      '<g transform="translate(96,144)">' +
      '<circle cx="0" cy="0" r="28" fill="rgba(255,245,220,0.08)" stroke="url(#GOLD)" stroke-width="1.1"/>' +
      '<g fill="#fff8eb" stroke="#d8b263" stroke-width="0.9" opacity="0.95">' +
      '<circle cx="0" cy="-12" r="8"/><circle cx="11" cy="-4" r="8"/><circle cx="7" cy="10" r="8"/>' +
      '<circle cx="-7" cy="10" r="8"/><circle cx="-11" cy="-4" r="8"/>' +
      '</g>' +
      '<circle cx="0" cy="0" r="6" fill="url(#GOLD)"/>' +
      '</g>' +
      sparkle(56, 108, 6) + sparkle(144, 178, 5),

    1: // 魔術師 The Magician: gilded lemniscate, luminous scepter, four elemental jewels
      '<circle cx="100" cy="150" r="46" fill="rgba(246,214,146,0.08)" stroke="url(#GOLD)" stroke-width="1.1" stroke-dasharray="2 3"/>' +
      '<circle cx="100" cy="150" r="34" fill="none" stroke="url(#GOLD)" stroke-width="1.2" opacity="0.7"/>' +
      '<path d="M72 90 C72 76 92 76 100 90 C108 104 128 104 128 90 C128 76 108 76 100 90 C92 104 72 104 72 90 Z" fill="none" stroke="url(#GOLD)" stroke-width="2.6"/>' +
      '<line x1="100" y1="106" x2="100" y2="206" stroke="url(#GOLD)" stroke-width="3.6" stroke-linecap="round"/>' +
      '<polygon points="100,98 107,114 93,114" fill="#fff2c8"/>' +
      '<circle cx="100" cy="150" r="9" fill="#231c3d" stroke="url(#GOLD)" stroke-width="2"/>' +
      '<circle cx="100" cy="150" r="4" fill="#fff2c8"/>' +
      // Four Elemental Medallions
      '<g stroke-width="1.6">' +
      '<circle cx="56" cy="136" r="12" fill="rgba(240,148,103,0.18)" stroke="#f3a782"/>' +
      '<polygon points="56,129 62,141 50,141" fill="#f7c888"/>' +
      '<circle cx="144" cy="136" r="12" fill="rgba(123,199,222,0.18)" stroke="#9fd7ea"/>' +
      '<polygon points="138,131 150,131 144,143" fill="#a9e0f2"/>' +
      '<circle cx="56" cy="176" r="12" fill="rgba(185,180,240,0.18)" stroke="#cec9f7"/>' +
      '<polygon points="56,169 62,181 50,181" fill="none" stroke="#ece9ff"/><line x1="51" y1="175" x2="61" y2="175" stroke="#ece9ff" stroke-width="1.2"/>' +
      '<circle cx="144" cy="176" r="12" fill="rgba(146,204,169,0.18)" stroke="#a7d9bc"/>' +
      '<circle cx="144" cy="176" r="5" fill="none" stroke="#c2e8cf"/><circle cx="144" cy="176" r="1.8" fill="#c2e8cf"/>' +
      '</g>' +
      sparkle(100, 72, 5),

    2: // 女祭司 The High Priestess: sculpted twin pillars B & J, luminous triple moon, flowing veil
      '<path d="M62 110 Q100 132 138 110 L138 228 Q100 206 62 228 Z" fill="rgba(139,94,131,0.22)" stroke="url(#GOLD)" stroke-width="0.9" opacity="0.8"/>' +
      // Left Dark Pillar B
      '<rect x="36" y="96" width="24" height="128" rx="3" fill="#120e22" stroke="url(#GOLD)" stroke-width="1.5"/>' +
      '<rect x="32" y="90" width="32" height="8" rx="2" fill="url(#GOLD)"/>' +
      '<rect x="32" y="222" width="32" height="8" rx="2" fill="url(#GOLD)"/>' +
      '<text x="48" y="166" text-anchor="middle" fill="#f5d996" font-size="14" font-family="Cinzel,serif">B</text>' +
      // Right Pearl Pillar J
      '<rect x="140" y="96" width="24" height="128" rx="3" fill="#efe6d6" stroke="url(#GOLD)" stroke-width="1.5" opacity="0.92"/>' +
      '<rect x="136" y="90" width="32" height="8" rx="2" fill="url(#GOLD)"/>' +
      '<rect x="136" y="222" width="32" height="8" rx="2" fill="url(#GOLD)"/>' +
      '<text x="152" y="166" text-anchor="middle" fill="#231c3d" font-size="14" font-family="Cinzel,serif">J</text>' +
      // Triple Moon Crown
      '<circle cx="100" cy="126" r="18" fill="url(#GOLD)"/>' +
      '<circle cx="100" cy="126" r="14" fill="#fff7e2" opacity="0.65"/>' +
      '<path d="M72 112 A15 15 0 0 0 72 140 A11 11 0 0 1 72 112 Z" fill="#fff0c4"/>' +
      '<path d="M128 112 A15 15 0 0 1 128 140 A11 11 0 0 0 128 112 Z" fill="#fff0c4"/>' +
      // Lunar Crescent & Scroll Cross
      '<path d="M72 186 A28 28 0 0 0 128 186 A23 23 0 0 1 72 186 Z" fill="url(#GOLD)"/>' +
      '<line x1="100" y1="150" x2="100" y2="180" stroke="#fff0c4" stroke-width="1.8"/>' +
      '<line x1="87" y1="164" x2="113" y2="164" stroke="#fff0c4" stroke-width="1.8"/>' +
      sparkle(100, 92, 6),

    3: // 皇后 The Empress: crown of 12 stars, rose-gold Venus medallion, golden wheat & roses
      '<circle cx="100" cy="144" r="46" fill="rgba(245,217,150,0.12)"/>' +
      '<path d="M52 104 Q100 68 148 104" fill="none" stroke="url(#GOLD)" stroke-width="1.2" opacity="0.7"/>' +
      sparkle(60, 98, 4) + sparkle(76, 86, 4.5) + sparkle(100, 79, 6) + sparkle(124, 86, 4.5) + sparkle(140, 98, 4) +
      // Botanical wheat & leaves
      '<path d="M52 216 Q62 164 80 144 M148 216 Q138 164 120 144" fill="none" stroke="#92cca9" stroke-width="2" stroke-linecap="round"/>' +
      '<g fill="#f5d996" opacity="0.85">' +
      '<ellipse cx="60" cy="184" rx="4" ry="8" transform="rotate(-24 60 184)"/>' +
      '<ellipse cx="66" cy="166" rx="4" ry="8" transform="rotate(-18 66 166)"/>' +
      '<ellipse cx="140" cy="184" rx="4" ry="8" transform="rotate(24 140 184)"/>' +
      '<ellipse cx="134" cy="166" rx="4" ry="8" transform="rotate(18 134 166)"/>' +
      '</g>' +
      // Luminous Venus Crest
      '<circle cx="100" cy="136" r="25" fill="rgba(232,146,169,0.22)" stroke="url(#GOLD)" stroke-width="3.2"/>' +
      '<circle cx="100" cy="136" r="16" fill="none" stroke="#fff2c8" stroke-width="1" stroke-dasharray="2 3"/>' +
      '<line x1="100" y1="161" x2="100" y2="206" stroke="url(#GOLD)" stroke-width="3.4" stroke-linecap="round"/>' +
      '<line x1="80" y1="182" x2="120" y2="182" stroke="url(#GOLD)" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="100" cy="136" r="6" fill="#f4b6c2"/>',

    4: // 皇帝 The Emperor: regal ruby-gold crown, radiant Ankh scepter, architectural throne crest
      '<polygon points="100,72 148,144 100,216 52,144" fill="rgba(240,148,103,0.1)" stroke="url(#GOLD)" stroke-width="1.1"/>' +
      '<path d="M58 116 L70 84 L86 104 L100 76 L114 104 L130 84 L142 116 Z" fill="rgba(245,217,150,0.24)" stroke="url(#GOLD)" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<rect x="60" y="114" width="80" height="9" rx="2" fill="url(#GOLD)"/>' +
      '<circle cx="100" cy="96" r="4" fill="#f0836c"/>' +
      '<circle cx="78" cy="105" r="2.6" fill="#fff2c8"/><circle cx="122" cy="105" r="2.6" fill="#fff2c8"/>' +
      // Royal Ankh
      '<ellipse cx="100" cy="148" rx="13" ry="17" fill="none" stroke="#fff2c8" stroke-width="3"/>' +
      '<line x1="100" y1="165" x2="100" y2="212" stroke="url(#GOLD)" stroke-width="3.4" stroke-linecap="round"/>' +
      '<line x1="80" y1="178" x2="120" y2="178" stroke="url(#GOLD)" stroke-width="3.4" stroke-linecap="round"/>' +
      // Twin Ram Horn Scrolls
      '<path d="M44 166 C36 144 58 134 66 150 C70 158 60 164 56 158" fill="none" stroke="#f09467" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M156 166 C164 144 142 134 134 150 C130 158 140 164 144 158" fill="none" stroke="#f09467" stroke-width="2.2" stroke-linecap="round"/>',

    5: // 教皇 The Hierophant: illuminated triple cross, ornate crossed golden keys, laurel halo
      '<circle cx="100" cy="144" r="48" fill="rgba(245,217,150,0.08)" stroke="url(#GOLD)" stroke-width="1"/>' +
      '<line x1="100" y1="80" x2="100" y2="174" stroke="url(#GOLD)" stroke-width="3.4" stroke-linecap="round"/>' +
      '<line x1="82" y1="98" x2="118" y2="98" stroke="url(#GOLD)" stroke-width="2.8" stroke-linecap="round"/>' +
      '<line x1="74" y1="116" x2="126" y2="116" stroke="url(#GOLD)" stroke-width="2.8" stroke-linecap="round"/>' +
      '<line x1="66" y1="134" x2="134" y2="134" stroke="url(#GOLD)" stroke-width="2.8" stroke-linecap="round"/>' +
      '<g stroke="#fff2d2" stroke-width="2.4" fill="none" stroke-linecap="round">' +
      '<line x1="68" y1="204" x2="132" y2="158"/><circle cx="64" cy="208" r="9" fill="rgba(245,217,150,0.16)"/>' +
      '<line x1="132" y1="204" x2="68" y2="158"/><circle cx="136" cy="208" r="9" fill="rgba(245,217,150,0.16)"/>' +
      '</g>' +
      sparkle(100, 74, 5) + sparkle(64, 152, 4) + sparkle(136, 152, 4),

    6: // 戀人 The Lovers: radiant seraphim sun, twin rose-gold & champagne rings, heart jewel
      '<circle cx="100" cy="96" r="22" fill="url(#HALO)"/>' +
      '<circle cx="100" cy="96" r="12" fill="url(#GOLD)"/>' +
      '<path d="M44 114 Q74 82 100 108 Q126 82 156 114 Q126 112 100 124 Q74 112 44 114 Z" fill="rgba(245,217,150,0.22)" stroke="url(#GOLD)" stroke-width="1.4"/>' +
      '<circle cx="82" cy="160" r="27" fill="rgba(232,146,169,0.16)" stroke="#f2a6bc" stroke-width="2.4"/>' +
      '<circle cx="118" cy="160" r="27" fill="rgba(245,217,150,0.16)" stroke="url(#GOLD)" stroke-width="2.4"/>' +
      '<path d="M100 144 C100 144 109 152 100 168 C91 152 100 144 100 144 Z" fill="#fff4d6"/>' +
      '<path d="M62 206 Q100 188 138 206" fill="none" stroke="url(#GOLD)" stroke-width="1.4"/>' +
      sparkle(56, 134, 4.5) + sparkle(144, 134, 4.5) + sparkle(100, 204, 5),

    7: // 戰車 The Chariot: celestial starry canopy, winged sun emblem, twin contrasting moons
      '<path d="M42 104 Q100 68 158 104" fill="none" stroke="url(#GOLD)" stroke-width="2"/>' +
      sparkle(68, 88, 3.5) + sparkle(100, 78, 5) + sparkle(132, 88, 3.5) +
      '<polygon points="100,98 138,130 100,162 62,130" fill="rgba(245,217,150,0.12)" stroke="url(#GOLD)" stroke-width="2"/>' +
      '<path d="M38 130 Q62 114 82 130 Q62 142 38 130 Z" fill="rgba(206,201,247,0.34)" stroke="#dfdcf9" stroke-width="1.2"/>' +
      '<path d="M162 130 Q138 114 118 130 Q138 142 162 130 Z" fill="rgba(206,201,247,0.34)" stroke="#dfdcf9" stroke-width="1.2"/>' +
      '<circle cx="100" cy="130" r="12" fill="url(#GOLD)"/>' +
      '<circle cx="70" cy="188" r="17" fill="#fff2d2" stroke="url(#GOLD)" stroke-width="2" opacity="0.9"/>' +
      '<circle cx="130" cy="188" r="17" fill="#1b2342" stroke="#9fd7ea" stroke-width="2"/>' +
      '<circle cx="70" cy="188" r="5" fill="#231c3d"/><circle cx="130" cy="188" r="5" fill="#9fd7ea"/>',

    8: // 力量 Strength: gilded infinity halo, blooming golden lion solar mandala
      '<path d="M72 90 C72 76 92 76 100 90 C108 104 128 104 128 90 C128 76 108 76 100 90 C92 104 72 104 72 90 Z" fill="none" stroke="url(#GOLD)" stroke-width="2.5"/>' +
      '<circle cx="100" cy="158" r="42" fill="rgba(240,148,103,0.14)" stroke="#f3a782" stroke-width="1.4" stroke-dasharray="5 3"/>' +
      '<circle cx="100" cy="158" r="31" fill="rgba(245,217,150,0.16)" stroke="url(#GOLD)" stroke-width="2.4"/>' +
      '<path d="M80 148 Q100 128 120 148 Q122 174 100 184 Q78 174 80 148 Z" fill="rgba(255,240,196,0.22)" stroke="#fff0c4" stroke-width="1.8"/>' +
      '<circle cx="91" cy="154" r="2.4" fill="#fff4d2"/><circle cx="109" cy="154" r="2.4" fill="#fff4d2"/>' +
      '<path d="M94 167 Q100 172 106 167" fill="none" stroke="#fff4d2" stroke-width="1.8" stroke-linecap="round"/>' +
      sparkle(56, 114, 4.5) + sparkle(144, 114, 4.5),

    9: // 隱者 The Hermit: glowing hexagonal lantern with 6-pointed star above snow-dusted peaks
      '<polygon points="30,224 100,148 170,224" fill="#231e40" stroke="url(#GOLD)" stroke-width="1.5"/>' +
      '<polygon points="74,176 100,148 126,176 111,170 100,178 89,170" fill="#e9e2f8" opacity="0.55"/>' +
      '<circle cx="100" cy="112" r="34" fill="url(#HALO)" opacity="0.85"/>' +
      '<polygon points="100,76 124,98 118,136 82,136 76,98" fill="rgba(255,242,200,0.18)" stroke="url(#GOLD)" stroke-width="2.2"/>' +
      '<polygon points="100,92 114,116 86,116" fill="none" stroke="#fff5d6" stroke-width="1.5"/>' +
      '<polygon points="100,124 114,100 86,100" fill="none" stroke="#fff5d6" stroke-width="1.5"/>' +
      '<circle cx="100" cy="108" r="4" fill="#ffffff"/>' +
      sparkle(54, 96, 4) + sparkle(146, 96, 4),

    10: // 命運之輪 Wheel of Fortune: celestial 8-spoked astrolabe wheel with clouds & four stars
      '<circle cx="100" cy="148" r="50" fill="rgba(245,217,150,0.08)" stroke="url(#GOLD)" stroke-width="2.8"/>' +
      '<circle cx="100" cy="148" r="36" fill="none" stroke="#fff0c4" stroke-width="1.2" stroke-dasharray="3 3"/>' +
      '<circle cx="100" cy="148" r="22" fill="rgba(245,217,150,0.16)" stroke="url(#GOLD)" stroke-width="1.6"/>' +
      '<g stroke="url(#GOLD)" stroke-width="1.8">' +
      '<line x1="100" y1="98" x2="100" y2="198"/><line x1="50" y1="148" x2="150" y2="148"/>' +
      '<line x1="65" y1="113" x2="135" y2="183"/><line x1="135" y1="113" x2="65" y2="183"/>' +
      '</g>' +
      '<circle cx="100" cy="148" r="9" fill="url(#GOLD)"/>' +
      '<circle cx="100" cy="148" r="3.5" fill="#1e1735"/>' +
      sparkle(48, 94, 5.5, '#f3a782') + sparkle(152, 94, 5.5, '#9fd7ea') +
      sparkle(48, 202, 5.5, '#a7d9bc') + sparkle(152, 202, 5.5, '#dfdcf9'),

    11: // 正義 Justice: gleaming upright sword, radiant golden scales & laurel crown
      '<circle cx="100" cy="134" r="44" fill="rgba(223,220,249,0.08)" stroke="url(#GOLD)" stroke-width="0.9"/>' +
      '<line x1="100" y1="80" x2="100" y2="212" stroke="#fff8ee" stroke-width="3.2"/>' +
      '<polygon points="100,72 106,88 94,88" fill="#fff8ee"/>' +
      '<line x1="80" y1="188" x2="120" y2="188" stroke="url(#GOLD)" stroke-width="3.6" stroke-linecap="round"/>' +
      '<circle cx="100" cy="214" r="4.5" fill="url(#GOLD)"/>' +
      '<line x1="50" y1="122" x2="150" y2="122" stroke="url(#GOLD)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M52 122 L40 156 L64 156 Z" fill="none" stroke="#fff0c4" stroke-width="1.3"/>' +
      '<path d="M38 156 Q52 172 66 156 Z" fill="url(#GOLD)"/>' +
      '<path d="M148 122 L136 156 L160 156 Z" fill="none" stroke="#fff0c4" stroke-width="1.3"/>' +
      '<path d="M134 156 Q148 172 162 156 Z" fill="url(#GOLD)"/>' +
      sparkle(100, 122, 5),

    12: // 倒吊人 The Hanged Man: living emerald bough, suspended golden triangle & luminous halo
      '<line x1="44" y1="94" x2="156" y2="94" stroke="#8ec4a2" stroke-width="5" stroke-linecap="round"/>' +
      '<g fill="#a7d9bc"><ellipse cx="56" cy="86" rx="4" ry="8" transform="rotate(-30 56 86)"/>' +
      '<ellipse cx="144" cy="86" rx="4" ry="8" transform="rotate(30 144 86)"/></g>' +
      '<line x1="100" y1="94" x2="100" y2="146" stroke="url(#GOLD)" stroke-width="2.2"/>' +
      '<polygon points="74,128 126,128 100,178" fill="rgba(169,224,242,0.14)" stroke="url(#GOLD)" stroke-width="2.2"/>' +
      '<circle cx="100" cy="190" r="24" fill="url(#HALO)"/>' +
      '<circle cx="100" cy="190" r="13" fill="rgba(255,244,210,0.28)" stroke="#fff2c8" stroke-width="2"/>' +
      '<circle cx="100" cy="190" r="5" fill="#ffffff"/>' +
      sparkle(100, 214, 4.5) + sparkle(74, 198, 4) + sparkle(126, 198, 4),

    13: // 死神 Death: luminous mystic white Tudor rose, eclipse arc & golden dawn over twin towers
      '<circle cx="100" cy="124" r="34" fill="rgba(255,248,235,0.08)" stroke="url(#GOLD)" stroke-width="1.5"/>' +
      '<g stroke="#fff8eb" stroke-width="1.4" fill="rgba(255,248,235,0.2)">' +
      '<circle cx="100" cy="106" r="11"/><circle cx="117" cy="118" r="11"/><circle cx="111" cy="138" r="11"/>' +
      '<circle cx="89" cy="138" r="11"/><circle cx="83" cy="118" r="11"/>' +
      '</g>' +
      '<circle cx="100" cy="124" r="7" fill="url(#GOLD)"/>' +
      '<line x1="34" y1="196" x2="166" y2="196" stroke="url(#GOLD)" stroke-width="1.8"/>' +
      '<path d="M68 196 A32 32 0 0 1 132 196 Z" fill="url(#GOLD)" opacity="0.9"/>' +
      '<path d="M78 196 A22 22 0 0 1 122 196 Z" fill="#fff5d6" opacity="0.65"/>' +
      sparkle(56, 94, 4) + sparkle(144, 94, 4),

    14: // 節制 Temperance: winged solar triangle, twin gilded chalices & glowing aqua-gold stream
      '<path d="M46 106 Q74 82 100 100 Q126 82 154 106 Q126 112 100 116 Q74 112 46 106 Z" fill="rgba(255,242,200,0.18)" stroke="url(#GOLD)" stroke-width="1.4"/>' +
      '<polygon points="100,82 116,108 84,108" fill="rgba(245,217,150,0.22)" stroke="#fff2c8" stroke-width="1.8"/>' +
      '<path d="M52 126 L78 126 L71 152 L59 152 Z" fill="url(#GOLD)"/>' +
      '<path d="M122 172 L148 172 L141 198 L129 198 Z" fill="url(#GOLD)"/>' +
      '<path d="M72 138 C104 128 96 178 128 178" fill="none" stroke="#9fe2f7" stroke-width="4.2" stroke-linecap="round"/>' +
      '<path d="M72 144 C100 136 100 184 128 184" fill="none" stroke="#fff0c4" stroke-width="1.8" stroke-dasharray="3 3"/>' +
      sparkle(100, 158, 6) + sparkle(64, 184, 4) + sparkle(136, 134, 4),

    15: // 惡魔 The Devil: gilded inverted pentagram, torch ember & openable golden chain links
      '<circle cx="100" cy="134" r="40" fill="rgba(240,148,103,0.1)" stroke="#f09467" stroke-width="1.8"/>' +
      '<polygon points="100,172 75,102 135,146 65,146 125,102" fill="rgba(245,217,150,0.1)" stroke="url(#GOLD)" stroke-width="2.1" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="136" r="5" fill="#f09467"/>' +
      '<g fill="none" stroke-width="2.4">' +
      '<ellipse cx="68" cy="196" rx="16" ry="9" stroke="url(#GOLD)"/>' +
      '<ellipse cx="100" cy="196" rx="16" ry="9" stroke="#f09467"/>' +
      '<ellipse cx="132" cy="196" rx="16" ry="9" stroke="url(#GOLD)"/>' +
      '</g>',

    16: // 高塔 The Tower: gothic stone spire, dramatic golden lightning & flying crown
      '<rect x="74" y="122" width="52" height="92" rx="2" fill="#261f42" stroke="url(#GOLD)" stroke-width="1.8"/>' +
      '<line x1="74" y1="150" x2="126" y2="150" stroke="url(#GOLD)" stroke-width="0.9" opacity="0.5"/>' +
      '<line x1="74" y1="180" x2="126" y2="180" stroke="url(#GOLD)" stroke-width="0.9" opacity="0.5"/>' +
      '<path d="M91 174 L91 154 A9 9 0 0 1 109 154 L109 174 Z" fill="#110d20" stroke="#f09467" stroke-width="1.5"/>' +
      '<path d="M72 114 L82 98 L100 109 L118 98 L128 114 Z" fill="rgba(245,217,150,0.25)" stroke="url(#GOLD)" stroke-width="2" transform="rotate(16 100 108)"/>' +
      '<polyline points="154,74 114,114 130,118 86,158" fill="none" stroke="#fff3be" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"/>' +
      sparkle(56, 134, 5, '#f09467') + sparkle(148, 166, 4.5, '#fff0c4'),

    17: // 星星 The Star: radiant jewel 8-pointed star, 7 orbiting pearls & shimmering water ripples
      '<circle cx="100" cy="124" r="46" fill="url(#HALO)" opacity="0.9"/>' +
      '<path d="M100 76 L108 116 L148 124 L108 132 L100 172 L92 132 L52 124 L92 116 Z" fill="url(#GOLD)"/>' +
      '<path d="M74 98 L96 120 L100 124 L104 120 L126 98 L104 124 L126 150 L100 128 L74 150 L96 124 Z" fill="#ffffff" opacity="0.82"/>' +
      sparkle(52, 92, 5) + sparkle(148, 92, 5) + sparkle(44, 134, 4.5) + sparkle(156, 134, 4.5) +
      sparkle(64, 164, 4.5) + sparkle(136, 164, 4.5) + sparkle(100, 178, 4) +
      '<path d="M36 196 Q68 186 100 196 T164 196" fill="none" stroke="#a9e0f2" stroke-width="2.2"/>' +
      '<path d="M48 209 Q74 201 100 209 T152 209" fill="none" stroke="#a9e0f2" stroke-width="1.5" opacity="0.72"/>',

    18: // 月亮 The Moon: glowing pearl-gold crescent moon, twin misty gothic towers & winding river
      '<circle cx="100" cy="108" r="34" fill="url(#HALO)" opacity="0.88"/>' +
      '<circle cx="100" cy="108" r="24" fill="url(#GOLD)"/>' +
      '<circle cx="111" cy="103" r="20" fill="#2e2250"/>' +
      '<rect x="42" y="144" width="22" height="66" rx="2" fill="#211c3d" stroke="url(#GOLD)" stroke-width="1.5"/>' +
      '<rect x="136" y="144" width="22" height="66" rx="2" fill="#211c3d" stroke="url(#GOLD)" stroke-width="1.5"/>' +
      '<polygon points="40,144 53,130 66,144" fill="url(#GOLD)" opacity="0.85"/>' +
      '<polygon points="134,144 147,130 160,144" fill="url(#GOLD)" opacity="0.85"/>' +
      '<path d="M98 214 Q84 186 100 166 Q116 148 100 138" fill="none" stroke="#fff2c8" stroke-width="2.2" stroke-dasharray="3 3"/>' +
      '<path d="M34 206 Q100 194 166 206" fill="none" stroke="#9fd7ea" stroke-width="2.2"/>' +
      sparkle(56, 90, 4) + sparkle(144, 90, 4),

    19: // 太陽 The Sun: grand 16-ray Baroque sun medallion with glowing pearl-gold core
      '<circle cx="100" cy="144" r="54" fill="url(#HALO)" opacity="0.95"/>' +
      (function () {
        let rays = '';
        for (let i = 0; i < 16; i++) {
          const deg = i * 22.5;
          const isLong = i % 2 === 0;
          rays += '<polygon points="100,' + (isLong ? 82 : 94) + ' 104,116 96,116" fill="' + (isLong ? '#fff0ba' : '#f09467') + '" opacity="' + (isLong ? '0.92' : '0.78') + '" transform="rotate(' + deg + ' 100 144)"/>';
        }
        return rays;
      })() +
      '<circle cx="100" cy="144" r="28" fill="url(#GOLD)" stroke="#fff7dc" stroke-width="1.6"/>' +
      '<circle cx="100" cy="144" r="20" fill="#fff3c6" opacity="0.55"/>' +
      '<circle cx="100" cy="144" r="9" fill="url(#GOLD)"/>',

    20: // 審判 Judgement: soaring gilded wings, radiant awakening horn & rising sound waves
      '<path d="M40 124 Q70 82 100 116 Q130 82 160 124 Q130 132 100 150 Q70 132 40 124 Z" fill="rgba(255,242,200,0.2)" stroke="url(#GOLD)" stroke-width="1.9"/>' +
      '<polygon points="100,78 108,142 92,142" fill="url(#GOLD)"/>' +
      '<ellipse cx="100" cy="144" rx="16" ry="5" fill="#fff2c8"/>' +
      '<path d="M72 166 Q100 182 128 166" fill="none" stroke="#fff2c8" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M58 184 Q100 206 142 184" fill="none" stroke="url(#GOLD)" stroke-width="1.6" opacity="0.82" stroke-linecap="round"/>' +
      '<path d="M46 202 Q100 226 154 202" fill="none" stroke="url(#GOLD)" stroke-width="1.3" opacity="0.55" stroke-linecap="round"/>' +
      sparkle(100, 174, 5.5),

    21: // 世界 The World: lush emerald & gold laurel oval mandala with cosmic stardust & 4 elemental jewels
      '<ellipse cx="100" cy="146" rx="40" ry="58" fill="rgba(146,204,169,0.12)" stroke="#92cca9" stroke-width="4.2"/>' +
      '<ellipse cx="100" cy="146" rx="33" ry="51" fill="none" stroke="url(#GOLD)" stroke-width="1.6" stroke-dasharray="4 3"/>' +
      '<circle cx="100" cy="146" r="24" fill="url(#HALO)"/>' +
      '<circle cx="100" cy="146" r="14" fill="url(#GOLD)" stroke="#fff7df" stroke-width="1.5"/>' +
      sparkle(100, 146, 8, '#ffffff', 0.9) +
      sparkle(46, 94, 6, '#f3a782') + sparkle(154, 94, 6, '#9fd7ea') +
      sparkle(46, 198, 6, '#a7d9bc') + sparkle(154, 198, 6, '#dfdcf9')
  };

  // ==================== Exquisite Multi-Tone Suit Emblems ====================
  function suitIcon(suit, x, y, scale) {
    const s = scale || 1;
    if (suit === 'wands') {
      return (
        '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
        '<line x1="0" y1="-16" x2="0" y2="16" stroke="url(#GOLD)" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M0 -8 C9 -14 12 -6 2 -2" fill="#92cca9" stroke="#e4f5ea" stroke-width="0.6"/>' +
        '<path d="M0 4 C-9 -2 -12 6 -2 10" fill="#92cca9" stroke="#e4f5ea" stroke-width="0.6"/>' +
        '<circle cx="0" cy="-17" r="3.8" fill="#fff2c8"/>' +
        '</g>'
      );
    }
    if (suit === 'cups') {
      return (
        '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
        '<path d="M-12 -12 L12 -12 C11 1 7 6 0 7 C-7 6 -11 1 -12 -12 Z" fill="url(#GOLD)" stroke="#fff4d2" stroke-width="0.8"/>' +
        '<ellipse cx="0" cy="-12" rx="11.5" ry="2.6" fill="#a9e0f2" opacity="0.85"/>' +
        '<line x1="0" y1="6" x2="0" y2="14" stroke="url(#GOLD)" stroke-width="2.8"/>' +
        '<ellipse cx="0" cy="15" rx="8.5" ry="2.2" fill="url(#GOLD)"/>' +
        '</g>'
      );
    }
    if (suit === 'swords') {
      return (
        '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
        '<polygon points="0,-19 3.6,-10 2.4,8 -2.4,8 -3.6,-10" fill="#f3f1ff" stroke="#b9b4f0" stroke-width="0.6"/>' +
        '<line x1="0" y1="-16" x2="0" y2="7" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>' +
        '<path d="M-11 8 Q0 11 11 8" fill="none" stroke="url(#GOLD)" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="0" y1="8" x2="0" y2="15" stroke="url(#GOLD)" stroke-width="2.6"/>' +
        '<circle cx="0" cy="17" r="2.8" fill="url(#GOLD)"/>' +
        '</g>'
      );
    }
    // pentacles
    return (
      '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<circle cx="0" cy="0" r="14" fill="rgba(219,183,104,0.22)" stroke="url(#GOLD)" stroke-width="2.2"/>' +
      '<circle cx="0" cy="0" r="10.8" fill="none" stroke="#fff3cf" stroke-width="0.7" opacity="0.7"/>' +
      '<polygon points="0,-10.2 3,-3.2 10,-3.2 4.6,1.4 6.6,8.6 0,4.4 -6.6,8.6 -4.6,1.4 -10,-3.2 -3,-3.2" fill="none" stroke="#fff3cf" stroke-width="1.35" stroke-linejoin="round"/>' +
      '</g>'
    );
  }

  const PIP_COORDS = {
    1: [[100, 146, 2.25]],
    2: [[100, 114, 1.25], [100, 178, 1.25]],
    3: [[100, 108, 1.12], [70, 176, 1.12], [130, 176, 1.12]],
    4: [[70, 114, 1.05], [130, 114, 1.05], [70, 178, 1.05], [130, 178, 1.05]],
    5: [[68, 108, 0.96], [132, 108, 0.96], [100, 146, 1.08], [68, 184, 0.96], [132, 184, 0.96]],
    6: [[70, 104, 0.9], [130, 104, 0.9], [70, 146, 0.9], [130, 146, 0.9], [70, 188, 0.9], [130, 188, 0.9]],
    7: [[100, 100, 0.84], [66, 128, 0.84], [134, 128, 0.84], [100, 152, 0.84], [66, 182, 0.84], [134, 182, 0.84], [100, 198, 0.84]],
    8: [[68, 98, 0.82], [132, 98, 0.82], [68, 130, 0.82], [132, 130, 0.82], [68, 162, 0.82], [132, 162, 0.82], [68, 194, 0.82], [132, 194, 0.82]],
    9: [[64, 102, 0.78], [100, 102, 0.78], [136, 102, 0.78], [64, 146, 0.78], [100, 146, 0.84], [136, 146, 0.78], [64, 190, 0.78], [100, 190, 0.78], [136, 190, 0.78]],
    10: [[64, 96, 0.73], [136, 96, 0.73], [100, 118, 0.73], [64, 138, 0.73], [136, 138, 0.73], [64, 168, 0.73], [136, 168, 0.73], [100, 186, 0.73], [64, 202, 0.73], [136, 202, 0.73]]
  };

  function renderCourtArt(card, palette) {
    let crest = '';
    if (card.rank === 'page') {
      crest =
        '<path d="M68 106 Q100 84 132 106" fill="none" stroke="url(#GOLD)" stroke-width="1.8"/>' +
        sparkle(100, 92, 12, '#fff0c4', 0.95);
    } else if (card.rank === 'knight') {
      crest =
        '<path d="M52 108 Q76 86 100 100 Q124 86 148 108" fill="none" stroke="url(#GOLD)" stroke-width="2.4"/>' +
        '<polyline points="78,112 100,88 122,112" fill="none" stroke="#fff4d4" stroke-width="2.2" stroke-linejoin="round"/>';
    } else if (card.rank === 'queen') {
      crest =
        '<path d="M62 114 Q82 86 100 102 Q118 86 138 114 Z" fill="rgba(255,242,200,0.2)" stroke="url(#GOLD)" stroke-width="2"/>' +
        '<circle cx="100" cy="88" r="6" fill="url(#GOLD)"/>' +
        '<circle cx="76" cy="96" r="3.4" fill="#fff2c8"/><circle cx="124" cy="96" r="3.4" fill="#fff2c8"/>';
    } else {
      crest =
        '<path d="M58 114 L68 84 L85 102 L100 78 L115 102 L132 84 L142 114 Z" fill="rgba(255,242,200,0.22)" stroke="url(#GOLD)" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<rect x="60" y="112" width="80" height="7" rx="2" fill="url(#GOLD)"/>';
    }

    return (
      crest +
      '<circle cx="100" cy="160" r="42" fill="url(#HALO)" opacity="0.72"/>' +
      '<circle cx="100" cy="160" r="36" fill="rgba(255,255,255,0.04)" stroke="url(#GOLD)" stroke-width="1.5"/>' +
      '<circle cx="100" cy="160" r="29" fill="none" stroke="' + palette.accent + '" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.8"/>' +
      suitIcon(card.suit, 100, 160, 1.65) +
      '<text x="100" y="216" text-anchor="middle" fill="#fff0c4" font-size="9.5" letter-spacing="2.8" font-family="Cinzel,serif">' +
      card.en.split(' ')[0].toUpperCase() +
      '</text>'
    );
  }

  function renderMinorArt(card, palette) {
    if (card.isCourt) {
      return renderCourtArt(card, palette);
    }
    const coords = PIP_COORDS[card.number] || PIP_COORDS[1];
    let out = '';
    if (card.number === 1) {
      out +=
        '<circle cx="100" cy="146" r="52" fill="url(#HALO)" opacity="0.9"/>' +
        '<circle cx="100" cy="146" r="44" fill="none" stroke="url(#GOLD)" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.85"/>' +
        '<circle cx="100" cy="146" r="34" fill="rgba(255,244,214,0.08)" stroke="' + palette.accent + '" stroke-width="1"/>' +
        sparkle(56, 102, 5) + sparkle(144, 102, 5) + sparkle(56, 190, 4.5) + sparkle(144, 190, 4.5);
    } else {
      out += '<ellipse cx="100" cy="146" rx="56" ry="68" fill="url(#HALO)" opacity="0.38"/>';
    }
    coords.forEach(function (pt) {
      out += suitIcon(card.suit, pt[0], pt[1], pt[2]);
    });
    return out;
  }

  AT.renderCardFrontSVG = function (card) {
    const palette = SUIT_PALETTES[card.suit] || SUIT_PALETTES.major;
    const uid = card.id.replace(/[^a-z0-9]/gi, '') + '-' + (++svgUidCounter);
    const goldId = 'g-' + uid;
    const haloId = 'h-' + uid;
    const skyId = 's-' + uid;
    const clipId = 'c-' + uid;

    const rawCenter = card.arcana === 'major'
      ? (MAJOR_ART[card.number] || MAJOR_ART[0])
      : renderMinorArt(card, palette);

    const innerArt = (scenicBackdrop(card.suit) + rawCenter)
      .replace(/url\(#GOLD\)/g, 'url(#' + goldId + ')')
      .replace(/url\(#HALO\)/g, 'url(#' + haloId + ')');

    const corners = filigreeCorners().replace(/url\(#GOLD\)/g, 'url(#' + goldId + ')');

    return (
      '<svg class="tarot-svg" viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + card.name + '">' +
      '<defs>' +
      '<linearGradient id="bg-' + uid + '" x1="0" y1="0" x2="0.8" y2="1">' +
      '<stop offset="0%" stop-color="' + palette.frameBg1 + '"/>' +
      '<stop offset="100%" stop-color="' + palette.frameBg2 + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + palette.skyTop + '"/>' +
      '<stop offset="56%" stop-color="' + palette.skyMid + '"/>' +
      '<stop offset="88%" stop-color="' + palette.skyBot + '"/>' +
      '<stop offset="100%" stop-color="' + palette.horizon + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + goldId + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="320">' +
      '<stop offset="0%" stop-color="' + palette.foil1 + '"/>' +
      '<stop offset="48%" stop-color="' + palette.foil2 + '"/>' +
      '<stop offset="100%" stop-color="' + palette.foil3 + '"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + haloId + '" cx="50%" cy="46%" r="50%">' +
      '<stop offset="0%" stop-color="' + palette.glow + '" stop-opacity="0.48"/>' +
      '<stop offset="60%" stop-color="' + palette.glow + '" stop-opacity="0.14"/>' +
      '<stop offset="100%" stop-color="' + palette.frameBg2 + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<clipPath id="' + clipId + '">' +
      '<path d="M22 250 L22 80 Q100 32 178 80 L178 250 Z"/>' +
      '</clipPath>' +
      '</defs>' +

      // Outer gilded card body
      '<rect x="2" y="2" width="196" height="316" rx="15" fill="url(#bg-' + uid + ')" stroke="url(#' + goldId + ')" stroke-width="2.2"/>' +
      '<rect x="9" y="9" width="182" height="302" rx="10" fill="none" stroke="url(#' + goldId + ')" stroke-width="0.9" opacity="0.72"/>' +
      corners +

      // Illuminated Art-Nouveau Arch Window
      '<path d="M22 250 L22 80 Q100 32 178 80 L178 250 Z" fill="url(#' + skyId + ')"/>' +
      '<g clip-path="url(#' + clipId + ')">' +
      '<g fill="#fff6da" opacity="0.62">' +
      '<circle cx="42" cy="76" r="1.2"/><circle cx="158" cy="76" r="1.2"/>' +
      '<circle cx="34" cy="118" r="1"/><circle cx="166" cy="118" r="1"/>' +
      '<circle cx="46" cy="168" r="1.1"/><circle cx="154" cy="168" r="1.1"/>' +
      '</g>' +
      innerArt +
      '</g>' +
      // Crisp arch gilded rim
      '<path d="M22 250 L22 80 Q100 32 178 80 L178 250 Z" fill="none" stroke="url(#' + goldId + ')" stroke-width="1.35"/>' +
      '<path d="M26 246 L26 83 Q100 38 174 83 L174 246 Z" fill="none" stroke="#fff3ce" stroke-width="0.55" opacity="0.45"/>' +

      // Top Scalloped Numeral Medallion
      '<rect x="74" y="16" width="52" height="24" rx="12" fill="' + palette.frameBg2 + '" stroke="url(#' + goldId + ')" stroke-width="1.3"/>' +
      '<text x="100" y="32" text-anchor="middle" fill="#fff2c8" font-size="11.5" font-weight="600" letter-spacing="1.4" font-family="Cinzel, \'Noto Serif TC\', serif">' + card.roman + '</text>' +

      // Bottom Carved Cartouche Nameplate
      '<rect x="22" y="256" width="156" height="48" rx="8" fill="rgba(12,10,24,0.52)" stroke="url(#' + goldId + ')" stroke-width="0.9"/>' +
      '<text x="100" y="279" text-anchor="middle" fill="#fff8eb" font-size="16" font-weight="600" letter-spacing="2.2" font-family="\'Noto Serif TC\', serif">' + card.name + '</text>' +
      '<text x="100" y="295" text-anchor="middle" fill="' + palette.accent + '" font-size="8.2" letter-spacing="1.5" font-family="Cinzel, serif" opacity="0.92">' + card.en.toUpperCase() + '</text>' +
      '</svg>'
    );
  };

  AT.renderCardBackSVG = function () {
    const uid = 'bk-' + (++svgUidCounter);
    const goldId = 'bgold-' + uid;
    const corners = filigreeCorners().replace(/url\(#GOLD\)/g, 'url(#' + goldId + ')');
    return (
      '<svg class="tarot-svg" viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="bg-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#292146"/>' +
      '<stop offset="50%" stop-color="#1a1634"/>' +
      '<stop offset="100%" stop-color="#110e24"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + goldId + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="320">' +
      '<stop offset="0%" stop-color="#fff2c8"/>' +
      '<stop offset="50%" stop-color="#dbb768"/>' +
      '<stop offset="100%" stop-color="#9e7835"/>' +
      '</linearGradient>' +
      '<radialGradient id="glow-' + uid + '" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#f5d996" stop-opacity="0.34"/>' +
      '<stop offset="65%" stop-color="#9f8ad4" stop-opacity="0.1"/>' +
      '<stop offset="100%" stop-color="#110e24" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<rect x="2" y="2" width="196" height="316" rx="15" fill="url(#bg-' + uid + ')" stroke="url(#' + goldId + ')" stroke-width="2.2"/>' +
      '<rect x="9" y="9" width="182" height="302" rx="10" fill="none" stroke="url(#' + goldId + ')" stroke-width="0.9" opacity="0.78"/>' +
      '<rect x="17" y="17" width="166" height="286" rx="7" fill="url(#glow-' + uid + ')" stroke="url(#' + goldId + ')" stroke-width="0.7" stroke-dasharray="3 3" opacity="0.65"/>' +
      corners +
      // Art-Nouveau Mirrored Arches
      '<path d="M34 160 Q100 34 166 160 Q100 286 34 160 Z" fill="none" stroke="url(#' + goldId + ')" stroke-width="1.2" opacity="0.72"/>' +
      '<path d="M50 160 Q100 58 150 160 Q100 262 50 160 Z" fill="none" stroke="#fff2c8" stroke-width="0.8" opacity="0.5"/>' +
      // Top & Bottom Crescent Moons
      '<path d="M88 66 A15 15 0 1 0 112 66 A11.5 11.5 0 1 1 88 66 Z" fill="url(#' + goldId + ')"/>' +
      '<path d="M88 254 A15 15 0 1 1 112 254 A11.5 11.5 0 1 0 88 254 Z" fill="url(#' + goldId + ')"/>' +
      // Central Celestial Astrolabe Rose
      '<circle cx="100" cy="160" r="40" fill="rgba(245,217,150,0.08)" stroke="url(#' + goldId + ')" stroke-width="1.5"/>' +
      '<circle cx="100" cy="160" r="28" fill="none" stroke="#fff2c8" stroke-width="0.9" stroke-dasharray="2 3"/>' +
      '<path d="M100 120 L107 153 L140 160 L107 167 L100 200 L93 167 L60 160 L93 153 Z" fill="url(#' + goldId + ')"/>' +
      '<path d="M76 136 L97 157 L124 136 L103 160 L124 184 L100 163 L76 184 L97 160 Z" fill="#fff4d4" opacity="0.6"/>' +
      '<circle cx="100" cy="160" r="6" fill="#1a1634" stroke="#fff2c8" stroke-width="1.5"/>' +
      sparkle(46, 56, 4.5) + sparkle(154, 56, 4.5) + sparkle(46, 264, 4.5) + sparkle(154, 264, 4.5) +
      '</svg>'
    );
  };
})(window);
