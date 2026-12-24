(function (global) {
  'use strict';

  const AT = (global.AstralTarot = global.AstralTarot || {});

  function getCategory(catId) {
    return (
      AT.CATEGORIES.find(function (c) {
        return c.id === catId;
      }) || AT.CATEGORIES[AT.CATEGORIES.length - 1]
    );
  }

  function getSpread(spreadId) {
    return (
      AT.SPREADS.find(function (s) {
        return s.id === spreadId;
      }) || AT.SPREADS[0]
    );
  }

  function cardLabel(entry) {
    return entry.card.name + (entry.reversed ? '（逆位）' : '（正位）');
  }

  function cardScore(entry) {
    return entry.reversed ? entry.card.scoreRev : entry.card.scoreUp;
  }

  function cardKeywords(entry) {
    return entry.reversed ? entry.card.keywordsRev : entry.card.keywordsUp;
  }

  function cardCoreText(entry) {
    return entry.reversed ? entry.card.reversed : entry.card.upright;
  }

  function cardAdvice(entry) {
    return entry.reversed ? entry.card.adviceRev : entry.card.adviceUp;
  }

  function getCategoryReadingForCard(entry, categoryId) {
    const card = entry.card;
    const isRev = entry.reversed;
    const cat = getCategory(categoryId);

    if (card.arcana === 'major' && card.categories) {
      const catEntry = card.categories[categoryId] || card.categories.general;
      return isRev ? catEntry.rev : catEntry.up;
    }

    // Minor Arcana: combine tailored lens with orientation context
    const lensKey = card.lens && card.lens[categoryId]
      ? categoryId
      : (categoryId === 'decision' ? 'career' : (categoryId === 'growth' || categoryId === 'social' ? 'general' : 'general'));
    const lensPhrase = (card.lens && card.lens[lensKey]) || (card.lens && card.lens.general) || '';
    const kws = cardKeywords(entry).slice(0, 2).join('、');

    if (isRev) {
      return '在「' + cat.name + '」的視角下，這張逆位牌提醒你原本對應「' + lensPhrase + '」的動能暫時轉為內斂或受阻，容易出現「' + kws + '」的狀態；先調整節奏與內在盲點，便能逐步轉化。';
    }
    return '聚焦在「' + cat.name + '」議題上，這張牌指向「' + lensPhrase + '」，當下最突出的能量關鍵字為「' + kws + '」，順勢善用這股力量會讓局面更明朗。';
  }

  function getPositionContextPrefix(role, options) {
    const optA = (options && options.optionA) || '選擇 A';
    const optB = (options && options.optionB) || '選擇 B';
    const map = {
      core: '落在「核心指引」位，它直接揭示整件事最真實的本質：',
      past: '作為「過去成因」，它說明了此前累積至今的關鍵背景：',
      present: '落在「現在狀態」位，映照出你此刻身處的真實能量場：',
      future: '落在「未來趨勢」位，預示著若依目前步調延伸最可能迎來的發展：',
      obstacle: '落在「關鍵障礙」位，代表阻礙前進或必須優先化解的試煉：',
      advice: '落在「突破建議」位，這是塔羅此刻最希望你立刻採納的破局策略：',
      self: '代表「你的內在立場與心態」，反映你此刻最真實的想法與情緒：',
      other: '映照「對方的視角與心境」，幫助你理解對方內心的考量重心：',
      optionA_process: '呈現走上「' + optA + '」途中會實際經歷的節奏與體驗：',
      optionA_outcome: '預示選擇「' + optA + '」後，中長期將收穫的成果與格局：',
      optionB_process: '呈現走上「' + optB + '」途中會面臨的互動與過程狀態：',
      optionB_outcome: '預示選擇「' + optB + '」後，中長期將帶來的發展歸宿：',
      foundation: '作為「潛意識根基」，揭示藏在表層之下牽動一切的深層信念：',
      goal: '落在「顯意識目標」位，代表你渴望抵達的理想高度或局勢潛力：',
      near_future: '落在「近期未來」位，暗示短期內即將浮現的新變數或轉機：',
      environment: '代表「外在環境與他人影響」，顯示周遭局勢對你的作用力：',
      hopes_fears: '落在「希望與恐懼」位，折射你既渴望擁有卻又隱隱擔憂的焦點：',
      free_main: '作為自由牌陣的主牌之一，它與其他牌面彼此交織，共同刻畫出這件事的重要切面：',
      shadow_base: '作為整副牌的「底牌（隱藏基調）」，它靜靜托起所有主牌，揭示背後最深層的底色與真實驅動力：'
    };
    return map[role] || '在這個牌位上，這張牌為你傳遞了明確的訊號：';
  }

  function analyzeElementalChemistry(el1, el2) {
    if (el1 === el2) {
      const el = AT.ELEMENTS[el1];
      return '雙方同屬' + el.name + '（' + el.traits.split('、')[0] + '共振），頻率相當貼近，容易理解彼此的出發點，但也可能放大相似的執著或盲點。';
    }
    const pair = [el1, el2].sort().join('-');
    const combos = {
      'air-fire': '火與風相互助燃，彼此互動節奏明快、思想與熱情容易激盪出精彩火花，適合坦率溝通與共同行動，只需留意語氣別太急躁。',
      'earth-water': '水與土彼此滋養，一方感性細膩、一方務實安穩，是極具包容與長遠安全感的互補組合，只要多點耐心溝通就能細水長流。',
      'fire-water': '火與水張力十足，容易出現一邊急於推進、一邊敏感觀望的冷熱落差；若能學會放慢步調互相體諒，這份反差反而能帶來深刻成長。',
      'air-earth': '風與土呈現理性概念與現實落地的拉扯，一方看重靈活想法、一方重視實際承諾，把期待化為具體約定就能順利對齊。',
      'air-water': '風與水象徵理智思辨與情感直覺的交會，彼此很容易因為「講道理」對上「重感受」而錯頻，先回應情緒再討論做法會順暢許多。',
      'earth-fire': '火與土結合了開創熱情與務實執行，一個想快步衝刺、一個想穩健確認細節；彼此尊重步調差異時，是最能把理想落地的強強聯手。'
    };
    return combos[pair] || '';
  }

  function detectPatterns(entries) {
    const patterns = [];
    const total = entries.length;
    if (total <= 1) {
      const e = entries[0];
      if (e.card.arcana === 'major') {
        patterns.push({
          tag: '大阿爾克那訊息',
          text: '單張抽中大阿爾克那「' + e.card.name + '」，顯示這件事背後承載著重要的人生課題或顯著轉折力量，值得你以更宏觀的心態重視。'
        });
      }
      return patterns;
    }

    const majorCount = entries.filter(function (e) { return e.card.arcana === 'major'; }).length;
    const revCount = entries.filter(function (e) { return e.reversed; }).length;
    const aceCount = entries.filter(function (e) { return e.card.arcana === 'minor' && e.card.number === 1; }).length;
    const courtCount = entries.filter(function (e) { return e.card.isCourt; }).length;

    if (majorCount / total >= 0.5) {
      patterns.push({
        tag: '命運轉折比重高',
        text: '牌陣中出現 ' + majorCount + ' 張大阿爾克那（佔比 ' + Math.round((majorCount / total) * 100) + '%），代表這不只是一時瑣事，而是牽動你階段性蛻變與深層命運課題的關鍵時刻。'
      });
    } else if (majorCount === 0 && total >= 3) {
      patterns.push({
        tag: '主動掌控權高',
        text: '全副由小阿爾克那組成，顯示事件主導權高度掌握在你日常的選擇、溝通與具體行動之中，只要調整做法就能立即改變結果。'
      });
    }

    if (aceCount >= 2) {
      patterns.push({
        tag: '多重王牌・新局爆發',
        text: '同時出現 ' + aceCount + ' 張王牌（Ace），是非常罕見且強烈的「全新開端」訊號！代表多股新機會、新靈感或新關係正在同步萌芽。'
      });
    }

    if (courtCount >= 2 && courtCount / total >= 0.35) {
      patterns.push({
        tag: '人物互動主導',
        text: '出現 ' + courtCount + ' 張宮廷牌，顯示關鍵人物的性格、態度或你所展現的處事角色，會直接決定整件事的成敗走向。'
      });
    }

    if (revCount === 0 && total >= 3) {
      patterns.push({
        tag: '全正位順流',
        text: '整副牌陣全數為正位，象徵能量流動公開、直接且阻力較少，事物正按照清晰可見的軌道顯化。'
      });
    } else if (revCount / total >= 0.6) {
      patterns.push({
        tag: '內在轉化期',
        text: '逆位牌佔比偏高（' + revCount + '/' + total + '），這絕非壞運，而是宇宙邀請你先向內整理、慢下外在急躁步調，把隱藏卡點鬆開後再往前衝。'
      });
    }

    // Number synchronicity for Minor Arcana (2..10)
    const numMap = {};
    entries.forEach(function (e) {
      if (e.card.arcana === 'minor' && e.card.number >= 2 && e.card.number <= 10) {
        numMap[e.card.number] = (numMap[e.card.number] || 0) + 1;
      }
    });
    const numThemes = {
      2: '平衡、合作與關鍵抉擇',
      3: '創意擴張、初步成形與團隊互動',
      4: '結構穩定、休息與安全感建立',
      5: '變動考驗、衝突磨合與破框契機',
      6: '和諧流通、過渡療癒與善意回饋',
      7: '反思檢視、策略考驗與內在定力',
      8: '加速推進、專注精進或突破限制',
      9: '接近完成、獨立成熟與深刻內省',
      10: '週期圓滿、壓力極致或徹底翻篇'
    };
    Object.keys(numMap).forEach(function (n) {
      if (numMap[n] >= 2) {
        patterns.push({
          tag: '數字 ' + n + ' 共時訊號',
          text: '牌面重複出現 ' + numMap[n] + ' 張數字 ' + n + ' 牌，強化了「' + numThemes[n] + '」的集體主題。'
        });
      }
    });

    return patterns.slice(0, 4);
  }

  function computeEnergyProfile(entries) {
    const counts = { fire: 0, water: 0, air: 0, earth: 0 };
    let scoreSum = 0;
    let majorCount = 0;
    let revCount = 0;

    entries.forEach(function (e) {
      counts[e.card.element] = (counts[e.card.element] || 0) + 1;
      scoreSum += cardScore(e);
      if (e.card.arcana === 'major') majorCount++;
      if (e.reversed) revCount++;
    });

    const total = entries.length || 1;
    const avgScore = Math.round(scoreSum / total);

    const sortedElements = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    });
    const dominantId = sortedElements[0];
    const missingElements = sortedElements.filter(function (k) {
      return counts[k] === 0;
    });

    let toneTitle = '';
    let toneBadge = '';
    if (avgScore >= 82) {
      toneTitle = '順勢揚升・光明契機';
      toneBadge = '正向順流';
    } else if (avgScore >= 66) {
      toneTitle = '穩健前行・漸入佳境';
      toneBadge = '平穩醞釀';
    } else if (avgScore >= 50) {
      toneTitle = '動態平衡・轉折微調';
      toneBadge = '謹慎調和';
    } else {
      toneTitle = '深度試煉・破局重整';
      toneBadge = '內省轉化';
    }

    const breakdown = ['fire', 'water', 'air', 'earth'].map(function (key) {
      return {
        id: key,
        meta: AT.ELEMENTS[key],
        count: counts[key],
        pct: Math.round((counts[key] / total) * 100)
      };
    });

    return {
      avgScore: avgScore,
      toneTitle: toneTitle,
      toneBadge: toneBadge,
      majorCount: majorCount,
      minorCount: total - majorCount,
      revCount: revCount,
      upCount: total - revCount,
      dominant: AT.ELEMENTS[dominantId],
      missing: missingElements.map(function (k) { return AT.ELEMENTS[k]; }),
      breakdown: breakdown
    };
  }

  function buildSpreadSynthesis(spread, category, question, entries, energy, options) {
    const qText = question && question.trim() ? '「' + question.trim() + '」' : '「' + category.name + '」的當下指引';
    const blocks = [];

    if (spread.id === 'single') {
      const e0 = entries[0];
      blocks.push({
        heading: '核心星諭總覽',
        body:
          '針對你所詢問的' + qText + '，宇宙為你點亮的核心牌面是【' + cardLabel(e0) + '】。' +
          cardCoreText(e0) + ' ' + getCategoryReadingForCard(e0, category.id)
      });
      blocks.push({
        heading: '當下能量提醒',
        body:
          '此牌屬於' + AT.ELEMENTS[e0.card.element].name + '能量，強調「' + cardKeywords(e0).join('・') + '」。' +
          (e0.reversed
            ? '由於呈現逆位，代表這股力量正處於內化或提醒修正的階段，不必急著向外強求，先從微調自身心態與節奏開始，局面就會鬆動。'
            : '正位能量清晰穩定，只要你順應這份訊號大方邁步，事情將會朝對你有利的方向自然展開。')
      });
    } else if (spread.id === 'timeflow') {
      const past = entries[0];
      const pres = entries[1];
      const fut = entries[2];
      const trendDiff = cardScore(fut) - cardScore(past);
      const trendMsg =
        trendDiff >= 15
          ? '整體能量呈現明顯的「由低走高、柳暗花明」上升曲線，你正在走出先前的考驗，迎向更舒展明朗的階段。'
          : trendDiff <= -15
          ? '能量走勢提醒你目前正進入需要「提早預警與主動調整」的轉彎處——未來趨勢並非宿命，而是提醒你現在就該修正盲點以扭轉結果。'
          : '整條時間軸線節奏連貫而穩定，未來的結果高度延續你現在的投入品質，穩紮穩打就能收穫預期成果。';

      blocks.push({
        heading: '時間脈絡全景',
        body:
          '針對' + qText + '，這組三牌陣串起了一條清晰的演變軌跡：過去由【' + cardLabel(past) + '】埋下伏筆，' +
          '演化至今形成【' + cardLabel(pres) + '】的當下處境，若順著現有步調推進，未來將導向【' + cardLabel(fut) + '】。' + trendMsg
      });
      blocks.push({
        heading: '關鍵轉捩點解析',
        body:
          '整組牌的核心樞紐在於現在位的【' + cardLabel(pres) + '】——它承接了過往「' + cardKeywords(past)[0] + '」的慣性，' +
          '同時握有改寫未來的方向盤。' + getCategoryReadingForCard(fut, category.id)
      });
    } else if (spread.id === 'triangle') {
      const pres = entries[0];
      const obs = entries[1];
      const adv = entries[2];
      blocks.push({
        heading: '局勢診斷與核心瓶頸',
        body:
          '關於' + qText + '，目前現況呈現【' + cardLabel(pres) + '】（' + cardKeywords(pres).slice(0, 2).join('、') + '），' +
          '但之所以讓你感到猶豫或卡關，關鍵癥結正是障礙位上的【' + cardLabel(obs) + '】。這代表「' + cardKeywords(obs).slice(0, 2).join('與') + '」正在暗中拉扯你的進度。'
      });
      blocks.push({
        heading: '破局鑰匙與轉化之道',
        body:
          '塔羅為你開出的黃金解方落在建議位的【' + cardLabel(adv) + '】！' +
          cardAdvice(adv) + ' 當你開始實踐「' + cardKeywords(adv)[0] + '」的能量，原本【' + obs.card.name + '】帶來的阻力將被有效化解，' +
          getCategoryReadingForCard(adv, category.id)
      });
    } else if (spread.id === 'choice') {
      const pres = entries[0];
      const aProc = entries[1];
      const aOut = entries[2];
      const bProc = entries[3];
      const bOut = entries[4];
      const nameA = (options && options.optionA && options.optionA.trim()) || '選擇 A';
      const nameB = (options && options.optionB && options.optionB.trim()) || '選擇 B';
      const scoreA = Math.round(cardScore(aProc) * 0.4 + cardScore(aOut) * 0.6);
      const scoreB = Math.round(cardScore(bProc) * 0.4 + cardScore(bOut) * 0.6);

      let verdict = '';
      if (scoreA - scoreB >= 8) {
        verdict = '綜合過程體驗與長遠結果的能量指標，【' + nameA + '】（綜合契合指數 ' + scoreA + '）整體順暢度與正向回饋明顯高於【' + nameB + '】（指數 ' + scoreB + '），較能支持你穩健達成目標。';
      } else if (scoreB - scoreA >= 8) {
        verdict = '綜合過程體驗與長遠結果的能量指標，【' + nameB + '】（綜合契合指數 ' + scoreB + '）展現出更亮眼的成長動能與圓滿回報，整體優於【' + nameA + '】（指數 ' + scoreA + '）。';
      } else {
        verdict = '兩條路線的綜合能量指數相當接近（' + nameA + ' ' + scoreA + ' vs ' + nameB + ' ' + scoreB + '），沒有絕對的對錯，關鍵取決於你更重視哪一種過程體驗與核心價值。';
      }

      blocks.push({
        heading: '抉擇立足點與總體比較',
        body:
          '針對' + qText + '，你此刻的心境落在【' + cardLabel(pres) + '】（' + cardKeywords(pres).slice(0, 2).join('、') + '）。' + verdict
      });
      blocks.push({
        heading: '路線一｜' + nameA + '（動能指數 ' + scoreA + '）',
        body:
          '過程經歷【' + cardLabel(aProc) + '】，體現「' + cardKeywords(aProc).slice(0, 2).join('、') + '」的日常狀態；' +
          '最終走向【' + cardLabel(aOut) + '】——' + getCategoryReadingForCard(aOut, category.id)
      });
      blocks.push({
        heading: '路線二｜' + nameB + '（動能指數 ' + scoreB + '）',
        body:
          '過程經歷【' + cardLabel(bProc) + '】，呈現「' + cardKeywords(bProc).slice(0, 2).join('、') + '」的經歷節奏；' +
          '最終走向【' + cardLabel(bOut) + '】——' + getCategoryReadingForCard(bOut, category.id)
      });
    } else if (spread.id === 'relationship') {
      const self = entries[0];
      const other = entries[1];
      const pres = entries[2];
      const chal = entries[3];
      const fut = entries[4];
      const chem = analyzeElementalChemistry(self.card.element, other.card.element);

      blocks.push({
        heading: '雙方心態對照與磁場化學反應',
        body:
          '在' + qText + '中，你的內心立場映照為【' + cardLabel(self) + '】（重視' + cardKeywords(self).slice(0, 2).join('與') + '），' +
          '而對方的真實心態則落在【' + cardLabel(other) + '】（核心圍繞' + cardKeywords(other).slice(0, 2).join('與') + '）。' + chem
      });
      blocks.push({
        heading: '關係現況、磨合點與未來發展',
        body:
          '兩人當下的互動基準是【' + cardLabel(pres) + '】，但要特別留意挑戰位【' + cardLabel(chal) + '】所揭示的課題——' +
          cardAdvice(chal) + ' 只要跨過這道磨合點，未來將迎向【' + cardLabel(fut) + '】：' + getCategoryReadingForCard(fut, category.id)
      });
    } else if (spread.id === 'celtic') {
      // Celtic Cross (10 cards)
      const core = entries[0];
      const cross = entries[1];
      const found = entries[2];
      const past = entries[3];
      const goal = entries[4];
      const near = entries[5];
      const self = entries[6];
      const env = entries[7];
      const hf = entries[8];
      const out = entries[9];

      blocks.push({
        heading: '一、核心十字：事件本質與內外根源',
        body:
          '針對' + qText + '，整場局勢由【' + cardLabel(core) + '】為中心展開，並直接面對【' + cardLabel(cross) + '】帶來的交叉考驗。' +
          '事件底層受到潛意識【' + cardLabel(found) + '】的驅動，而你內心真正嚮往的理想高峰是【' + cardLabel(goal) + '】。'
      });
      blocks.push({
        heading: '二、時間之流：從近期過去邁向近期轉機',
        body:
          '隨著近期過去【' + cardLabel(past) + '】的影響漸漸退去，短期內即將迎來【' + cardLabel(near) + '】的新動向（關鍵字：' + cardKeywords(near).slice(0, 2).join('、') + '），這將是扭轉現況的第一個實質訊號。'
      });
      blocks.push({
        heading: '三、自我、環境與最終歸宿',
        body:
          '你目前的應對姿態呈現【' + cardLabel(self) + '】，外在環境與他人則帶著【' + cardLabel(env) + '】的影響力，同時你內心對【' + cardLabel(hf) + '】既期盼又隱含忐忑。' +
          '匯聚所有力量後，最終結果落在【' + cardLabel(out) + '】——' + getCategoryReadingForCard(out, category.id)
      });
    } else if (spread.id === 'freeform') {
      const bottom = entries[entries.length - 1];
      const mains = entries.slice(0, Math.max(1, entries.length - 1));
      const mainNames = mains.map(function (e) { return '【' + cardLabel(e) + '】'; }).join('、');

      // Find strongest ally card and strongest caution/pivot card across ALL cards
      const sortedByScore = entries.slice().sort(function (a, b) { return cardScore(b) - cardScore(a); });
      const strongest = sortedByScore[0];
      const caution = sortedByScore[sortedByScore.length - 1];

      // Gather woven keywords across main cards
      const mainKwList = mains.map(function (e) { return cardKeywords(e)[0]; });
      const uniqueMainKws = mainKwList.filter(function (k, idx) { return mainKwList.indexOf(k) === idx; });

      // Main flow narrative
      let arcText = '';
      if (mains.length === 1) {
        arcText =
          '主牌聚焦在' + mainNames + '，直接點出「' + cardKeywords(mains[0]).slice(0, 3).join('、') + '」的核心現況：' +
          getCategoryReadingForCard(mains[0], category.id);
      } else {
        const firstMain = mains[0];
        const lastMain = mains[mains.length - 1];
        const delta = cardScore(lastMain) - cardScore(firstMain);
        const flowDesc = delta >= 12
          ? '整體能量由前段的【' + firstMain.card.name + '】逐步推進至後段的【' + lastMain.card.name + '】，呈現漸入佳境、突破打開的揚升動能。'
          : delta <= -12
          ? '能量從起手【' + firstMain.card.name + '】延伸到後段【' + lastMain.card.name + '】時出現轉折與收斂提醒，顯示後續需要提早化解潛在阻力。'
          : '各張主牌彼此緊密呼應，能量基調連貫一致，圍繞著「' + uniqueMainKws.slice(0, 4).join(' → ') + '」交織發展。';

        arcText =
          '針對' + qText + '，本次自由牌陣共展開 ' + mains.length + ' 張主牌（' + mainNames + '）搭配 1 張底牌【' + cardLabel(bottom) + '】。' +
          flowDesc + ' 綜觀所有主牌的共同脈絡，核心主題直指「' + uniqueMainKws.slice(0, 4).join('、') + '」。';
      }

      blocks.push({
        heading: '一、全盤主牌串聯與整體脈絡（共 ' + mains.length + ' 張主牌）',
        body: arcText
      });

      // Bottom card interaction with main deck
      const mainElementCounts = { fire: 0, water: 0, air: 0, earth: 0 };
      mains.forEach(function (e) { mainElementCounts[e.card.element]++; });
      const mainDomEl = Object.keys(mainElementCounts).sort(function (a, b) {
        return mainElementCounts[b] - mainElementCounts[a];
      })[0];
      const chemWithBottom = analyzeElementalChemistry(mainDomEl, bottom.card.element);

      blocks.push({
        heading: '二、底牌揭密：隱藏基調【' + cardLabel(bottom) + '】',
        body:
          '整副牌最底部的底牌是【' + cardLabel(bottom) + '】（關鍵字：' + cardKeywords(bottom).slice(0, 3).join('、') + '），這代表無論表層事件如何起伏，貫穿全局的潛在底色與真實驅動力都來自於此：' +
          cardCoreText(bottom) + ' ' + chemWithBottom
      });

      // Cross-card synergy: Best leverage vs Key watchout across ALL cards
      const sameCard = strongest === caution;
      const synergyBody = sameCard
        ? '全盤核心焦點高度集中，請特別善用【' + cardLabel(strongest) + '】的能量，並留意' + getCategoryReadingForCard(bottom, category.id)
        : '結合全部 ' + entries.length + ' 張牌來看，你手中最強的助力與突破王牌是【' + cardLabel(strongest) + '】' +
          (strongest === bottom ? '（正落在底牌，代表你的底氣與長遠根基十分紮實）' : '（落在' + strongest.position.title + '，展現「' + cardKeywords(strongest)[0] + '」的順流優勢）') +
          '；相對地，整組牌最需要留意與調適的關鍵提醒點則是【' + cardLabel(caution) + '】' +
          (caution === bottom ? '（藏在底牌中，顯示某個深層信念或隱藏顧慮正默默影響全局）' : '（落在' + caution.position.title + '，提醒提防「' + cardKeywords(caution)[0] + '」帶來的牽絆）') +
          '。只要用【' + strongest.card.name + '】的優勢去化解【' + caution.card.name + '】的課題，在「' + category.name + '」上便能走出最契合自己的解答。';

      blocks.push({
        heading: '三、全盤牌面綜合研判：優勢王牌 × 關鍵提醒',
        body: synergyBody
      });
    }

    return blocks;
  }

  function buildActionSteps(spread, entries, energy) {
    const steps = [];
    // Step 1: from key advice / future / core card
    const keyIdx = spread.id === 'triangle' ? 2 : (spread.id === 'celtic' ? 9 : entries.length - 1);
    const primaryCard = entries[keyIdx] || entries[0];
    steps.push('核心行動：' + cardAdvice(primaryCard));

    // Step 2: from obstacle / reversed card if any, else first card
    const obsIdx = spread.positions.findIndex(function (p) { return p.role === 'obstacle'; });
    const revEntry = entries.find(function (e) { return e.reversed; });
    const cautionEntry = obsIdx >= 0 ? entries[obsIdx] : (revEntry || entries[0]);
    if (cautionEntry && cautionEntry !== primaryCard) {
      steps.push('避坑與轉化：留意【' + cautionEntry.card.name + '】的提醒——' + cardAdvice(cautionEntry));
    } else {
      steps.push('節奏校準：' + energy.dominant.highDesc);
    }

    // Step 3: Elemental balance advice
    if (energy.missing.length > 0) {
      const miss = energy.missing[0];
      steps.push('補強能量（' + miss.name + '）：' + miss.lowDesc);
    } else {
      steps.push('四元素平衡：這次牌面同時涵蓋火水風土四股能量，代表條件俱足，只需保持身心穩健並按部就班落地執行。');
    }

    return steps;
  }

  function buildBlessing(energy, primaryEntry) {
    const kws = cardKeywords(primaryEntry);
    if (energy.avgScore >= 82) {
      return '星光正為你鋪開順風之路，帶著「' + kws[0] + '」的信任大步向前，屬於你的豐盛已在路上。';
    }
    if (energy.avgScore >= 65) {
      return '每一份踏實的覺察都在累積光芒，溫柔持守「' + kws[0] + '」，時間會回報你最恰當的答案。';
    }
    if (energy.avgScore >= 50) {
      return '迷霧與轉彎從來不是阻攔，而是為了讓你校準更真實的方向；靜心以對，轉機就在下一步。';
    }
    return '深沉的夜空最能映照星辰的清澈，允許自己慢下來釋放重擔，穿越這場試煉後你將煥然一新。';
  }

  AT.AnalysisEngine = {
    generate: function (payload) {
      const spread = getSpread(payload.spreadId);
      const category = getCategory(payload.categoryId);
      const effectiveOptions = Object.assign(
        { optionA: '', optionB: '', freeMainCount: Math.max(1, (payload.drawn ? payload.drawn.length : 4) - 1) },
        payload.options || {}
      );
      const effectivePositions = AT.getSpreadPositions
        ? AT.getSpreadPositions(spread, effectiveOptions)
        : spread.positions;

      const entries = payload.drawn.map(function (item, idx) {
        const card = AT.CARD_BY_ID[item.cardId];
        return {
          slotIndex: idx,
          position: effectivePositions[idx] || { index: idx, title: '牌位 ' + (idx + 1), shortTitle: '牌 ' + (idx + 1), role: 'free_main', meaning: '' },
          card: card,
          reversed: Boolean(item.reversed)
        };
      });

      const energy = computeEnergyProfile(entries);
      const patterns = detectPatterns(entries);
      const synthesis = buildSpreadSynthesis(spread, category, payload.question, entries, energy, effectiveOptions);
      const actionSteps = buildActionSteps(spread, entries, energy);

      const positionsAnalysis = entries.map(function (e) {
        const prefix = getPositionContextPrefix(e.position.role, effectiveOptions);
        const posTitle = (function () {
          if (spread.id === 'choice' && effectiveOptions) {
            const optA = (effectiveOptions.optionA || '').trim();
            const optB = (effectiveOptions.optionB || '').trim();
            if (optA && e.position.role === 'optionA_process') return optA + ' 的過程';
            if (optA && e.position.role === 'optionA_outcome') return optA + ' 的結果';
            if (optB && e.position.role === 'optionB_process') return optB + ' 的過程';
            if (optB && e.position.role === 'optionB_outcome') return optB + ' 的結果';
          }
          return e.position.title;
        })();

        return {
          slotIndex: e.slotIndex,
          positionTitle: posTitle,
          positionMeaning: e.position.meaning,
          isBottomCard: Boolean(e.position.isBottomCard),
          cardId: e.card.id,
          cardName: e.card.name,
          cardEn: e.card.en,
          reversed: e.reversed,
          element: AT.ELEMENTS[e.card.element],
          keywords: cardKeywords(e),
          coreReading: prefix + cardCoreText(e),
          categoryReading: getCategoryReadingForCard(e, category.id),
          advice: cardAdvice(e),
          reflection: e.card.reflection
        };
      });

      const primaryEntry = spread.id === 'freeform'
        ? entries[entries.length - 1]
        : (entries[entries.length - 1] || entries[0]);
      const blessing = buildBlessing(energy, primaryEntry);

      return {
        id: payload.id || 'reading-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        createdAt: payload.createdAt || Date.now(),
        categoryId: category.id,
        categoryName: category.name,
        spreadId: spread.id,
        spreadName: spread.id === 'freeform'
          ? '自由牌陣（' + Math.max(1, entries.length - 1) + ' 主牌＋底牌）'
          : spread.name,
        drawMode: payload.drawMode, // 'auto' | 'manual'
        question: (payload.question || '').trim(),
        options: effectiveOptions,
        drawn: payload.drawn,
        energy: energy,
        patterns: patterns,
        synthesis: synthesis,
        positions: positionsAnalysis,
        actionSteps: actionSteps,
        blessing: blessing,
        aiReading: payload.aiReading || '',
        userNote: payload.userNote || ''
      };
    },

    formatShareText: function (reading) {
      const lines = [];
      lines.push('✦ 星諭塔羅占卜報告 ✦');
      lines.push('範疇：' + reading.categoryName + '｜牌陣：' + reading.spreadName);
      lines.push('抽牌方式：' + (reading.drawMode === 'manual' ? '實體自抽輸入' : '線上抽牌'));
      if (reading.question) {
        lines.push('問題：' + reading.question);
      }
      lines.push('能量總評：' + reading.energy.toneTitle + '（' + reading.energy.avgScore + '/100）');
      lines.push('');
      lines.push('【抽得牌面】');
      reading.positions.forEach(function (p, i) {
        lines.push((i + 1) + '. ' + p.positionTitle + '：' + p.cardName + (p.reversed ? '（逆位）' : '（正位）') + ' — ' + p.keywords.slice(0, 3).join('、'));
      });
      lines.push('');
      lines.push('【綜合解析】');
      reading.synthesis.forEach(function (s) {
        lines.push('▸ ' + s.heading);
        lines.push(s.body);
      });
      lines.push('');
      lines.push('【行動指引】');
      reading.actionSteps.forEach(function (step, idx) {
        lines.push((idx + 1) + '. ' + step);
      });
      lines.push('');
      lines.push('✧ 星諭祝福：' + reading.blessing);
      return lines.join('\n');
    },

    formatAIPrompt: function (reading) {
      const lines = [];
      lines.push('你是一位資深、溫暖、洞見深刻且務實的偉特塔羅解牌師，請使用流暢自然的繁體中文為我進行深度解讀。');
      lines.push('');
      lines.push('【提問背景】');
      lines.push('- 問題範疇：' + reading.categoryName);
      lines.push('- 具體問題：' + (reading.question || '請針對此範疇給我當下最重要的整體指引'));
      lines.push('- 使用牌陣：' + reading.spreadName);
      if (reading.spreadId === 'choice' && reading.options && (reading.options.optionA || reading.options.optionB)) {
        lines.push('- 方案 A：' + (reading.options.optionA || '選擇 A'));
        lines.push('- 方案 B：' + (reading.options.optionB || '選擇 B'));
      }
      lines.push('- 抽牌方式：' + (reading.drawMode === 'manual' ? '我以實體塔羅牌親自抽取' : '線上隨機抽取'));
      lines.push('');
      lines.push('【牌陣與抽得牌面】');
      reading.positions.forEach(function (p, i) {
        lines.push((i + 1) + '. [' + p.positionTitle + '] ' + p.cardName + ' (' + p.cardEn + ') — ' + (p.reversed ? '逆位 Reversed' : '正位 Upright') + '（牌位意義：' + p.positionMeaning + '）');
      });
      lines.push('');
      lines.push('【請為我提供】');
      if (reading.spreadId === 'freeform') {
        lines.push('1. 請不要只是一張一張孤立解釋，而是把所有主牌串聯成完整的故事脈絡與因果連動');
        lines.push('2. 深入剖析「底牌（隱藏基調）」如何作為底色牽動或支撐所有主牌');
        lines.push('3. 針對我的具體問題給予清晰、務實、有溫度的綜合回應與 3 個具體行動建議');
      } else {
        lines.push('1. 整體能量與元素流動的直覺總結');
        lines.push('2. 牌與牌之間的連動故事與關鍵轉折點');
        lines.push('3. 針對我的具體問題給予清晰、務實、有溫度的直接回應與 3 個具體行動建議');
      }
      return lines.join('\n');
    },

    generateAIReading: async function (reading, settings) {
      if (!settings || !settings.aiApiKey || !settings.aiApiKey.trim()) {
        throw new Error('請先於右上角「設定」填入 API Key。');
      }
      const prompt = this.formatAIPrompt(reading);
      const apiKey = settings.aiApiKey.replace(/\s+/g, '');

      if (settings.aiProvider === 'gemini') {
        const rawModel = (settings.aiModel || 'gemini-2.5-flash').trim();
        const model = rawModel.replace(/^models\//i, '').replace(/\s+/g, '-').toLowerCase();
        if (model.indexOf('live') !== -1) {
          throw new Error('「' + model + '」屬於即時語音串流模型（不支援文字解牌），請至設定改選 gemini-2.5-flash 或點「偵測可用模型」。');
        }
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.85, maxOutputTokens: 4096 }
          })
        });
        if (!res.ok) {
          let errMsg = '';
          try {
            const errJson = await res.json();
            errMsg = (errJson && errJson.error && errJson.error.message) || '';
          } catch (e) {
            errMsg = await res.text();
          }
          if (/websocket|bidiGenerateContent|not supported for generateContent/i.test(errMsg)) {
            throw new Error('模型「' + model + '」不支援一般文字生成，請至設定改選 gemini-2.5-flash 或點「偵測可用模型」。');
          }
          throw new Error('Gemini API 錯誤 (' + res.status + ')：' + (errMsg || '請檢查 API Key 與模型名稱').slice(0, 140));
        }
        const data = await res.json();
        const text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
          ? data.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('')
          : '';
        if (!text) throw new Error('未收到有效回覆，請檢查模型名稱或 API 設定。');
        return text.trim();
      } else {
        const endpoint = (settings.aiEndpoint || 'https://api.openai.com/v1/chat/completions').trim();
        const model = (settings.aiModel || 'gpt-4o-mini').trim();
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + apiKey
          },
          body: JSON.stringify({
            model: model,
            temperature: 0.85,
            messages: [
              { role: 'system', content: '你是一位經驗豐富、溫暖務實且擅長繁體中文敘事的塔羅牌占卜師。' },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error('AI API 請求失敗 (' + res.status + ')：' + errText.slice(0, 140));
        }
        const data = await res.json();
        const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
        if (!text) throw new Error('未收到有效回覆，請檢查 Endpoint 與模型設定。');
        return text.trim();
      }
    }
  };
})(window);
