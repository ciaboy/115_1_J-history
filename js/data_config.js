/* =========================================================
   關卡、魔王、奧義、裝備、圖鑑與考前手札設定
   ========================================================= */
window.GAME_CONFIG = {
  // 創角頁顯示的章節，依本次複習範圍調整。
  COURSE_CHAPTERS: ["第 5 課農商發展", "第 6 課社會文化"],
  STAGES: [
    {
      id: "5-1",
      chapter: 5,
      code: "5-1",
      name: "拓墾水脈：農業發展",
      bossName: "旱魃土龍",
      bossTitle: "乾旱荒地之靈",
      qCount: 10,
      pools: ["5-1"],
      shields: [],
      unlockUlt: "ult_babao",
      dropEquip: "eq_land",
      unlockCodex: "codex_water",
      titleReward: "開墾水利先鋒",
      desc: "合資開墾、墾照與四大水圳（10題）"
    },
    {
      id: "5-2",
      chapter: 5,
      code: "5-2",
      name: "正港商帆：兩岸貿易",
      bossName: "黑水海蛟",
      bossTitle: "海峽怒濤之妖",
      qCount: 10,
      pools: ["5-2"],
      shields: [],
      unlockUlt: "ult_hangjiao",
      dropEquip: "eq_abacus",
      unlockCodex: "codex_luermen",
      titleReward: "正港行郊掌櫃",
      desc: "一府二鹿三艋舺、對渡正口與行郊（10題）"
    },
    {
      id: "5-3",
      chapter: 5,
      code: "5-3",
      name: "茶腦風雲：開港變遷",
      bossName: "迷霧洋艦靈",
      bossTitle: "黑煙巨輪幻影",
      qCount: 10,
      pools: ["5-3"],
      shields: [],
      unlockUlt: "ult_teastorm",
      dropEquip: "eq_scope",
      unlockCodex: "codex_lichunsheng",
      titleReward: "福爾摩沙茶商",
      desc: "英法聯軍開港、洋行買辦與經濟北移（10題）"
    },
    {
      id: "5-all",
      chapter: 5,
      code: "第5課",
      isSummary: true,
      name: "第5課總複習：農商繪卷",
      bossName: "鯤鯓混沌巨龍",
      bossTitle: "黑水荒神・農商化身",
      qCount: 15,
      pools: ["5-1", "5-2", "5-3"],
      shields: [{ triggerAtRatio: 0.55, type: "timeline", puzzleIndex: 0 }],
      unlockUlt: "ult_inkwave",
      dropEquip: "eq_tea",
      unlockCodex: "codex_dadaocheng",
      titleReward: "清代農商達人",
      desc: "第5課全範圍混合＋時空修復破盾（15題）"
    },
    {
      id: "6-1",
      chapter: 6,
      code: "6-1",
      name: "隘門烽火：變動移民社會",
      bossName: "修羅械鬥鬼武者",
      bossTitle: "烽火亂世之鬼",
      qCount: 10,
      pools: ["6-1"],
      shields: [],
      unlockUlt: "ult_jinshi",
      dropEquip: "eq_edict",
      unlockCodex: "codex_zhengyongxi",
      titleReward: "開臺平亂義士",
      desc: "分類械鬥、三大民變、信仰與宗族（10題）"
    },
    {
      id: "6-2",
      chapter: 6,
      code: "6-2",
      name: "黑鬚醫燈：西方文化再傳入",
      bossName: "排外瘴癘妖霧",
      bossTitle: "無知迷霧之魔",
      qCount: 10,
      pools: ["6-2"],
      shields: [],
      unlockUlt: "ult_holylight",
      dropEquip: "eq_med",
      unlockCodex: "codex_mackay",
      titleReward: "滬尾仁醫傳人",
      desc: "北馬偕、南馬雅各、西醫與新式教育（10題）"
    },
    {
      id: "6-3",
      chapter: 6,
      code: "6-3",
      name: "越界悲歌：原住民文化變遷",
      bossName: "番界鐵蹄巨象",
      bossTitle: "崩裂土牛之獸",
      qCount: 10,
      pools: ["6-3"],
      shields: [],
      unlockUlt: "ult_mountainsea",
      dropEquip: "eq_jade",
      unlockCodex: "codex_cepo",
      titleReward: "山海記憶行者",
      desc: "平埔漢化遷徙、開山撫番與大港口事件（10題）"
    },
    {
      id: "6-all",
      chapter: 6,
      code: "第6課",
      isSummary: true,
      name: "第6課總複習：社會百態",
      bossName: "赤嵌百鬼大將",
      bossTitle: "移墾歲月之魔神",
      qCount: 15,
      pools: ["6-1", "6-2", "6-3"],
      shields: [{ triggerAtRatio: 0.55, type: "classify", puzzleIndex: 0 }],
      unlockUlt: "ult_harmony",
      dropEquip: null,
      unlockCodex: "codex_maxwell",
      titleReward: "清代社會通史家",
      desc: "第6課全範圍混合＋史料分類破盾（15題）"
    },
    {
      id: "final",
      chapter: 99,
      code: "段考",
      isFinal: true,
      name: "段考終局：黑水風雲錄",
      bossName: "福爾摩沙時空荒神",
      bossTitle: "海陸雙龍合體・最終試煉",
      qCount: 20,
      pools: ["5-1", "5-2", "5-3", "6-1", "6-2", "6-3", "cross"],
      shields: [
        { triggerAtRatio: 0.65, type: "timeline", puzzleIndex: 1 },
        { triggerAtRatio: 0.30, type: "classify", puzzleIndex: 1 }
      ],
      unlockUlt: "ult_grand",
      dropEquip: null,
      unlockCodex: "codex_formosa",
      titleReward: "開臺段考大狀元",
      desc: "第5＋6課全範圍20題＋雙重破盾終局戰！"
    }
  ],

  ULTIMATES: [
    { id: "ult_default", name: "墨刃一閃", desc: "基礎水墨劍氣斬擊", style: "slash", color: "#3b82f6", unlockedByDefault: true },
    { id: "ult_babao", name: "八堡奔流斬", desc: "濁水溪怒濤傾瀉衝擊", style: "wave", color: "#0ea5e9" },
    { id: "ult_hangjiao", name: "行郊金算陣", desc: "銅錢與八卦金陣鎮壓", style: "gold", color: "#eab308" },
    { id: "ult_teastorm", name: "福爾摩沙茶嵐", desc: "翡翠茶葉劍氣風暴", style: "leaf", color: "#10b981" },
    { id: "ult_inkwave", name: "史筆斷浪斬", desc: "雙重赤金水墨斷浪極意", style: "dual", color: "#ef4444" },
    { id: "ult_jinshi", name: "開臺金榜・萬神護佑", desc: "進士金光與天雷破邪", style: "lightning", color: "#a855f7" },
    { id: "ult_holylight", name: "滬尾聖光・雙醫破瘴", desc: "十字聖光淨化一切妖霧", style: "holy", color: "#facc15" },
    { id: "ult_mountainsea", name: "後山遷徙・山海共鳴", desc: "山海長卷震盪衝擊波", style: "wave", color: "#14b8a6" },
    { id: "ult_harmony", name: "多元共融・史筆平亂", desc: "萬象墨龍掃蕩戰場", style: "dual", color: "#f97316" },
    { id: "ult_grand", name: "開臺狀元・萬象歸宗", desc: "全彩浮世繪最終奧義", style: "grand", color: "#fbbf24" }
  ],

  EQUIPMENT: [
    { id: "eq_land", name: "墾照護符", icon: "📜", desc: "最大愛心血量 +1 ❤️", effect: "maxHp" },
    { id: "eq_abacus", name: "行郊金算盤", icon: "🧮", desc: "連擊(Combo)傷害 +25%", effect: "comboDmg" },
    { id: "eq_scope", name: "洋行望遠鏡", icon: "🔭", desc: "每場「刪去法」道具 +1", effect: "extraElim" },
    { id: "eq_tea", name: "大稻埕茶壺", icon: "🍵", desc: "每場「飲茶回氣」次數 +1", effect: "extraHeal" },
    { id: "eq_edict", name: "進士金匾", icon: "🏮", desc: "每場「筆記偷看」次數 +1", effect: "extraHint" },
    { id: "eq_med", name: "滬尾醫藥箱", icon: "🩺", desc: "答錯時 35% 機率免扣血", effect: "dodgeDmg" },
    { id: "eq_jade", name: "番界和解玉", icon: "🟢", desc: "奧義氣力條累積速度 +40%", effect: "ultCharge" }
  ],

  TIMELINE_PUZZLES: [
    {
      title: "時空修復：第5課農商發展順序（由早到晚）",
      items: [
        { id: "a", text: "清廷指定臺南「鹿耳門」為唯一合法對渡正口（1684）", order: 1 },
        { id: "b", text: "施世榜在彰化興建「八堡圳」完工（1719）", order: 2 },
        { id: "c", text: "郭錫瑠在臺北興建「瑠公圳」完工（1760）", order: 3 },
        { id: "d", text: "英法聯軍後臺灣開港通商，茶與樟腦帶動大稻埕崛起（1860年代）", order: 4 }
      ]
    },
    {
      title: "時空修復：清代臺灣重大事件順序（由早到晚）",
      items: [
        { id: "a", text: "康熙末年「朱一貴事件」爆發（1721）", order: 1 },
        { id: "b", text: "乾隆年間「林爽文事件」，事後諸羅改名嘉義（1786）", order: 2 },
        { id: "c", text: "同治初年「戴潮春事件」與英商洋行進駐開港（1862）", order: 3 },
        { id: "d", text: "清廷推動開山撫番，花蓮爆發「大港口事件」（1877）", order: 4 }
      ]
    }
  ],

  CLASSIFY_PUZZLES: [
    {
      title: "史料鑑定：辨別「唐山祖」vs「開臺祖」",
      catA: "唐山祖",
      catB: "開臺祖",
      items: [
        { text: "祭祀對象為原鄉較顯赫的同姓遠祖", ans: "A" },
        { text: "成員一定具有血緣關係，以部分祖產作為公費", ans: "B" },
        { text: "成員不一定有血緣關係，多由同姓移民入股籌資", ans: "A" },
        { text: "反映移民定居日久、逐漸走向「在地化」", ans: "B" }
      ]
    },
    {
      title: "史料鑑定：辨別「開港前」vs「開港後」",
      catA: "開港前",
      catB: "開港後",
      items: [
        { text: "主要商業組織為「行郊」，出口稻米與蔗糖至中國大陸", ans: "A" },
        { text: "外商設立「洋行」，出口茶葉、蔗糖與樟腦至歐美", ans: "B" },
        { text: "長老教會馬偕、馬雅各來臺設醫院與新式學堂", ans: "B" },
        { text: "對渡正口依序為鹿耳門、鹿港、八里坌（一府二鹿三艋舺）", ans: "A" }
      ]
    }
  ],

  CODEX: [
    { id: "codex_water", name: "四大水圳圖誌", era: "清代5-1", text: "臺北瑠公圳（新店溪）、臺中猫霧捒圳（原漢合作）、彰化八堡圳（規模最大）、高雄曹公圳（官府興建）。" },
    { id: "codex_luermen", name: "鹿耳門正口", era: "清代5-2", text: "清初唯一指定與廈門對渡的「正港」，帶動府城商業繁榮，後因1823年曾文溪改道淤積成陸地。" },
    { id: "codex_lichunsheng", name: "臺灣茶業推手・李春生", era: "清代5-3", text: "精通英語，協助英商陶德引進茶種、在大稻埕推動福爾摩沙烏龍茶外銷紐約，成為一代富商。" },
    { id: "codex_dadaocheng", name: "大稻埕茶街", era: "清代5-3", text: "開港後取代艋舺成為北臺灣茶葉加工與集散重鎮，茶香與洋行見證臺灣經濟重心北移。" },
    { id: "codex_zhengyongxi", name: "開臺進士・鄭用錫", era: "清代6-1", text: "道光年間考中進士，新竹建有「進士第」，曾作《勸和論》呼籲閩粵漳泉化解分類械鬥。" },
    { id: "codex_mackay", name: "黑鬚番・馬偕", era: "清代6-2", text: "加拿大長老教會傳教士，在北臺灣淡水設滬尾偕醫館、免費拔牙，創辦牛津學堂與淡水女學堂。" },
    { id: "codex_maxwell", name: "南臺仁醫・馬雅各", era: "清代6-2", text: "英國蘇格蘭長老教會醫師，1865年在臺南創辦全臺第一間西醫「看西街醫館」（今新樓醫院前身）。" },
    { id: "codex_cepo", name: "大港口事件 (Cepo')", era: "清代6-3", text: "1877年清廷推行「開山撫番」強開東部道路，引發花蓮阿美族反抗並遭清軍鎮壓，成為山海悲歌。" },
    { id: "codex_formosa", name: "福爾摩沙全史卷", era: "清代總覽", text: "從移墾水圳、兩岸行郊到開港茶腦、西醫新學與原漢變遷，你已完整掌握清代臺灣的百年風華！" }
  ],

  STUDY_NOTES: {
    "5-1": `
      <table class="study-table">
        <tr><th>水圳名稱</th><th>地點／溪流</th><th>開創者與特色</th></tr>
        <tr><td><b>八堡圳</b></td><td>彰化／濁水溪</td><td>施世榜（康熙，清代規模最大）</td></tr>
        <tr><td><b>猫霧捒圳</b></td><td>臺中／大甲溪</td><td>張達京（雍正，<b>原漢合作</b>）</td></tr>
        <tr><td><b>瑠公圳</b></td><td>臺北／新店溪</td><td>郭錫瑠父子（乾隆，灌溉臺北盆地）</td></tr>
        <tr><td><b>曹公圳</b></td><td>高雄／高屏溪</td><td>鳳山知縣曹謹（道光，<b>官府主導</b>）</td></tr>
      </table>
      <p style="font-size:0.82rem;margin:0;">• <b>拓墾方式</b>：以民間<b>合資</b>為主（如金廣福墾號），開墾無主地須向官府申請「墾照」，或向原住民承租。</p>
    `,
    "5-2": `
      <table class="study-table">
        <tr><th>項目</th><th>重點整理</th></tr>
        <tr><td><b>對渡正口</b></td><td>康熙初僅開<b>鹿耳門</b>（對廈門）→ 乾隆後陸續開<b>鹿港、八里坌</b>。</td></tr>
        <tr><td><b>三大港市</b></td><td><b>一府（臺南）二鹿（鹿港）三艋舺（萬華）</b>，反映由南向北開發。</td></tr>
        <tr><td><b>兩岸分工</b></td><td>臺灣出口<b>稻米、蔗糖</b>；進口中國大陸<b>紡織品、藥材</b>日用品。</td></tr>
        <tr><td><b>行郊組織</b></td><td>維護利益、避免惡性競爭。分<b>貿易地（泉郊、廈郊）</b>與<b>商品（糖郊、布郊、米郊）</b>。</td></tr>
      </table>
    `,
    "5-3": `
      <table class="study-table">
        <tr><th>項目</th><th>重點整理</th></tr>
        <tr><td><b>開港背景</b></td><td><b>英法聯軍</b>戰敗，開放北：<b>淡水、雞籠</b>；南：<b>安平、打狗</b>。</td></tr>
        <tr><td><b>出口三寶</b></td><td>①<b>茶葉</b>（最大宗，北部→大稻埕→淡水）②<b>蔗糖</b>（最悠久，南部→安平/打狗）③<b>樟腦</b>（中北部山區，曾居世界第一）。</td></tr>
        <tr><td><b>進口大宗</b></td><td><b>鴉片</b>、紡織品（1875年後臺灣長期呈現<b>出超</b>）。</td></tr>
        <tr><td><b>影響</b></td><td>外商設<b>洋行</b>取代行郊；茶與樟腦帶動<b>經濟重心北移</b>與近山市鎮興起。</td></tr>
      </table>
    `,
    "6-1": `
      <table class="study-table">
        <tr><th>主題</th><th>重點整理</th></tr>
        <tr><td><b>械鬥 vs 民變</b></td><td><b>械鬥</b>＝民眾打群架（爭地/水/商利，如閩粵、漳泉、頂下郊拼，建<b>隘門</b>防禦）。<br><b>民變</b>＝官逼民反（朱一貴→林爽文[最大/改嘉義]→戴潮春[最久]）。</td></tr>
        <tr><td><b>宗教信仰</b></td><td>原鄉：漳州<b>開漳聖王</b>、潮州<b>三山國王</b>；共同：<b>媽祖、王爺、土地公</b>；孤魂：<b>有應公廟</b>。</td></tr>
        <tr><td><b>宗族與文教</b></td><td><b>唐山祖</b>（無血緣、同姓入股）→ <b>開臺祖</b>（有血緣、留祖產、在地化）。經濟穩定後科舉興盛（開臺進士<b>鄭用錫</b>）。</td></tr>
      </table>
    `,
    "6-2": `
      <table class="study-table">
        <tr><th>傳教士</th><th>地區／國籍</th><th>核心貢獻（皆屬基督教長老教會）</th></tr>
        <tr><td><b>馬雅各</b></td><td>臺灣南部／英國</td><td>1865年臺南設<b>看西街醫館</b>（全臺第一間西醫，今<b>新樓醫院</b>）、太平境教會。</td></tr>
        <tr><td><b>馬偕</b></td><td>臺灣北部／加拿大</td><td>1872年淡水設<b>滬尾偕醫館</b>、免費拔牙，創<b>理學堂大書院（牛津學堂）</b>與<b>淡水女學堂</b>（首間女校）。</td></tr>
      </table>
    `,
    "6-3": `
      <table class="study-table">
        <tr><th>族群</th><th>清代變遷重點</th></tr>
        <tr><td><b>平埔族群</b></td><td>學習水田稻作、清廷賜漢姓（如潘姓）加速漢化；不敵漢人越界侵墾，19世紀<b>由西向東</b>遷往<b>蘭陽、埔里盆地、花蓮、臺東</b>；開港後部分改信基督教。</td></tr>
        <tr><td><b>山地原住民</b></td><td>1874年牡丹社事件後清廷廢番界改推<b>「開山撫番」</b>，原漢衝突劇烈，1877年花蓮爆發阿美族<b>大港口事件</b>。</td></tr>
      </table>
    `
  }
};
