(function (global) {
  'use strict';

  const AT = (global.AstralTarot = global.AstralTarot || {});

  AT.CATEGORIES = [
    {
      id: 'love',
      name: '愛情與感情',
      shortName: '感情',
      icon: '♡',
      accent: '#e08ca5',
      description: '曖昧進展、伴侶溝通、桃花運勢與關係修復',
      recommendedSpreads: ['relationship', 'timeflow', 'single'],
      sampleQuestions: [
        '我和目前曖昧對象未來三個月的感情發展如何？',
        '這段關係目前的核心卡點是什麼？我該如何調整相處方式？',
        '我近期會有新的正緣桃花嗎？該注意什麼訊號？',
        '對方現在心裡對我的真實想法與期待是什麼？'
      ]
    },
    {
      id: 'career',
      name: '事業與職場',
      shortName: '事業',
      icon: '✦',
      accent: '#d8b46c',
      description: '轉職規劃、升遷機遇、專案推進與職場人際',
      recommendedSpreads: ['triangle', 'choice', 'celtic'],
      sampleQuestions: [
        '我現在適合提出轉職或換跑道嗎？接下來半年工作運如何？',
        '目前這個重要專案該如何推進才能順利達標？',
        '我在現有團隊中該如何展現價值以爭取升遷機會？',
        '創業或副業計畫在未來一季的發展潛力如何？'
      ]
    },
    {
      id: 'finance',
      name: '財運與投資',
      shortName: '財運',
      icon: '◈',
      accent: '#81b29a',
      description: '正偏財流向、財務決策、風險評估與資源配置',
      recommendedSpreads: ['triangle', 'timeflow', 'single'],
      sampleQuestions: [
        '未來三個月我的整體財務狀況與現金流趨勢如何？',
        '眼前這個理財／合作機會值得投入嗎？有什麼隱藏風險？',
        '我該如何改善目前的儲蓄或收入結構，開啟新的財源？'
      ]
    },
    {
      id: 'growth',
      name: '學業與成長',
      shortName: '成長',
      icon: '☼',
      accent: '#b8b5e8',
      description: '考試進修、自我探索、靈性覺察與內在突破',
      recommendedSpreads: ['triangle', 'single', 'celtic'],
      sampleQuestions: [
        '準備這場重要考試或證照，我目前最需要補強哪個部分？',
        '現階段的我正在經歷什麼樣的人生課題？該如何突破瓶頸？',
        '我內在尚未發揮的潛能是什麼？可以如何啟動它？'
      ]
    },
    {
      id: 'social',
      name: '人際與家庭',
      shortName: '人際',
      icon: '☽',
      accent: '#64a6bd',
      description: '友情互動、家人關係、合作夥伴與界線建立',
      recommendedSpreads: ['relationship', 'triangle', 'single'],
      sampleQuestions: [
        '我與這位重要朋友／家人之間的心結該如何化解？',
        '這段商業或團隊合作關係是否值得長期經營？',
        '近期我在社交圈中該如何拿捏付出與界線的平衡？'
      ]
    },
    {
      id: 'decision',
      name: '抉擇與方向',
      shortName: '抉擇',
      icon: '⚖',
      accent: '#e07a5f',
      description: '二選一難題、人生十字路口、去留衡量與策略比較',
      recommendedSpreads: ['choice', 'celtic', 'triangle'],
      sampleQuestions: [
        '留在目前熟悉的位置，還是接受全新的挑戰比較適合我？',
        '這兩個機會各自會帶給我什麼過程與長期結果？',
        '面對眼前的分岔路，我最容易忽略的關鍵考量是什麼？'
      ]
    },
    {
      id: 'general',
      name: '今日綜合指引',
      shortName: '指引',
      icon: '✧',
      accent: '#f0d799',
      description: '每日能量提醒、近期整體運勢與宇宙當下訊息',
      recommendedSpreads: ['single', 'timeflow', 'celtic'],
      sampleQuestions: [
        '宇宙今天最想提醒我留意的一件事是什麼？',
        '未來一個月我的整體運勢走向與核心主題是什麼？',
        '目前的我最需要放下什麼，又該迎接什麼新能量？'
      ]
    }
  ];

  AT.SPREADS = [
    {
      id: 'single',
      name: '單張星諭指引',
      subtitle: '直覺聚焦・即時答案',
      count: 1,
      level: '快速',
      duration: '1 分鐘',
      layoutType: 'single',
      bestFor: ['general', 'love', 'finance', 'growth'],
      description: '抽取一張核心牌，精準捕捉當下最關鍵的能量訊號、心態盲點或每日行動提醒。',
      positions: [
        {
          index: 0,
          title: '核心指引',
          shortTitle: '核心指引',
          role: 'core',
          meaning: '這件事目前最核心的本質，以及塔羅此刻要傳遞給你的關鍵訊息。'
        }
      ]
    },
    {
      id: 'timeflow',
      name: '時間之流三牌陣',
      subtitle: '過去・現在・未來',
      count: 3,
      level: '經典',
      duration: '3 分鐘',
      layoutType: 'row-3',
      bestFor: ['general', 'love', 'finance', 'career'],
      description: '最經典的線性牌陣，梳理事件從源頭至今的演變脈絡，並預覽順著現狀發展的未來趨勢。',
      positions: [
        {
          index: 0,
          title: '過去成因',
          shortTitle: '過去',
          role: 'past',
          meaning: '塑造現況的背景因素、過去的決定或遺留至今的能量影響。'
        },
        {
          index: 1,
          title: '現在狀態',
          shortTitle: '現在',
          role: 'present',
          meaning: '你此刻身處的真實局勢、當下的焦點課題與正在發生的變化。'
        },
        {
          index: 2,
          title: '未來趨勢',
          shortTitle: '未來',
          role: 'future',
          meaning: '若維持目前節奏與思維，事件最有可能展開的後續發展。'
        }
      ]
    },
    {
      id: 'triangle',
      name: '聖三角洞察陣',
      subtitle: '現況・障礙・建議',
      count: 3,
      level: '實用',
      duration: '3 分鐘',
      layoutType: 'triangle',
      bestFor: ['career', 'finance', 'growth', 'social', 'decision'],
      description: '直指問題核心與卡點，特別適合想找出「為什麼卡住」以及「接下來具體該怎麼做」的提問。',
      positions: [
        {
          index: 0,
          title: '目前現況',
          shortTitle: '現況',
          role: 'present',
          meaning: '問題客觀存在的狀態與你目前所握有的籌碼或處境。'
        },
        {
          index: 1,
          title: '關鍵障礙',
          shortTitle: '障礙',
          role: 'obstacle',
          meaning: '阻礙進展的核心考驗、外在阻力或需要正視的內在盲點。'
        },
        {
          index: 2,
          title: '突破建議',
          shortTitle: '建議',
          role: 'advice',
          meaning: '最有效轉化局面的心態調整與具體可行之行動方向。'
        }
      ]
    },
    {
      id: 'choice',
      name: '二選一抉擇陣',
      subtitle: '雙路徑發展與結果比較',
      count: 5,
      level: '進階',
      duration: '5 分鐘',
      layoutType: 'v-choice',
      supportsOptions: true,
      bestFor: ['decision', 'career', 'finance', 'love'],
      description: '當你在兩個方案之間猶豫不決時，同步展開兩條路線的經歷過程與長遠結果，助你清明抉擇。',
      positions: [
        {
          index: 0,
          title: '你的現況',
          shortTitle: '現況',
          role: 'present',
          meaning: '你此刻站在十字路口的心態、立足點與真實渴望。'
        },
        {
          index: 1,
          title: '選擇 A 的過程',
          shortTitle: 'A 過程',
          role: 'optionA_process',
          meaning: '若選擇方案 A，你會面臨的經歷、考驗與日常節奏。'
        },
        {
          index: 2,
          title: '選擇 A 的結果',
          shortTitle: 'A 結果',
          role: 'optionA_outcome',
          meaning: '走上方案 A 後，中長期將迎來的收穫或最終狀態。'
        },
        {
          index: 3,
          title: '選擇 B 的過程',
          shortTitle: 'B 過程',
          role: 'optionB_process',
          meaning: '若選擇方案 B，你會遇見的變化、互動與實際體驗。'
        },
        {
          index: 4,
          title: '選擇 B 的結果',
          shortTitle: 'B 結果',
          role: 'optionB_outcome',
          meaning: '走上方案 B 後，中長期將帶來的成果或局面歸宿。'
        }
      ]
    },
    {
      id: 'relationship',
      name: '關係鏡像五牌陣',
      subtitle: '彼此心態與關係走向',
      count: 5,
      level: '進階',
      duration: '5 分鐘',
      layoutType: 'mirror',
      bestFor: ['love', 'social'],
      description: '像鏡子般映照雙方內在想法與互動張力，適合剖析戀愛、曖昧、伴侶、友情或關鍵合作關係。',
      positions: [
        {
          index: 0,
          title: '你的心態與立場',
          shortTitle: '你的心態',
          role: 'self',
          meaning: '你對這段關係的真實期待、情感投入與潛在擔憂。'
        },
        {
          index: 1,
          title: '對方的想法與感受',
          shortTitle: '對方想法',
          role: 'other',
          meaning: '對方內心如何看待你與這段互動，以及對方的考量重點。'
        },
        {
          index: 2,
          title: '關係現況與連結',
          shortTitle: '關係現況',
          role: 'present',
          meaning: '雙方此刻實際呈現的互動模式、默契基礎與共同能量。'
        },
        {
          index: 3,
          title: '潛在課題與挑戰',
          shortTitle: '潛在挑戰',
          role: 'obstacle',
          meaning: '彼此容易產生誤解、拉扯或需要共同磨合的關鍵阻礙。'
        },
        {
          index: 4,
          title: '未來發展與建議',
          shortTitle: '未來走向',
          role: 'future',
          meaning: '這段關係接下來的演變趨勢，以及維繫或轉化的關鍵方向。'
        }
      ]
    },
    {
      id: 'celtic',
      name: '凱爾特十字經典陣',
      subtitle: '十牌全景深度剖析',
      count: 10,
      level: '深度',
      duration: '10 分鐘',
      layoutType: 'celtic',
      bestFor: ['career', 'decision', 'growth', 'general', 'love'],
      description: '最具代表性的傳統全景牌陣，從潛意識根源、內外阻力到最終結果，立體還原重大人生議題的全貌。',
      positions: [
        {
          index: 0,
          title: '核心現況',
          shortTitle: '核心',
          role: 'core',
          meaning: '事件的核心本質與你此刻所處的主要能量場。'
        },
        {
          index: 1,
          title: '交叉挑戰',
          shortTitle: '挑戰',
          role: 'obstacle',
          isCrossing: true,
          meaning: '橫亙於核心之上的直接變數、阻力或亟需面對的考驗。'
        },
        {
          index: 2,
          title: '潛意識根基',
          shortTitle: '根基',
          role: 'foundation',
          meaning: '深層內在動機、未被察覺的信念或事件最底層的基礎。'
        },
        {
          index: 3,
          title: '近期過去',
          shortTitle: '過去',
          role: 'past',
          meaning: '剛剛經歷過、正逐漸退去但仍牽動現況的過往事件。'
        },
        {
          index: 4,
          title: '顯意識目標',
          shortTitle: '目標',
          role: 'goal',
          meaning: '你內心理想的最佳狀態、追求的目標或事件可能達到的高度。'
        },
        {
          index: 5,
          title: '近期未來',
          shortTitle: '近未來',
          role: 'near_future',
          meaning: '即將在短期內浮現的新契機、事件轉折或階段性動向。'
        },
        {
          index: 6,
          title: '自我態度',
          shortTitle: '自我',
          role: 'self',
          meaning: '你在這件事上呈現的姿態、自信程度與應對方式。'
        },
        {
          index: 7,
          title: '外在環境',
          shortTitle: '環境',
          role: 'environment',
          meaning: '周遭人事物、外在局勢或關鍵他人對你造成的影響。'
        },
        {
          index: 8,
          title: '希望與恐懼',
          shortTitle: '希冀恐懼',
          role: 'hopes_fears',
          meaning: '你內心最渴望成真、同時又最害怕面對的雙面情緒。'
        },
        {
          index: 9,
          title: '最終結果',
          shortTitle: '最終結果',
          role: 'future',
          meaning: '綜合上述所有力量交互作用後，事件最可能走向的最終格局。'
        }
      ]
    },
    {
      id: 'freeform',
      name: '自由牌陣（含底牌）',
      subtitle: '任意張數主牌 ＋ 1 張底牌綜合解讀',
      count: 4,
      defaultMainCount: 3,
      minMainCount: 1,
      maxMainCount: 12,
      isFreeform: true,
      level: '自由',
      duration: '自訂',
      layoutType: 'freeform',
      bestFor: ['general', 'love', 'career', 'finance', 'growth', 'social', 'decision'],
      description: '不受固定牌位框架限制！自由決定抽取任意張數的主牌，外加 1 張「底牌」揭示潛在基調，系統將結合所有牌面綜合串聯解析。',
      positions: [
        {
          index: 0,
          title: '主牌 1',
          shortTitle: '主牌 1',
          role: 'free_main',
          meaning: '自由牌陣的核心主牌之一，與其他主牌彼此呼應、共同呈現事件脈絡。'
        },
        {
          index: 1,
          title: '主牌 2',
          shortTitle: '主牌 2',
          role: 'free_main',
          meaning: '自由牌陣的核心主牌之一，補充事件當下的關鍵動態與互動焦點。'
        },
        {
          index: 2,
          title: '主牌 3',
          shortTitle: '主牌 3',
          role: 'free_main',
          meaning: '自由牌陣的核心主牌之一，延伸出局勢的後續演化或關鍵提醒。'
        },
        {
          index: 3,
          title: '底牌（隱藏基調）',
          shortTitle: '底牌',
          role: 'shadow_base',
          isBottomCard: true,
          meaning: '牌堆最底部的底牌，揭示貫穿整副牌的潛在底色、隱藏動機或核心主題。'
        }
      ]
    }
  ];

  AT.getSpreadPositions = function (spread, options) {
    if (!spread) return [];
    if (!spread.isFreeform) return spread.positions;
    const rawCount = options && typeof options.freeMainCount === 'number'
      ? options.freeMainCount
      : (spread.defaultMainCount || 3);
    const mainCount = Math.max(spread.minMainCount || 1, Math.min(spread.maxMainCount || 12, Math.round(rawCount)));
    const list = [];
    for (let i = 0; i < mainCount; i++) {
      let meaning = '自由牌陣的主牌之一，與其他主牌相互呼應，共同拼出事件全貌。';
      if (mainCount === 1) {
        meaning = '本次占卜的核心主牌，直接聚焦問題當下的主要能量與訊號。';
      } else if (i === 0) {
        meaning = '主牌群的起手能量，往往點出事件最先浮現的焦點、起點或核心狀態。';
      } else if (i === mainCount - 1) {
        meaning = '主牌群的收束與延伸走向，映照所有能量交互作用後的關鍵發展點。';
      } else {
        meaning = '主牌群的中段脈絡，揭示影響局勢演變的關鍵細節、互動或變數。';
      }
      list.push({
        index: i,
        title: '主牌 ' + (i + 1),
        shortTitle: '主牌 ' + (i + 1),
        role: 'free_main',
        meaning: meaning
      });
    }
    list.push({
      index: mainCount,
      title: '底牌（隱藏基調）',
      shortTitle: '底牌',
      role: 'shadow_base',
      isBottomCard: true,
      meaning: '牌堆最底部的底牌，揭示貫穿所有主牌的深層底色、潛意識驅動力或未說破的核心背景。'
    });
    return list;
  };

  AT.ELEMENTS = {
    fire: {
      id: 'fire',
      name: '火元素',
      short: '火',
      symbol: '🜂',
      icon: '🔥',
      color: '#e07a5f',
      traits: '行動力、熱情、創造、野心與直覺衝勁',
      highDesc: '火元素能量強烈，代表局勢節奏偏快，充滿行動渴望、創造力與主動開創的契機，但也要留意避免衝動行事或過度燃燒精力。',
      lowDesc: '牌面較缺乏火元素，提醒你別只停留在思考或觀望，需要主動跨出第一步、重新點燃熱忱與執行決心。'
    },
    water: {
      id: 'water',
      name: '水元素',
      short: '水',
      symbol: '🜄',
      icon: '💧',
      color: '#64a6bd',
      traits: '情感、直覺、同理、關係連結與潛意識流動',
      highDesc: '水元素佔比突出，顯示情感感受、人際羈絆與內在直覺主導了這件事的核心走向，傾聽真實心意比硬碰硬更關鍵。',
      lowDesc: '牌面較少水元素，代表你可能過度理性壓抑感受，或關係中少了柔軟的情感交流，不妨多給自己與他人一點溫柔空間。'
    },
    air: {
      id: 'air',
      name: '風元素',
      short: '風',
      symbol: '🜁',
      icon: '🌬️',
      color: '#b8b5e8',
      traits: '思維、溝通、真相、判斷力與決策清晰度',
      highDesc: '風元素能量鮮明，顯示思緒活躍、重視溝通與真相剖析；此刻非常需要冷靜判斷與理性界線，同時留意別陷入過度內耗與焦慮。',
      lowDesc: '牌面較缺風元素，建議跳脫當下情緒或慣性，以更客觀的視角蒐集資訊、釐清事實與坦誠溝通。'
    },
    earth: {
      id: 'earth',
      name: '土元素',
      short: '土',
      symbol: '🜃',
      icon: '🌿',
      color: '#81b29a',
      traits: '務實、財富、累積、穩定安全感與落地執行',
      highDesc: '土元素能量扎實，代表這件事講求務實耕耘、長期累積與具體成果，踏實做好每一步細節就能看見可衡量的回報。',
      lowDesc: '牌面土元素偏弱，提醒想法與感受固然豐富，但必須落實到具體計畫、財務預算或時間排程，才能真正開花結果。'
    }
  };
})(window);
