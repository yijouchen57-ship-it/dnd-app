import { useState, useRef, useEffect } from "react";

const G = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  :root{--gold:#c9973a;--gold-light:#e8b84b;--gold-dim:#7a5a1e;--text-main:#e8dcc8;--text-dim:#a08860;--border:#4a3510;--hp-red:#c83030;--mp-blue:#3060c8}
  html,body,#root{height:100%;width:100%;overflow:hidden}
  body{background:#1a1208;font-family:'Crimson Text',Georgia,serif;color:var(--text-main)}
  .cinzel{font-family:'Cinzel',serif}
  ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-thumb{background:var(--gold-dim);border-radius:3px}
  @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes diceRoll{0%{transform:rotate(0deg) scale(1)}30%{transform:rotate(200deg) scale(1.4)}60%{transform:rotate(520deg) scale(0.9)}100%{transform:rotate(720deg) scale(1)}}
  @keyframes glow{0%,100%{box-shadow:0 0 6px rgba(201,151,58,0.3)}50%{box-shadow:0 0 18px rgba(201,151,58,0.7)}}
  @keyframes toastIn{0%{opacity:0;transform:translateY(-16px) scale(0.9)}15%{opacity:1;transform:translateY(0) scale(1)}80%{opacity:1}100%{opacity:0}}
  @keyframes flicker{0%,100%{opacity:1}50%{opacity:0.6}}
  @keyframes magicPulse{0%,100%{text-shadow:0 0 6px #7a45c8}50%{text-shadow:0 0 16px #b070ff}}
  @keyframes mapSlideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
  @keyframes tabGlow{0%,100%{box-shadow:-2px 0 10px rgba(201,151,58,0.15)}50%{box-shadow:-2px 0 18px rgba(201,151,58,0.4)}}
  @keyframes turnPulse{0%,100%{box-shadow:0 0 0 0 rgba(201,151,58,0)}50%{box-shadow:0 0 0 4px rgba(201,151,58,0.4)}}
  input[type=range]{-webkit-appearance:none;width:100%;height:4px;border-radius:2px;background:rgba(255,255,255,0.1);outline:none}
  input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:var(--gold);cursor:pointer}
`;

// ─── THEMES ───────────────────────────────────────────────────────────────────
const THEMES = [
  { id:"fantasy", name:"奇幻王國", icon:"🏰", color:"#8a6030",
    desc:"古老王國、龍與騎士，尋找失落的神器。",
    intro:`黑暗籠罩大陸已有百年，傳說中的龍王冠在一場大戰後神秘消失，至今下落不明。\n\n🏚️ 夜幕低垂，你站在一個小鎮的石板路上。空氣中混著柴火煙氣與潮濕泥土的氣味，遠處的酒館「破盾館」透出橘黃燈火，傳來嘈雜歌聲。一個醉漢踉蹌地撞上你，低聲說了句：「小心那些穿黑袍的人...」便跌進了暗巷。\n\n你要怎麼做？`,
    dmStyle:"經典奇幻冒險，充滿騎士、魔法與龍的氣息。場景宏大，善惡分明。" },
  { id:"pirate", name:"海盜冒險", icon:"🌊", color:"#205070",
    desc:"七海橫行，尋找傳說中的幽靈寶藏。",
    intro:`🌊 海風鹹腥，你站在一座混亂的港口城市碼頭上。遠處有一艘掛著骷髏旗的船剛剛靠岸，水手們竊竊私語，說那艘船的船長帶回了一張通往幽靈島的地圖。\n\n碼頭的告示板上貼著懸賞令——有人要找一批能幹的人手，報酬是整艘船的財寶。\n\n你打算怎麼做？`,
    dmStyle:"海盜冒險風格，充滿海洋、寶藏、背叛與榮耀。語氣豪邁，充滿航海術語。" },
  { id:"cthulhu", name:"克蘇魯恐怖", icon:"🌑", color:"#302040",
    desc:"不可名狀的古神甦醒，理智瀕臨崩潰邊緣。",
    intro:`🌑 1920年代，暴風雨後的港口小鎮一片死寂。你是一名調查員，接到委託前來調查連續失蹤事件。當地居民眼神空洞，不願多說，牆上的塗鴉是你看不懂的符文。\n\n旅館老闆用顫抖的手遞給你房間鑰匙，低聲說：「夜裡不要去看窗外。」\n\n你要怎麼做？`,
    dmStyle:"克蘇魯恐怖風格，氣氛壓抑神秘，著重心理恐懼與未知感。適時讓角色理智值動搖。" },
  { id:"steampunk", name:"蒸汽龐克", icon:"⚙️", color:"#704020",
    desc:"蒸汽機器與魔法並存的工業帝國，革命正在醞釀。",
    intro:`⚙️ 帝都的天空永遠籠罩在蒸汽與煤煙之中。你站在下城區的鐵路站臺，齒輪轟鳴聲震耳欲聾。一個戴著護目鏡的女孩悄悄塞給你一個信封，上面只寫著：「帝國在說謊。今晚，第七號倉庫。」\n\n警察機甲正在不遠處巡邏。\n\n你打算怎麼做？`,
    dmStyle:"蒸汽龐克風格，科技與魔法混合，充滿政治陰謀與革命氣息。強調機械裝置與社會矛盾。" },
  { id:"elfforest", name:"精靈森林", icon:"🌲", color:"#305040",
    desc:"千年古樹深處，精靈王國面臨滅絕的危機。",
    intro:`🌲 你在一片古老的銀色森林中甦醒，腳下的苔蘚發出柔和的光。一隻白色的鹿站在你面前，然後轉身跑入深處。遠方傳來精靈戰鼓的聲音——邊境又遭到了黑霧侵蝕。\n\n一名精靈衛兵出現在你面前，嚴肅地說：「陌生人，你為何出現在聖地之中？」\n\n你要怎麼做？`,
    dmStyle:"精靈森林奇幻風格，詩意唯美，著重自然魔法與古老智慧。語氣優雅，充滿神秘感。" },
  { id:"demon_contract", name:"與惡魔的契約", icon:"😈", color:"#6b1a6b",
    desc:"一個不小心，你召喚了沉睡千年的惡魔。他以自由換取三個願望——但誰先動心，誰就輸了。",
    intro:`🕯️ 燭火在古老的召喚陣中搖曳熄滅，空氣凝固成黑色的煙霧。\n\n一道聲音從黑暗中傳來，低沉而慵懶：「有意思。一個凡人，獨自在深夜召喚我。」\n\n他緩緩現身——黑色長髮，腰間佩劍，眼底有千年的疲倦，和一絲看穿一切的笑意。\n\n「說吧，你想要什麼？三個願望，以你的靈魂為代價——」他停頓，眼神掃過你，「或者，也可以談別的條件。」\n\n你要怎麼回應？`,
    dmStyle:"黑暗浪漫風格，惡魔男主外冷內熱、傲嬌反差。戰鬥場面緊張刺激，每場戰鬥後都有情感推進機會。CHA值影響惡魔的態度變化。骰子高點時惡魔展現意想不到的溫柔；低點時劇情出現波折與誤解。適時安排「被迫共同作戰」「他受傷你必須照顧」「誤會解開後的沉默」等橋段。語氣帶點輕薄挑釁，但讓玩家感受到他在乎。" },
  { id:"fate_bond", name:"命運羈絆", icon:"🔱", color:"#7a3a1a",
    desc:"正派之後與魔教少主，一場相遇打亂了所有既定的命運。刀光劍影裡，誰先動了心？",
    intro:`🏯 青山隱隱，江湖路遠。\n\n你是正道名門「天玄宗」嫡傳弟子，自幼習劍，師父臨終前留下一句話：「魔教之人，見之必誅。」\n\n今日下山執行門派任務，追查魔教在此地布下的陣法。夜雨打濕了石板路，你循著線索來到一座廢棄古廟——\n\n裡頭已有人在。\n\n他背對著你，一身玄色長衫，負手而立，似乎早就知道你會來。回頭的瞬間，月光落在他臉上，年輕，清冷，眼底有你看不懂的東西。\n\n「天玄宗的人。」他開口，語氣平靜得像在說天氣，「來得正好——我正需要一個幫手。」\n\n你握緊劍柄。你要怎麼做？`,
    dmStyle:"仙劍奇俠傳式古風虐戀，融合《仙劍一》的命運交錯、《古劍奇譚》的家國情仇、《琅琊榜》的謀局深情。世界觀是武俠仙俠融合，有門派恩怨、魔道秘辛、上古預言等宏大背景，愛情在其中是命中注定卻又身不由己。劍招要有古典詩意的名字（如「霜落驚鴻」「問天一劍」「碎月斬」）；戰鬥場面緊張俐落，以動作描寫帶出人物性格。情感推進含蓄克制，「他沉默了一瞬」勝過千言萬語。骰子高點時安排命運交疊的溫情瞬間（替你擋劍、在你昏迷時守了一夜、說出一句不該說的話）；低點時門派壓力、師門命令、舊日傷痛、被迫對立等障礙登場。NPC各有立場——師兄師姐憂心勸阻，魔教舊部虎視眈眈，中立江湖人袖手旁觀。語言有古風韻味但不晦澀，情感濃烈但點到為止。" },
];

// ─── SKILL DETAILS ────────────────────────────────────────────────────────────
const SKILL_DETAILS = {
  "重擊":      {icon:"⚔️",how:"近戰攻擊時宣告使用，擲D20+STR修正，DC12以上造成雙倍傷害",trigger:"每回合可用1次",cd:"使用後需休息回復"},
  "格擋":      {icon:"🛡️",how:"敵人攻擊前宣告，消耗1 MP，該次傷害減少一半",trigger:"被攻擊時反應觸發",cd:"無冷卻"},
  "戰吼":      {icon:"📣",how:"對所有隊友宣告，接下來1輪所有行動DC降低2點",trigger:"主動宣告使用",cd:"戰鬥中每場1次"},
  "火球術":    {icon:"🔥",how:"消耗5 MP，擲D20+INT，命中範圍內所有敵人受到火焰傷害",trigger:"宣告目標位置後施放",cd:"每場戰鬥可用3次"},
  "魔法飛彈":  {icon:"✨",how:"消耗2 MP，自動命中單一目標，造成固定魔法傷害",trigger:"無需擲骰，自動命中",cd:"無冷卻，隨時可用"},
  "瞬間移位":  {icon:"🌀",how:"消耗4 MP，瞬間移動到視線內任一位置，不觸發攻擊機會",trigger:"主動宣告目標位置",cd:"每場戰鬥3次"},
  "精準射擊":  {icon:"🎯",how:"全神貫注瞄準，擲D20+DEX，DC15以上造成穿透傷害無視護甲",trigger:"靜止不動一整輪後使用",cd:"需靜止準備1輪"},
  "追蹤術":    {icon:"🐾",how:"感知環境中的足跡與氣味，擲D20+WIS，得知目標的位置與數量",trigger:"進入新區域時或主動搜索",cd:"每小時可用1次"},
  "動物同伴":  {icon:"🐺",how:"召喚一隻野生動物協助戰鬥或探索，動物有自己的HP與行動",trigger:"主動宣告召喚",cd:"同伴陣亡後需1天恢復"},
  "偷襲":      {icon:"🗡️",how:"在目標未察覺或側後方攻擊，造成3倍傷害，需先成功隱身",trigger:"隱身狀態下或目標分心時",cd:"打破隱身後需重新隱身"},
  "開鎖":      {icon:"🗝️",how:"使用工具擲D20+DEX，DC視鎖的複雜度，成功則開啟鎖定裝置",trigger:"面對鎖定裝置時主動使用",cd:"無冷卻"},
  "隱身":      {icon:"👻",how:"消耗2 MP進入隱形狀態，擲D20+DEX對抗目標的感知，成功則完全隱身",trigger:"主動宣告進入陰影或施展隱身",cd:"移動或攻擊後解除"},
  "神聖光芒":  {icon:"☀️",how:"消耗4 MP，對不死生物造成神聖傷害，對隊友則可治療5 HP",trigger:"宣告目標類型（攻擊/治癒）後施放",cd:"每場戰鬥5次"},
  "治癒術":    {icon:"💚",how:"消耗3 MP，觸碰目標後恢復其10 HP，擲D20+WIS，高於15可多回復5 HP",trigger:"觸碰目標後宣告使用",cd:"無冷卻，隨時可用"},
  "驅邪":      {icon:"✝️",how:"消耗5 MP，對邪惡生物或不死生物造成強制驅退，DC15以下的生物直接逃跑",trigger:"面對邪惡或不死生物時宣告",cd:"每天可用2次"},
  "神聖打擊":  {icon:"⚡",how:"近戰攻擊附加神聖能量，消耗2 MP，傷害+1D6神聖傷害",trigger:"普通攻擊時疊加使用",cd:"無冷卻"},
  "聖光護盾":  {icon:"🛡️",how:"消耗4 MP，為自己或隊友創造神聖護盾，吸收下一次攻擊的全部傷害",trigger:"主動宣告保護對象",cd:"護盾碎裂後需休息恢復"},
  "討伐邪惡":  {icon:"⚔️",how:"對邪惡陣營目標傷害加倍，擲D20+CHA宣告討伐，成功則進入討伐狀態持續3輪",trigger:"宣告目標為邪惡後激活",cd:"每場戰鬥1次"},
  "狂暴衝鋒":  {icon:"💥",how:"進入狂暴狀態，STR+4且受到傷害減半，但無法使用技能或法術，持續3輪",trigger:"戰鬥開始時或HP低於1/3時自動觸發",cd:"狂暴結束後疲勞2輪"},
  "無懼之軀":  {icon:"🦾",how:"消耗3 MP，無視所有恐懼與魅惑效果，且該輪HP不會降至0以下",trigger:"被恐懼效果作用時反應觸發，或主動宣告",cd:"每場戰鬥2次"},
  "戰吼壓制":  {icon:"😤",how:"發出震懾性戰吼，擲D20+STR，成功讓所有敵人在下一輪行動時-2懲罰",trigger:"宣告使用後對所有在場敵人生效",cd:"每場戰鬥2次"},
  "激勵歌謠":  {icon:"🎵",how:"演奏樂器或歌唱，消耗2 MP，所有隊友下一輪擲骰+2加成，持續2輪",trigger:"主動宣告演奏，需要1輪準備",cd:"每場戰鬥3次"},
  "迷惑旋律":  {icon:"🎶",how:"消耗4 MP，擲D20+CHA對抗目標WIS，成功使目標1輪內無法攻擊並視你為友方",trigger:"宣告目標後演奏特定旋律",cd:"每場戰鬥2次"},
  "萬能技藝":  {icon:"🎭",how:"模仿任何技能的效果，但骰子結果-2，消耗的資源同原技能",trigger:"宣告要模仿的技能後使用",cd:"每場戰鬥1次"},
  "野性形態":  {icon:"🐻",how:"消耗5 MP，變形為野獸（狼、熊或老鷹），獲得對應動物的屬性與能力，持續5輪",trigger:"主動宣告變形，需完整一輪行動",cd:"每天可用2次"},
  "自然呼喚":  {icon:"🌿",how:"呼喚自然之力，天氣、植物或動物依你的意志行動，擲D20+WIS判定效果強度",trigger:"在戶外或自然環境中宣告",cd:"每個場景1次"},
  "大地治癒":  {icon:"🌱",how:"消耗4 MP，接觸大地後恢復自己或目標15 HP，在野外效果加倍",trigger:"必須接觸地面或自然物質時使用",cd:"每場戰鬥2次"},
  "血脈爆發":  {icon:"🌀",how:"釋放體內魔力，消耗6 MP，造成大範圍元素傷害，具體元素取決於龍族血統",trigger:"宣告爆發並選擇元素類型",cd:"每場戰鬥1次，消耗大量魔力"},
  "元素塑形":  {icon:"🔮",how:"消耗3 MP，改變即將施放法術的形狀或元素類型，不增加傷害但增加靈活性",trigger:"在施放其他法術時疊加使用",cd:"無冷卻，可隨時修改法術"},
  "魔力激盪":  {icon:"⚡",how:"消耗2 MP，下一個法術的傷害或效果+50%，但施放後自身-5 HP（魔力反噬）",trigger:"施放法術前宣告激盪",cd:"每場戰鬥3次"},
  "氣功打擊":  {icon:"👊",how:"消耗2 MP，攻擊附加氣功能量，造成穿透護甲的純粹傷害，並可能打斷目標施法",trigger:"近戰攻擊命中後疊加使用",cd:"無冷卻"},
  "飛簷走壁":  {icon:"🏃",how:"在垂直表面或困難地形自由移動，擲D20+DEX，成功則完全無視地形限制1輪",trigger:"遇到無法通過的地形時主動宣告",cd:"無冷卻"},
  "靜心感知":  {icon:"🧘",how:"冥想感知周圍30英尺內所有生命體，擲D20+WIS，揭示隱藏的敵人與陷阱",trigger:"宣告進入冥想狀態，需靜止1輪",cd:"每個地點1次"},
  "召喚亡靈":  {icon:"💀",how:"消耗6 MP，從最近死去的生物中召喚亡靈戰士，亡靈擁有原生物50%的能力",trigger:"有屍體存在的場合宣告召喚",cd:"可同時維持最多2個亡靈"},
  "死亡凝視":  {icon:"👁️",how:"消耗4 MP，凝視目標雙眼，擲D20+INT，DC15以下目標陷入恐懼，DC10以下麻痺1輪",trigger:"與目標眼神接觸時宣告使用",cd:"每場戰鬥3次"},
  "靈魂汲取":  {icon:"🖤",how:"敵人死亡時宣告汲取，回復5 MP並獲得目標記憶碎片，可能包含重要情報",trigger:"擊敗敵人後立即宣告",cd:"每場戰鬥3次"},
  "投擲藥劑":  {icon:"🧪",how:"消耗1個藥劑，擲D20+DEX命中目標，依藥劑種類產生不同效果（火焰/毒素/治癒）",trigger:"宣告藥劑類型和目標後投擲",cd:"受限於背包中的藥劑數量"},
  "爆炸物製造":{icon:"💣",how:"休息時消耗材料製造炸彈，戰鬥中投擲擲D20+INT，命中後造成範圍傷害",trigger:"非戰鬥時製造，戰鬥中使用",cd:"每次休息可製造2個"},
  "奇藥調配":  {icon:"⚗️",how:"消耗2 MP即時調配特殊藥劑，擲D20+INT，成功則創造出具有特定效果的藥水",trigger:"宣告要調配的效果後花費1輪行動",cd:"每場戰鬥2次"},
};

// ─── RACES ────────────────────────────────────────────────────────────────────
const RACES = [
  {id:"human",name:"人類",icon:"👤",bonus:{STR:1,DEX:1,CON:1,INT:1,WIS:1,CHA:1},hpBonus:0,trait:"全能適應",traitDesc:"所有屬性各+1，無明顯弱點，適合任何職業",color:"#8a8060",lore:"大陸上最多元的種族，強烈的意志力讓他們能適應任何環境。"},
  {id:"elf",name:"精靈",icon:"🧝",bonus:{STR:0,DEX:3,CON:0,INT:0,WIS:2,CHA:1},hpBonus:-2,trait:"林間靈視",traitDesc:"DEX+3, WIS+2, CHA+1，擅長遠程與法術，但體質較弱",color:"#5a9060",lore:"千年古木的守護者，動作如風，感知如林中飛鳥，與自然融為一體。"},
  {id:"dwarf",name:"矮人",icon:"⛏️",bonus:{STR:2,DEX:-1,CON:4,INT:0,WIS:1,CHA:0},hpBonus:6,trait:"鐵石之軀",traitDesc:"CON+4, STR+2, WIS+1, DEX-1，HP+6，生命力超強",color:"#8a6030",lore:"深山鍛造者，皮膚如岩石，意志如鋼鐵，從不向任何壓力低頭。"},
  {id:"halfling",name:"半身人",icon:"🍄",bonus:{STR:-1,DEX:3,CON:0,INT:0,WIS:0,CHA:3},hpBonus:0,trait:"幸運之足",traitDesc:"DEX+3, CHA+3, STR-1，每局可重擲一次骰子",color:"#9a7840",lore:"腳底生毛的矮小旅行者，看似平凡卻天生幸運，危機關頭總能化險為夷。"},
  {id:"dragonborn",name:"龍裔",icon:"🐲",bonus:{STR:3,DEX:0,CON:1,INT:0,WIS:0,CHA:3},hpBonus:8,trait:"龍之血脈",traitDesc:"STR+3, CHA+3, CON+1, HP+8，自帶龍息武器",color:"#c04020",lore:"遠古龍族的後裔，體內流著炎火之血，每次呼吸都帶著毀滅的氣息。"},
  {id:"tiefling",name:"惡魔裔",icon:"😈",bonus:{STR:0,DEX:1,CON:0,INT:2,WIS:0,CHA:3},hpBonus:0,trait:"地獄契約",traitDesc:"CHA+3, INT+2, DEX+1，暗黑魔法抗性+30%",color:"#802060",lore:"地獄血脈讓他們揹負詛咒，卻也賦予了常人難以企及的神秘魅力與暗黑力量。"},
  {id:"orc",name:"半獸人",icon:"👹",bonus:{STR:4,DEX:-1,CON:3,INT:-2,WIS:0,CHA:-1},hpBonus:10,trait:"狂暴之力",traitDesc:"STR+4, CON+3, HP+10，低血量時攻擊力大增",color:"#507030",lore:"草原上的戰鬥民族，外表粗獷但內心有著自己的榮耀準則，戰場上令人膽寒。"},
  {id:"darkelf",name:"黑暗精靈",icon:"🌑",bonus:{STR:0,DEX:3,CON:0,INT:3,WIS:1,CHA:0},hpBonus:0,trait:"暗夜視者",traitDesc:"DEX+3, INT+3, WIS+1，完美黑暗視覺，擅長潛行",color:"#504070",lore:"被地面精靈放逐至地下世界，在黑暗中磨礪出無與倫比的感知與機敏。"},
];

// ─── CLASSES ──────────────────────────────────────────────────────────────────
const CLASS_POOL = [
  {id:1,name:"戰士",class:"Fighter",icon:"⚔️",color:"#c04030",desc:"鋼鐵意志與無懈可擊的劍術，戰場上的不敗傳說。",stats:{STR:16,DEX:12,CON:14,INT:10,WIS:11,CHA:10},hp:30,maxHp:30,mp:10,maxMp:10,skills:["重擊","格擋","戰吼"],inventory:[{name:"長劍",icon:"🗡️",desc:"精良鐵製長劍"},{name:"鐵盾",icon:"🛡️",desc:"厚重圓盾"},{name:"治療藥水 x2",icon:"🧪",desc:"回復 10 HP"}]},
  {id:2,name:"法師",class:"Wizard",icon:"🔮",color:"#5040c0",desc:"操控奧術之力，將宇宙的奧秘化為毀滅性魔法。",stats:{STR:8,DEX:14,CON:10,INT:18,WIS:13,CHA:12},hp:16,maxHp:16,mp:30,maxMp:30,skills:["火球術","魔法飛彈","瞬間移位"],inventory:[{name:"法杖",icon:"🪄",desc:"魔力共鳴法杖"},{name:"魔法書",icon:"📖",desc:"記載古老咒語"},{name:"法力藥水 x2",icon:"💙",desc:"回復 10 MP"}]},
  {id:3,name:"遊俠",class:"Ranger",icon:"🏹",color:"#407030",desc:"荒野的守護者，弓箭與獸性直覺合而為一。",stats:{STR:13,DEX:17,CON:13,INT:12,WIS:15,CHA:11},hp:22,maxHp:22,mp:18,maxMp:18,skills:["精準射擊","追蹤術","動物同伴"],inventory:[{name:"長弓",icon:"🏹",desc:"精工獵弓"},{name:"短劍",icon:"🗡️",desc:"近戰備用"},{name:"箭矢 x20",icon:"📍",desc:"鐵頭箭矢"}]},
  {id:4,name:"盜賊",class:"Rogue",icon:"🗝️",color:"#606060",desc:"暗影中的幽靈，沒有鎖能困住她，沒有秘密能躲過她。",stats:{STR:10,DEX:18,CON:11,INT:14,WIS:12,CHA:15},hp:18,maxHp:18,mp:12,maxMp:12,skills:["偷襲","開鎖","隱身"],inventory:[{name:"匕首 x2",icon:"🔪",desc:"輕巧投擲匕首"},{name:"開鎖工具",icon:"🗝️",desc:"精密機械工具"},{name:"煙霧彈 x3",icon:"💨",desc:"製造逃脫機會"}]},
  {id:5,name:"牧師",class:"Cleric",icon:"✨",color:"#b09020",desc:"神明的使者，以神聖之光治癒盟友、驅逐黑暗。",stats:{STR:14,DEX:10,CON:13,INT:12,WIS:17,CHA:14},hp:24,maxHp:24,mp:25,maxMp:25,skills:["神聖光芒","治癒術","驅邪"],inventory:[{name:"聖杖",icon:"✝️",desc:"聖光注入法杖"},{name:"聖典",icon:"📜",desc:"神明教義典籍"},{name:"神聖水 x3",icon:"💧",desc:"驅除不死生物"}]},
  {id:6,name:"聖騎士",class:"Paladin",icon:"🛡️",color:"#c0a030",desc:"神聖誓約束縛的鐵甲勇士，以信仰為盾、正義為劍。",stats:{STR:16,DEX:10,CON:14,INT:11,WIS:14,CHA:15},hp:28,maxHp:28,mp:18,maxMp:18,skills:["神聖打擊","聖光護盾","討伐邪惡"],inventory:[{name:"聖劍",icon:"⚔️",desc:"神力祝福長劍"},{name:"聖甲",icon:"🛡️",desc:"閃耀板甲"},{name:"治療藥水 x3",icon:"🧪",desc:"回復 10 HP"}]},
  {id:7,name:"野蠻人",class:"Barbarian",icon:"🪓",color:"#903010",desc:"草原之子，憤怒是他最強大的武器，恐懼從不存在。",stats:{STR:18,DEX:12,CON:17,INT:8,WIS:10,CHA:9},hp:36,maxHp:36,mp:6,maxMp:6,skills:["狂暴衝鋒","無懼之軀","戰吼壓制"],inventory:[{name:"巨斧",icon:"🪓",desc:"破甲重型巨斧"},{name:"獸皮甲",icon:"🦌",desc:"輕便皮革護甲"},{name:"戰鬥藥劑",icon:"💊",desc:"激活狂暴狀態"}]},
  {id:8,name:"吟遊詩人",class:"Bard",icon:"🎶",color:"#c060a0",desc:"詩歌與音樂是他的魔法，每個字都能改變命運。",stats:{STR:10,DEX:14,CON:12,INT:14,WIS:12,CHA:18},hp:18,maxHp:18,mp:22,maxMp:22,skills:["激勵歌謠","迷惑旋律","萬能技藝"],inventory:[{name:"魔法琴",icon:"🎸",desc:"奧術共鳴樂器"},{name:"詩集",icon:"📕",desc:"收藏無數傳說"},{name:"迷幻藥水",icon:"🍵",desc:"令目標混亂"}]},
  {id:9,name:"德魯伊",class:"Druid",icon:"🌿",color:"#407050",desc:"自然的化身，能呼喚風雨、召喚野獸、變化成任何生物。",stats:{STR:11,DEX:13,CON:13,INT:14,WIS:18,CHA:12},hp:20,maxHp:20,mp:28,maxMp:28,skills:["野性形態","自然呼喚","大地治癒"],inventory:[{name:"木質法杖",icon:"🌳",desc:"古老橡木杖"},{name:"草藥包",icon:"🌿",desc:"多種天然藥草"},{name:"動物圖騰",icon:"🐺",desc:"召喚野狼同伴"}]},
  {id:10,name:"術士",class:"Sorcerer",icon:"🌀",color:"#7030c0",desc:"天生的魔力血脈，不需學習，魔法從骨子裡流淌而出。",stats:{STR:8,DEX:14,CON:12,INT:14,WIS:11,CHA:18},hp:14,maxHp:14,mp:34,maxMp:34,skills:["血脈爆發","元素塑形","魔力激盪"],inventory:[{name:"龍晶法球",icon:"🔮",desc:"凝聚龍脈能量"},{name:"魔力焦點",icon:"💎",desc:"增幅咒術威力"},{name:"秘法卷軸 x2",icon:"📜",desc:"備用強力法術"}]},
  {id:11,name:"武僧",class:"Monk",icon:"🥋",color:"#806040",desc:"以肉身為武器，精神與肉體達到完美平衡的修行者。",stats:{STR:14,DEX:17,CON:13,INT:12,WIS:16,CHA:10},hp:20,maxHp:20,mp:20,maxMp:20,skills:["氣功打擊","飛簷走壁","靜心感知"],inventory:[{name:"木製武器",icon:"🥢",desc:"輕型雙截棍"},{name:"禪定珠",icon:"📿",desc:"提升精神力量"},{name:"草藥膏 x3",icon:"🏺",desc:"快速恢復HP"}]},
  {id:12,name:"死靈法師",class:"Necromancer",icon:"💀",color:"#405060",desc:"死亡的統治者，以骸骨為軍，以亡靈為盾，令生者膽寒。",stats:{STR:8,DEX:12,CON:11,INT:18,WIS:14,CHA:10},hp:14,maxHp:14,mp:32,maxMp:32,skills:["召喚亡靈","死亡凝視","靈魂汲取"],inventory:[{name:"死靈法典",icon:"📖",desc:"記載亡者之語"},{name:"骷髏法杖",icon:"🦴",desc:"強化亡靈力量"},{name:"黑暗藥劑 x2",icon:"🖤",desc:"恢復 MP"}]},
  {id:13,name:"煉金術士",class:"Alchemist",icon:"⚗️",color:"#809040",desc:"科學與魔法的邊界行者，以藥劑和爆炸物改變戰局。",stats:{STR:10,DEX:14,CON:12,INT:17,WIS:13,CHA:11},hp:16,maxHp:16,mp:20,maxMp:20,skills:["投擲藥劑","爆炸物製造","奇藥調配"],inventory:[{name:"投擲火瓶 x3",icon:"🔥",desc:"範圍火焰傷害"},{name:"實驗工具",icon:"🔬",desc:"製造各種藥劑"},{name:"萬能溶劑",icon:"⚗️",desc:"腐蝕任何物質"}]},
];

const SKILL_POOL_LIST = Object.keys(SKILL_DETAILS);
const CUSTOM_ICONS = ["🐉","⚡","🌙","🔥","❄️","🌊","🌪️","☠️","🦅","🐺","🦁","🌹","⭐","🎭","🗡️","🔱","🌀","💫","🏹","🛡️"];
const DICE = [{sides:4,label:"D4",color:"#9b59b6"},{sides:6,label:"D6",color:"#2980b9"},{sides:8,label:"D8",color:"#16a085"},{sides:10,label:"D10",color:"#d35400"},{sides:12,label:"D12",color:"#c0392b"},{sides:20,label:"D20",color:"#c9973a"},{sides:100,label:"D100",color:"#7f8c8d"}];
const XP_PER_LEVEL = 300;
const SAVE_KEY = "dnd_savegame_v2";

// ─── SAVE/LOAD ────────────────────────────────────────────────────────────────
function saveGame(s){try{localStorage.setItem(SAVE_KEY,JSON.stringify({...s,savedAt:Date.now()}));}catch(e){}}
function loadGame(){try{const s=localStorage.getItem(SAVE_KEY);return s?JSON.parse(s):null;}catch(e){return null;}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}

function applyRace(cls,race){
  const stats={};
  for(const[k,v]of Object.entries(cls.stats))stats[k]=v+(race.bonus[k]||0);
  return{...cls,stats,hp:cls.maxHp+(race.hpBonus||0),maxHp:cls.maxHp+(race.hpBonus||0),race:race.name,raceIcon:race.icon,raceTrait:race.trait,raceTraitDesc:race.traitDesc,level:1,xp:0};
}

// ─── AI DM ────────────────────────────────────────────────────────────────────
async function callDM(messages,players,currentPlayerIdx,theme,dice,apiKey){
  const cur=players[currentPlayerIdx];
  const others=players.filter((_,i)=>i!==currentPlayerIdx);
  const diceNote=dice?`\n【本回合骰子】${cur.playerName} 擲出 ${dice.label}，點數為 ${dice.value}。請以此為核心推動結果。`:"";
  const partyDesc=others.length>0?`\n同伴：${others.map(p=>`${p.playerName}（${p.name} HP:${p.hp}/${p.maxHp}）`).join("、")}`:"";
  const system=`你是一位充滿魅力的說書人，擔任這場「${theme.name}」冒險的遊戲主持人（DM）。

【當前行動玩家】
${cur.playerName}，${cur.raceIcon||""}${cur.race||""}${cur.name}（${cur.class}），等級 ${cur.level}
HP ${cur.hp}/${cur.maxHp}，MP ${cur.mp}/${cur.maxMp}
種族特性：${cur.raceTrait||"無"}
背包：${cur.inventory.map(i=>i.name).join("、")||"空的"}${partyDesc}

【世界觀風格】
${theme.dmStyle}

【敘事原則】
- 用感官細節描述場景，著重戲劇畫面而非數值
- NPC 有個性，用「」標示對話
- 骰子15+→精彩成功；5以下→戲劇失敗；中間→有代價的成功
- 適時根據種族特性描述專屬反應
- 多人時輪到下一位玩家，用「接下來輪到 [名字]，你要怎麼做？」作結尾
- 每次約130-170字，節奏明快
${diceNote}

【系統標記】只在真正發生時用，每次最多2個：
【獲得物品:道具名稱】【失去物品:道具名稱】【HP+數字】【HP-數字】【MP+數字】【MP-數字】【獲得XP:數字】`;

  const headers={"Content-Type":"application/json","anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"};
  if(apiKey)headers["x-api-key"]=apiKey.trim();
  let res;
  try{
    res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers,body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system,messages})});
  }catch(networkErr){throw new Error(`網路錯誤：${networkErr.message}`);}
  if(!res.ok){
    let errMsg=`HTTP ${res.status}`;
    try{const err=await res.json();errMsg=err?.error?.message||errMsg;}catch(e){}
    if(res.status===401)throw new Error(`[401] API Key 無效，請重新輸入`);
    if(res.status===403)throw new Error(`[403] 存取被拒，可能是 CORS 問題`);
    if(res.status===429)throw new Error(`[429] 請求過於頻繁，請稍後再試`);
    throw new Error(`[${res.status}] ${errMsg}`);
  }
  let data;
  try{data=await res.json();}catch(e){throw new Error("回應解析失敗，請重試");}
  const text=data.content?.map(b=>b.type==="text"?b.text:"").join("").trim();
  if(!text)throw new Error("DM 回應為空，請重試");
  return text;
}

function parseEvents(text,player){
  let p={...player,inventory:[...player.inventory]};
  const events=[];
  const hp=text.match(/【HP([+-]\d+)】/);if(hp){const d=parseInt(hp[1]);p.hp=Math.max(0,Math.min(p.maxHp,p.hp+d));events.push({type:d>0?"heal":"damage",label:`HP ${d>0?"+":""}${d}`});}
  const mp=text.match(/【MP([+-]\d+)】/);if(mp){const d=parseInt(mp[1]);p.mp=Math.max(0,Math.min(p.maxMp,p.mp+d));events.push({type:"mp",label:`MP ${d>0?"+":""}${d}`});}
  const xp=text.match(/【獲得XP:(\d+)】/);if(xp){const g=parseInt(xp[1]);p.xp=(p.xp||0)+g;events.push({type:"xp",label:`+${g} XP`});if(p.xp>=XP_PER_LEVEL){p.level+=1;p.xp-=XP_PER_LEVEL;p.maxHp+=5;p.hp=p.maxHp;events.push({type:"levelup",label:`升至 Lv.${p.level}！`});}}
  const got=text.match(/【獲得物品:([^】]+)】/);if(got){p.inventory.push({name:got[1],icon:"✨",desc:"冒險中獲得"});events.push({type:"item",label:`獲得：${got[1]}`});}
  const lost=text.match(/【失去物品:([^】]+)】/);if(lost){p.inventory=p.inventory.filter(i=>i.name!==lost[1]);events.push({type:"lost",label:`失去：${lost[1]}`});}
  return{player:p,events};
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
const TS={heal:{bg:"rgba(30,140,70,0.93)",icon:"💚"},damage:{bg:"rgba(170,35,35,0.93)",icon:"💔"},mp:{bg:"rgba(35,75,190,0.93)",icon:"💙"},xp:{bg:"rgba(90,50,190,0.93)",icon:"⭐"},levelup:{bg:"rgba(190,130,20,0.97)",icon:"🌟"},item:{bg:"rgba(30,120,80,0.93)",icon:"🎒"},lost:{bg:"rgba(110,70,15,0.93)",icon:"💨"},join:{bg:"rgba(60,140,200,0.93)",icon:"👋"}};
function ToastLayer({toasts}){return <div style={{position:"absolute",top:60,right:10,zIndex:300,display:"flex",flexDirection:"column",gap:5,pointerEvents:"none"}}>{toasts.map(t=>{const s=TS[t.type]||TS.item;return <div key={t.id} style={{padding:"7px 14px",borderRadius:8,fontSize:13,fontFamily:"Cinzel,serif",background:s.bg,color:"#fff",display:"flex",alignItems:"center",gap:7,animation:"toastIn 2.6s ease forwards",whiteSpace:"nowrap",boxShadow:"0 4px 16px rgba(0,0,0,0.55)"}}>{s.icon} {t.label}</div>;})}</div>;}

// ─── BATTLE MAP ───────────────────────────────────────────────────────────────
const CELL=32,COLS=10,ROWS=10;
const MAP_ZONES=[{label:"ANCIENT\nTHRONE",col:3,row:0,cols:4,rows:2,color:"rgba(180,140,60,0.18)",border:"rgba(200,160,80,0.5)"},{label:"VOLCANIC\nVENT",col:0,row:0,cols:2,rows:4,color:"rgba(200,80,30,0.12)",border:"rgba(220,100,40,0.4)"},{label:"VOLCANIC\nVENT",col:8,row:0,cols:2,rows:4,color:"rgba(200,80,30,0.12)",border:"rgba(220,100,40,0.4)"},{label:"DWARVEN\nSTATUE",col:0,row:5,cols:2,rows:4,color:"rgba(100,140,180,0.12)",border:"rgba(120,160,200,0.4)"},{label:"DWARVEN\nSTATUE",col:8,row:5,cols:2,rows:4,color:"rgba(100,140,180,0.12)",border:"rgba(120,160,200,0.4)"}];
const INIT_ENEMIES=[{id:"e1",col:4,row:2,icon:"👺",label:"哥布林"},{id:"e2",col:6,row:4,icon:"💀",label:"骷髏戰士"},{id:"e3",col:2,row:6,icon:"🐉",label:"小龍"},{id:"e4",col:7,row:7,icon:"🧙",label:"黑暗法師"}];

function BattleMap({players,currentPlayerIdx,open,onClose}){
  const [positions,setPositions]=useState(()=>players.map((_,i)=>({col:4+i,row:8})));
  const [enemies,setEnemies]=useState(INIT_ENEMIES);
  const [selected,setSelected]=useState(null);
  const [zoom,setZoom]=useState(1);
  const [hint,setHint]=useState("點選角色或敵人後，再點格子移動");
  if(!open)return null;
  const handleCell=(col,row)=>{if(!selected)return;if(selected.type==="player"){setPositions(p=>p.map((pos,i)=>i===selected.idx?{col,row}:pos));setHint(`${players[selected.idx].playerName} 移至 ${String.fromCharCode(65+row)}${col+1}`);setSelected(null);}else{setEnemies(p=>p.map(e=>e.id===selected.id?{...e,col,row}:e));setHint("敵人移動了");setSelected(null);}};
  return(
    <div style={{position:"absolute",inset:0,zIndex:200,display:"flex",flexDirection:"column",background:"linear-gradient(160deg,#1a1005,#0d0a04)",animation:"mapSlideIn 0.3s cubic-bezier(0.2,0,0,1)",borderLeft:"2px solid var(--gold-dim)"}}>
      <div style={{flexShrink:0,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 13px",background:"rgba(0,0,0,0.5)",borderBottom:"1px solid var(--border)"}}>
        <div><div className="cinzel" style={{fontSize:12,color:"var(--gold)"}}>🗺️ 戰鬥地圖</div><div style={{fontSize:10,color:"var(--text-dim)",marginTop:1}}>{hint}</div></div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <button onClick={()=>setZoom(z=>Math.max(0.5,z-0.15))} style={{padding:"3px 7px",background:"rgba(255,255,255,0.06)",border:"1px solid var(--border)",borderRadius:4,color:"var(--text-dim)",cursor:"pointer",fontSize:13}}>－</button>
          <span className="cinzel" style={{fontSize:10,color:"var(--gold-dim)",minWidth:30,textAlign:"center"}}>{Math.round(zoom*100)}%</span>
          <button onClick={()=>setZoom(z=>Math.min(2,z+0.15))} style={{padding:"3px 7px",background:"rgba(255,255,255,0.06)",border:"1px solid var(--border)",borderRadius:4,color:"var(--text-dim)",cursor:"pointer",fontSize:13}}>＋</button>
          <button onClick={onClose} style={{padding:"4px 9px",background:"rgba(201,151,58,0.12)",border:"1px solid var(--gold-dim)",borderRadius:5,color:"var(--gold)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:11,marginLeft:4}}>✕</button>
        </div>
      </div>
      <div style={{flex:1,overflow:"auto",display:"flex",justifyContent:"center",padding:12}}>
        <div style={{transform:`scale(${zoom})`,transformOrigin:"top center",transition:"transform 0.2s"}}>
          <div style={{position:"relative",width:COLS*CELL,height:ROWS*CELL,border:"2px solid var(--gold-dim)",borderRadius:4,overflow:"hidden",boxShadow:"0 0 30px rgba(0,0,0,0.8)"}}>
            <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,#c4a46b,#b8955a 30%,#c9a870 60%,#b5904f)",opacity:0.85}}/>
            {MAP_ZONES.map((z,i)=><div key={i} style={{position:"absolute",left:z.col*CELL,top:z.row*CELL,width:z.cols*CELL,height:z.rows*CELL,background:z.color,border:`1px solid ${z.border}`,display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}><span style={{fontSize:7,color:"rgba(80,50,10,0.7)",textAlign:"center",fontFamily:"Cinzel,serif",whiteSpace:"pre-line",fontWeight:700}}>{z.label}</span></div>)}
            {Array.from({length:ROWS}).map((_,r)=>Array.from({length:COLS}).map((_,c)=><div key={`${r}-${c}`} onClick={()=>handleCell(c,r)} style={{position:"absolute",left:c*CELL,top:r*CELL,width:CELL,height:CELL,border:"1px solid rgba(100,70,20,0.25)",cursor:selected?"crosshair":"default",zIndex:1}}/>))}
            {enemies.map(e=>{const isSel=selected?.type==="enemy"&&selected.id===e.id;return(<div key={e.id} onClick={ev=>{ev.stopPropagation();setSelected(isSel?null:{type:"enemy",id:e.id});setHint(`選中 ${e.label}`);}} style={{position:"absolute",left:e.col*CELL+2,top:e.row*CELL+2,width:CELL-4,height:CELL-4,borderRadius:4,zIndex:5,display:"flex",alignItems:"center",justifyContent:"center",background:isSel?"rgba(200,60,60,0.35)":"rgba(180,40,40,0.15)",border:isSel?"2px solid #e05050":"1px solid rgba(200,60,60,0.4)",cursor:"pointer",fontSize:16}}>{e.icon}{isSel&&<div onClick={ev=>{ev.stopPropagation();setEnemies(p=>p.filter(x=>x.id!==e.id));setSelected(null);}} style={{position:"absolute",top:-7,right:-7,width:15,height:15,borderRadius:"50%",background:"#c83030",color:"#fff",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontWeight:700,zIndex:10}}>✕</div>}</div>);})}
            {players.map((pl,i)=>{const pos=positions[i];const isCur=i===currentPlayerIdx;const isSel=selected?.type==="player"&&selected.idx===i;return(<div key={i} onClick={ev=>{ev.stopPropagation();setSelected(isSel?null:{type:"player",idx:i});setHint(isSel?"取消選取":`選中 ${pl.playerName}`);}} style={{position:"absolute",left:pos.col*CELL+1,top:pos.row*CELL+1,width:CELL-2,height:CELL-2,borderRadius:5,zIndex:10,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:isSel?"rgba(201,151,58,0.5)":isCur?"rgba(201,151,58,0.2)":"rgba(100,100,100,0.2)",border:isSel?"2px solid var(--gold)":isCur?"2px solid rgba(201,151,58,0.8)":"1px solid rgba(150,150,150,0.4)",cursor:"pointer",fontSize:14,animation:isCur?"glow 2s ease-in-out infinite":"none"}}>{pl.icon}<div style={{fontSize:6,color:"var(--gold)",fontFamily:"Cinzel,serif",lineHeight:1,marginTop:1}}>{pl.playerName.slice(0,3)}</div></div>);})}
          </div>
          <div style={{marginTop:7,display:"flex",justifyContent:"center",gap:16}}>
            <div className="cinzel" style={{fontSize:9,color:"var(--text-dim)"}}>目前玩家：<span style={{color:"var(--gold)"}}>{players[currentPlayerIdx]?.playerName}</span></div>
            <div className="cinzel" style={{fontSize:9,color:"var(--text-dim)"}}>敵人：<span style={{color:"#e07070"}}>{enemies.length}個</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MapTabButton({open,onClick}){return <div onClick={onClick} style={{position:"absolute",right:0,top:"50%",transform:"translateY(-50%)",zIndex:250,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",width:24,height:76,background:open?"linear-gradient(180deg,#2a1d08,#1a1208)":"linear-gradient(180deg,#3a2510,#2a1808)",border:"1px solid var(--gold-dim)",borderRight:open?"none":"1px solid var(--gold-dim)",borderLeft:"1px solid var(--gold-dim)",borderRadius:open?"6px 0 0 6px":"0",boxShadow:open?"none":"-3px 0 14px rgba(0,0,0,0.6)",animation:open?"none":"tabGlow 3s ease-in-out infinite",transition:"all 0.3s",gap:3}}><span style={{fontSize:13}}>🗺️</span><span style={{fontSize:8,fontFamily:"Cinzel,serif",color:"var(--gold)",writingMode:"vertical-rl",letterSpacing:2}}>地圖</span><span style={{fontSize:8,color:"var(--text-dim)"}}>{open?"✕":"▶"}</span></div>;}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function StatBar({label,value,max,color}){return <div style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"var(--text-dim)",fontFamily:"Cinzel,serif",marginBottom:3}}><span>{label}</span><span style={{color:"var(--text-main)"}}>{value}/{max}</span></div><div style={{height:5,background:"rgba(255,255,255,0.08)",borderRadius:3,overflow:"hidden"}}><div style={{width:`${Math.max(0,(value/max)*100)}%`,height:"100%",background:color,borderRadius:3,transition:"width 0.5s"}}/></div></div>;}
function Divider(){return <div style={{display:"flex",alignItems:"center",gap:8,margin:"11px 0"}}><div style={{flex:1,height:1,background:"linear-gradient(to right,transparent,var(--gold-dim))"}}/><span style={{color:"var(--gold-dim)",fontSize:11}}>✦</span><div style={{flex:1,height:1,background:"linear-gradient(to left,transparent,var(--gold-dim))"}}/></div>;}

// ─── CHAR TAB ─────────────────────────────────────────────────────────────────
function CharTab({character}){
  const [openSkill,setOpenSkill]=useState(null);
  return(
    <div style={{height:"100%",overflowY:"auto",padding:"14px"}}>
      <div style={{textAlign:"center",marginBottom:12}}>
        <div style={{fontSize:40,marginBottom:5}}>{character.icon}</div>
        <div className="cinzel" style={{fontSize:17,color:"var(--gold)"}}>{character.playerName}</div>
        <div style={{color:"var(--text-dim)",fontSize:12,marginTop:2}}>{character.raceIcon} {character.race} · {character.name} · Lv.{character.level}</div>
        {character.raceTrait&&<div style={{marginTop:5,padding:"3px 9px",background:"rgba(201,151,58,0.07)",border:"1px solid rgba(201,151,58,0.2)",borderRadius:4,display:"inline-block",fontSize:10,fontFamily:"Cinzel,serif",color:"var(--gold-dim)"}}>{character.raceIcon} {character.raceTrait}</div>}
        <div style={{fontSize:10,color:"var(--text-dim)",marginTop:5,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>XP {character.xp}/{XP_PER_LEVEL}<span style={{display:"inline-block",width:55,height:3,background:"rgba(255,255,255,0.08)",borderRadius:2,overflow:"hidden",verticalAlign:"middle"}}><span style={{display:"block",width:`${(character.xp/XP_PER_LEVEL)*100}%`,height:"100%",background:"var(--gold)",transition:"width 0.5s"}}/></span></div>
      </div>
      <Divider/>
      <StatBar label="❤️  生命值" value={character.hp} max={character.maxHp} color="var(--hp-red)"/>
      <StatBar label="💙  魔力值" value={character.mp} max={character.maxMp} color="var(--mp-blue)"/>
      <Divider/>
      <div className="cinzel" style={{fontSize:9,letterSpacing:3,color:"var(--gold-dim)",marginBottom:8}}>屬性值</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5}}>
        {Object.entries(character.stats).map(([k,v])=>(
          <div key={k} style={{textAlign:"center",padding:"7px 4px",background:"rgba(255,255,255,0.03)",borderRadius:6,border:"1px solid var(--border)"}}>
            <div className="cinzel" style={{fontSize:16,color:"var(--gold)"}}>{v}</div>
            <div style={{fontSize:9,color:"var(--text-dim)",marginTop:1}}>{k}</div>
            <div style={{fontSize:9,color:"var(--text-dim)"}}>({v>=10?"+":""}{Math.floor((v-10)/2)})</div>
          </div>
        ))}
      </div>
      <Divider/>
      <div className="cinzel" style={{fontSize:9,letterSpacing:3,color:"var(--gold-dim)",marginBottom:8}}>技能 <span style={{color:"var(--text-dim)",fontFamily:"Crimson Text,serif",letterSpacing:0,fontSize:10}}>(點擊查看詳情)</span></div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {character.skills.map(s=>{
          const det=SKILL_DETAILS[s];const isOpen=openSkill===s;
          return(
            <div key={s} onClick={()=>setOpenSkill(isOpen?null:s)} style={{borderRadius:7,overflow:"hidden",border:`1px solid ${isOpen?"rgba(122,69,200,0.5)":"rgba(122,69,200,0.22)"}`,cursor:"pointer",transition:"all 0.2s"}}>
              <div style={{padding:"9px 12px",background:isOpen?"rgba(122,69,200,0.18)":"rgba(122,69,200,0.07)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:16}}>{det?.icon||"✨"}</span><span style={{fontSize:14,animation:"magicPulse 3s ease-in-out infinite"}}>{s}</span></div>
                <span style={{fontSize:11,color:"var(--text-dim)"}}>{isOpen?"▲":"▼"}</span>
              </div>
              {isOpen&&det&&(
                <div style={{padding:"10px 12px",background:"rgba(0,0,0,0.3)",borderTop:"1px solid rgba(122,69,200,0.2)"}}>
                  <div style={{marginBottom:6}}><span style={{fontSize:10,fontFamily:"Cinzel,serif",color:"#b070ff"}}>使用方式 </span><span style={{fontSize:12,color:"var(--text-main)",lineHeight:1.6}}>{det.how}</span></div>
                  <div style={{marginBottom:4}}><span style={{fontSize:10,fontFamily:"Cinzel,serif",color:"var(--gold-dim)"}}>觸發時機 </span><span style={{fontSize:12,color:"var(--text-dim)"}}>{det.trigger}</span></div>
                  <div><span style={{fontSize:10,fontFamily:"Cinzel,serif",color:"#e08060"}}>冷卻限制 </span><span style={{fontSize:12,color:"var(--text-dim)"}}>{det.cd}</span></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BagTab({character}){
  return(
    <div style={{height:"100%",overflowY:"auto",padding:"14px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:13}}><div className="cinzel" style={{fontSize:14,color:"var(--gold)"}}>背包</div><div style={{fontSize:10,color:"var(--text-dim)"}}>{character.inventory.length}/20</div></div>
      {character.inventory.length===0?<div style={{textAlign:"center",color:"var(--text-dim)",padding:"36px 0",fontSize:13}}>背包是空的...</div>:(
        <div style={{display:"flex",flexDirection:"column",gap:7}}>
          {character.inventory.map((item,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 12px",background:"rgba(255,255,255,0.03)",border:"1px solid var(--border)",borderRadius:7}}>
              <div style={{fontSize:22}}>{item.icon}</div>
              <div><div className="cinzel" style={{fontSize:12,color:"var(--text-main)"}}>{item.name}</div><div style={{fontSize:11,color:"var(--text-dim)",marginTop:1}}>{item.desc}</div></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SETUP ────────────────────────────────────────────────────────────────────
function SetupScreen({onStart,savedGame}){
  const [step,setStep]=useState(1);
  const [players,setPlayers]=useState([{name:""}]);
  const [theme,setTheme]=useState(null);
  const [pickedClass,setPickedClass]=useState(null);
  const [pickedRace,setPickedRace]=useState(null);
  const [showCustom,setShowCustom]=useState(false);
  const [customName,setCustomName]=useState("");
  const [customIcon,setCustomIcon]=useState("🐉");
  const [customDesc,setCustomDesc]=useState("");
  const [points,setPoints]=useState({STR:10,DEX:10,CON:10,INT:10,WIS:10,CHA:10});
  const [customSkills,setCustomSkills]=useState([]);
  const EXTRA=20;
  const usedPts=Object.values(points).reduce((a,b)=>a+b,0)-60;
  const remaining=EXTRA-usedPts;
  const adjustStat=(stat,delta)=>{const next=points[stat]+delta;if(next<8||next>18)return;if(delta>0&&remaining<=0)return;setPoints(p=>({...p,[stat]:next}));};
  const buildCustom=()=>{if(!customName.trim()||customSkills.length<1)return null;const hp=10+Math.floor((points.CON-10)/2)*4+20;const mp=10+Math.floor((points.INT-10)/2)*4+Math.floor((points.WIS-10)/2)*2+10;return{id:99,name:customName.trim(),class:"Custom",icon:customIcon,color:"#708090",desc:customDesc||`${customName}，一位獨特的冒險者。`,stats:{...points},hp,maxHp:hp,mp,maxMp:mp,skills:customSkills.slice(0,3),inventory:[{name:"冒險者行囊",icon:"🎒",desc:"基本生存物資"},{name:"治療藥水",icon:"🧪",desc:"回復 10 HP"},{name:"火把 x3",icon:"🔦",desc:"照亮黑暗"}]};};
  const allNamed=players.every(p=>p.name.trim());
  const handleStart=()=>{
    if(!allNamed||!theme||!pickedClass||!pickedRace)return;
    const base=applyRace(pickedClass,pickedRace);
    const builtPlayers=players.map(p=>({...base,playerName:p.name.trim(),id:Date.now()+Math.random()}));
    onStart({players:builtPlayers,theme,msgs:[{role:"assistant",content:theme.intro}],currentPlayerIdx:0,savedAt:Date.now()});
  };
  const LABELS=["名字","主題","職業","種族"];
  return(
    <div style={{height:"100%",width:"100%",overflowY:"auto",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-start",padding:"18px 14px 28px",background:"radial-gradient(ellipse at 50% 20%, #2e1d06 0%, #0d0a04 70%)"}}>
      <style>{G}</style>
      {savedGame&&(
        <div style={{width:"100%",maxWidth:680,marginBottom:14,padding:"10px 14px",background:"rgba(201,151,58,0.1)",border:"1px solid rgba(201,151,58,0.35)",borderRadius:8,display:"flex",alignItems:"center",gap:12,animation:"fadeUp 0.5s ease"}}>
          <span style={{fontSize:22}}>💾</span>
          <div style={{flex:1}}><div className="cinzel" style={{fontSize:12,color:"var(--gold)"}}>存檔：{savedGame.theme?.name} — {savedGame.players?.map(p=>p.playerName).join("、")}</div><div style={{fontSize:11,color:"var(--text-dim)",marginTop:2}}>{new Date(savedGame.savedAt).toLocaleDateString("zh-TW")}</div></div>
          <button onClick={()=>onStart(savedGame)} className="cinzel" style={{padding:"7px 14px",background:"linear-gradient(135deg,#8a6010,#c9973a)",border:"none",borderRadius:6,color:"#1a1208",fontSize:11,fontWeight:700,cursor:"pointer",letterSpacing:1}}>繼續 ▶</button>
        </div>
      )}
      <div style={{textAlign:"center",marginBottom:20,flexShrink:0}}>
        <div style={{fontSize:10,letterSpacing:6,color:"var(--gold-dim)",fontFamily:"Cinzel,serif",marginBottom:7}}>DUNGEONS & DRAGONS</div>
        <h1 className="cinzel" style={{fontSize:"clamp(22px,5.5vw,46px)",color:"var(--gold)",lineHeight:1.3,textShadow:"0 0 40px rgba(201,151,58,0.4)",letterSpacing:2}}>龍與地下城<br/><span style={{fontSize:"0.4em",color:"var(--text-dim)",letterSpacing:5}}>AI DUNGEON MASTER</span></h1>
      </div>
      <div style={{display:"flex",gap:6,marginBottom:18,flexShrink:0}}>
        {LABELS.map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:5}}><div className="cinzel" style={{fontSize:9,color:step>i+1?"var(--gold)":step===i+1?"var(--text-main)":"var(--text-dim)",opacity:step<i+1?0.4:1}}>{i+1}.{s}</div>{i<3&&<span style={{color:"var(--border)",fontSize:9}}>›</span>}</div>)}
      </div>

      {/* Step 1: Players */}
      {step===1&&(
        <div style={{width:"100%",maxWidth:400,animation:"fadeUp 0.4s ease"}}>
          <div className="cinzel" style={{fontSize:10,letterSpacing:3,color:"var(--gold-dim)",marginBottom:12}}>冒險者名單</div>
          {players.map((p,i)=>(
            <div key={i} style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
              <div style={{width:22,height:22,borderRadius:"50%",background:"rgba(201,151,58,0.15)",border:"1px solid var(--gold-dim)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:"var(--gold-dim)",fontFamily:"Cinzel,serif",flexShrink:0}}>{i+1}</div>
              <input value={p.name} onChange={e=>setPlayers(prev=>prev.map((x,j)=>j===i?{...x,name:e.target.value}:x))} placeholder={`玩家 ${i+1} 的名字...`} autoFocus={i===0}
                style={{flex:1,padding:"10px 12px",fontSize:15,background:"rgba(255,255,255,0.04)",border:"1px solid var(--border)",borderRadius:7,color:"var(--text-main)",fontFamily:"Crimson Text,serif",outline:"none"}}/>
              {players.length>1&&<button onClick={()=>setPlayers(prev=>prev.filter((_,j)=>j!==i))} style={{padding:"5px 7px",background:"rgba(200,50,50,0.1)",border:"1px solid rgba(200,50,50,0.3)",borderRadius:5,color:"#e07070",cursor:"pointer",fontSize:12}}>✕</button>}
            </div>
          ))}
          {players.length<4&&<button onClick={()=>setPlayers(p=>[...p,{name:""}])} style={{width:"100%",padding:"8px",background:"rgba(255,255,255,0.03)",border:"1px dashed var(--border)",borderRadius:7,color:"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:11,marginBottom:12}}>+ 新增玩家（最多4人）</button>}
          <button onClick={()=>allNamed&&setStep(2)} className="cinzel" style={{width:"100%",padding:11,fontSize:12,letterSpacing:3,fontWeight:700,background:allNamed?"linear-gradient(135deg,#8a6010,#c9973a)":"rgba(255,255,255,0.04)",border:"none",borderRadius:7,color:allNamed?"#1a1208":"var(--text-dim)",cursor:allNamed?"pointer":"default"}}>選擇主題 →</button>
        </div>
      )}

      {/* Step 2: Theme */}
      {step===2&&(
        <div style={{width:"100%",maxWidth:720,animation:"fadeUp 0.4s ease"}}>
          <div className="cinzel" style={{textAlign:"center",fontSize:10,letterSpacing:4,color:"var(--gold-dim)",marginBottom:14}}>選擇冒險主題</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))",gap:9,marginBottom:14}}>
            {THEMES.map(t=>{const isSel=theme?.id===t.id;return(
              <div key={t.id} onClick={()=>setTheme(t)} style={{padding:"14px 12px",borderRadius:9,cursor:"pointer",transition:"all 0.18s",border:`1px solid ${isSel?"var(--gold)":"var(--border)"}`,background:isSel?`linear-gradient(135deg,${t.color}33,${t.color}11)`:"rgba(255,255,255,0.02)",boxShadow:isSel?`0 0 14px ${t.color}44`:"none"}}>
                <div style={{fontSize:26,marginBottom:6}}>{t.icon}</div>
                <div className="cinzel" style={{fontSize:12,color:isSel?"var(--gold)":"var(--text-main)",marginBottom:4}}>{t.name}</div>
                <div style={{fontSize:11,color:"var(--text-dim)",lineHeight:1.5}}>{t.desc}</div>
              </div>
            );})}
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setStep(1)} style={{flex:1,padding:10,background:"transparent",border:"1px solid var(--border)",borderRadius:7,color:"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:10}}>← 返回</button>
            <button onClick={()=>theme&&setStep(3)} style={{flex:2,padding:11,fontFamily:"Cinzel,serif",fontSize:12,letterSpacing:2,fontWeight:700,background:theme?"linear-gradient(135deg,#8a6010,#c9973a)":"rgba(255,255,255,0.04)",border:"none",borderRadius:7,color:theme?"#1a1208":"var(--text-dim)",cursor:theme?"pointer":"default"}}>選擇職業 →</button>
          </div>
        </div>
      )}

      {/* Step 3: Class */}
      {step===3&&(
        <div style={{width:"100%",maxWidth:720,animation:"fadeUp 0.4s ease"}}>
          <div className="cinzel" style={{textAlign:"center",fontSize:10,letterSpacing:4,color:"var(--gold-dim)",marginBottom:12}}>選擇職業</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(148px,1fr))",gap:8,marginBottom:12}}>
            {CLASS_POOL.map(c=>{const isSel=pickedClass?.id===c.id;return(
              <div key={c.id} onClick={()=>{setPickedClass(c);setShowCustom(false);}} style={{padding:"11px 10px",borderRadius:9,cursor:"pointer",transition:"all 0.18s",border:`1px solid ${isSel?"var(--gold)":"var(--border)"}`,background:isSel?`linear-gradient(135deg,${c.color}22,${c.color}08)`:"rgba(255,255,255,0.02)",boxShadow:isSel?`0 0 14px ${c.color}33`:"none"}}>
                <div style={{fontSize:24,marginBottom:5}}>{c.icon}</div>
                <div className="cinzel" style={{fontSize:12,color:isSel?"var(--gold)":"var(--text-main)",marginBottom:3}}>{c.name}</div>
                <div style={{fontSize:10,color:"var(--text-dim)",lineHeight:1.4,marginBottom:6}}>{c.desc}</div>
                <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:6}}>{c.skills.map(s=><span key={s} style={{fontSize:8,padding:"1px 5px",borderRadius:3,background:`${c.color}22`,color:isSel?"var(--gold-light)":"var(--text-dim)",border:`1px solid ${c.color}33`}}>{s}</span>)}</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:2,marginBottom:4}}>
                  {Object.entries(c.stats).map(([k,v])=><div key={k} style={{textAlign:"center",padding:"3px 1px",borderRadius:4,background:"rgba(0,0,0,0.25)",border:`1px solid ${isSel?c.color+"55":"rgba(255,255,255,0.07)"}`}}><div className="cinzel" style={{fontSize:11,color:isSel?"#a0e0a0":"var(--gold)",lineHeight:1}}>{v}</div><div style={{fontSize:7,color:"var(--text-dim)",marginTop:1}}>{k}</div></div>)}
                </div>
                <div style={{display:"flex",gap:3}}>
                  <div style={{flex:1,textAlign:"center",padding:"2px",borderRadius:3,background:"rgba(200,48,48,0.12)",border:"1px solid rgba(200,48,48,0.28)"}}><span style={{fontSize:8,color:"#e08080",fontFamily:"Cinzel,serif"}}>HP </span><span style={{fontSize:9,color:"#e09090",fontFamily:"Cinzel,serif",fontWeight:700}}>{c.maxHp}</span></div>
                  <div style={{flex:1,textAlign:"center",padding:"2px",borderRadius:3,background:"rgba(48,96,200,0.12)",border:"1px solid rgba(48,96,200,0.28)"}}><span style={{fontSize:8,color:"#8090e0",fontFamily:"Cinzel,serif"}}>MP </span><span style={{fontSize:9,color:"#9090e8",fontFamily:"Cinzel,serif",fontWeight:700}}>{c.maxMp}</span></div>
                </div>
              </div>
            );})}
            <div onClick={()=>{setPickedClass(null);setShowCustom(true);}} style={{padding:"11px 10px",borderRadius:9,cursor:"pointer",transition:"all 0.18s",border:`1px solid ${showCustom?"var(--gold)":"rgba(255,255,255,0.15)"}`,background:showCustom?"linear-gradient(135deg,rgba(120,120,140,0.15),rgba(80,80,100,0.05))":"rgba(255,255,255,0.01)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:130}}>
              <div style={{fontSize:26,marginBottom:5}}>✏️</div>
              <div className="cinzel" style={{fontSize:12,color:showCustom?"var(--gold)":"var(--text-dim)"}}>自創職業</div>
              <div style={{fontSize:10,color:"var(--text-dim)",marginTop:3,textAlign:"center"}}>自訂名稱與屬性配置</div>
            </div>
          </div>
          {showCustom&&(
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:9,padding:"14px",marginBottom:12,animation:"fadeUp 0.3s ease"}}>
              <div className="cinzel" style={{fontSize:10,letterSpacing:2,color:"var(--gold-dim)",marginBottom:10}}>自創職業設定</div>
              <div style={{display:"flex",gap:9,marginBottom:10}}>
                <div style={{flex:1}}><div style={{fontSize:9,color:"var(--text-dim)",marginBottom:4,fontFamily:"Cinzel,serif"}}>職業名稱</div><input value={customName} onChange={e=>setCustomName(e.target.value)} placeholder="例：暗影刺客" maxLength={10} style={{width:"100%",padding:"7px 9px",fontSize:13,background:"rgba(255,255,255,0.05)",border:"1px solid var(--border)",borderRadius:5,color:"var(--text-main)",fontFamily:"Crimson Text,serif",outline:"none"}}/></div>
                <div><div style={{fontSize:9,color:"var(--text-dim)",marginBottom:4,fontFamily:"Cinzel,serif"}}>圖示</div><div style={{display:"flex",flexWrap:"wrap",gap:3,maxWidth:130}}>{CUSTOM_ICONS.map(ic=><span key={ic} onClick={()=>setCustomIcon(ic)} style={{fontSize:16,cursor:"pointer",padding:"2px 3px",borderRadius:3,background:customIcon===ic?"rgba(201,151,58,0.25)":"transparent",border:customIcon===ic?"1px solid var(--gold-dim)":"1px solid transparent"}}>{ic}</span>)}</div></div>
              </div>
              <div style={{fontSize:9,color:"var(--text-dim)",fontFamily:"Cinzel,serif",marginBottom:7}}>屬性分配（剩餘 <span style={{color:remaining<0?"#e05050":"var(--gold)"}}>{remaining}</span> 點）</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:"5px 12px",marginBottom:10}}>
                {Object.entries(points).map(([stat,val])=>(
                  <div key={stat}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:9,fontFamily:"Cinzel,serif",color:"var(--text-dim)",marginBottom:2}}><span>{stat}</span><span style={{color:"var(--text-main)"}}>{val} ({val>=10?"+":""}{Math.floor((val-10)/2)})</span></div>
                    <div style={{display:"flex",alignItems:"center",gap:5}}>
                      <button onClick={()=>adjustStat(stat,-1)} style={{width:16,height:16,borderRadius:"50%",background:"rgba(255,255,255,0.07)",border:"1px solid var(--border)",color:"var(--text-dim)",cursor:"pointer",fontSize:10,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
                      <div style={{flex:1,height:3,background:"rgba(255,255,255,0.08)",borderRadius:2,overflow:"hidden"}}><div style={{width:`${((val-8)/10)*100}%`,height:"100%",background:"var(--gold)",transition:"width 0.2s"}}/></div>
                      <button onClick={()=>adjustStat(stat,1)} style={{width:16,height:16,borderRadius:"50%",background:"rgba(255,255,255,0.07)",border:"1px solid var(--border)",color:"var(--text-dim)",cursor:"pointer",fontSize:10,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:9,color:"var(--text-dim)",fontFamily:"Cinzel,serif",marginBottom:5}}>技能（選1-3個）</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:10}}>
                {SKILL_POOL_LIST.slice(0,24).map(s=>{const on=customSkills.includes(s);return <span key={s} onClick={()=>{if(on)setCustomSkills(p=>p.filter(x=>x!==s));else if(customSkills.length<3)setCustomSkills(p=>[...p,s]);}} style={{fontSize:9,padding:"2px 7px",borderRadius:3,background:on?"rgba(122,69,200,0.25)":"rgba(255,255,255,0.04)",border:`1px solid ${on?"rgba(122,69,200,0.5)":"var(--border)"}`,color:on?"#b070ff":"var(--text-dim)",cursor:"pointer"}}>{s}</span>;})}
              </div>
              <button onClick={()=>{const c=buildCustom();if(c)setPickedClass(c);}} disabled={!customName.trim()||customSkills.length<1||remaining<0}
                style={{padding:"7px 14px",fontFamily:"Cinzel,serif",fontSize:10,letterSpacing:2,background:customName.trim()&&customSkills.length>0&&remaining>=0?"linear-gradient(135deg,#504080,#7050b0)":"rgba(255,255,255,0.04)",border:"none",borderRadius:6,color:customName.trim()&&customSkills.length>0&&remaining>=0?"#e0d0ff":"var(--text-dim)",cursor:customName.trim()&&customSkills.length>0&&remaining>=0?"pointer":"default"}}>
                ✓ 確認 {pickedClass?.id===99?"（已選）":""}
              </button>
            </div>
          )}
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>setStep(2)} style={{flex:1,padding:9,background:"transparent",border:"1px solid var(--border)",borderRadius:7,color:"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:10}}>← 返回</button>
            <button onClick={()=>pickedClass&&setStep(4)} style={{flex:2,padding:10,fontFamily:"Cinzel,serif",fontSize:11,letterSpacing:2,fontWeight:700,background:pickedClass?"linear-gradient(135deg,#8a6010,#c9973a)":"rgba(255,255,255,0.04)",border:"none",borderRadius:7,color:pickedClass?"#1a1208":"var(--text-dim)",cursor:pickedClass?"pointer":"default"}}>選擇種族 →</button>
          </div>
        </div>
      )}

      {/* Step 4: Race */}
      {step===4&&(
        <div style={{width:"100%",maxWidth:700,display:"flex",flexDirection:"column",flex:1,minHeight:0,animation:"fadeUp 0.4s ease"}}>
          <div className="cinzel" style={{textAlign:"center",fontSize:10,letterSpacing:4,color:"var(--gold-dim)",marginBottom:12,flexShrink:0}}>選擇種族</div>
          <div style={{flex:1,overflowY:"auto"}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:8,marginBottom:8}}>
              {RACES.map(r=>{const isSel=pickedRace?.id===r.id;return(
                <div key={r.id} onClick={()=>setPickedRace(r)} style={{padding:"12px 11px",borderRadius:9,cursor:"pointer",transition:"all 0.18s",border:`1px solid ${isSel?"var(--gold)":"var(--border)"}`,background:isSel?`linear-gradient(135deg,${r.color}33,${r.color}11)`:"rgba(255,255,255,0.02)",boxShadow:isSel?`0 0 14px ${r.color}44`:"none"}}>
                  <div style={{fontSize:24,marginBottom:5}}>{r.icon}</div>
                  <div className="cinzel" style={{fontSize:12,color:isSel?"var(--gold)":"var(--text-main)",marginBottom:3}}>{r.name}</div>
                  <div style={{fontSize:10,color:"var(--text-dim)",lineHeight:1.45,marginBottom:5}}>{r.lore}</div>
                  <div style={{padding:"4px 7px",background:"rgba(255,255,255,0.04)",borderRadius:4,border:"1px solid rgba(255,255,255,0.08)"}}>
                    <div style={{fontSize:9,color:isSel?"var(--gold)":"var(--text-dim)",fontFamily:"Cinzel,serif",marginBottom:1}}>{r.trait}</div>
                    <div style={{fontSize:8,color:"var(--text-dim)",lineHeight:1.4}}>{r.traitDesc}</div>
                  </div>
                </div>
              );})}
            </div>
          </div>
          <div style={{flexShrink:0,paddingTop:9,borderTop:"1px solid var(--border)",background:"radial-gradient(ellipse at 50% 100%,#1e1306,#0d0a04)"}}>
            <div style={{padding:"9px 11px",background:"rgba(201,151,58,0.06)",border:"1px solid rgba(201,151,58,0.2)",borderRadius:7,marginBottom:9}}>
              <div className="cinzel" style={{fontSize:9,color:"var(--gold-dim)",marginBottom:6,letterSpacing:2}}>最終屬性預覽（含種族加成）{!pickedRace&&<span style={{color:"var(--text-dim)",fontFamily:"Crimson Text,serif",letterSpacing:0,fontSize:9}}> — 選擇種族後顯示加成</span>}</div>
              <div style={{display:"flex",gap:4,flexWrap:"nowrap",justifyContent:"space-between"}}>
                {Object.entries(pickedClass.stats).map(([k,v])=>{const bonus=pickedRace?(pickedRace.bonus[k]||0):0;const final=v+bonus;return(
                  <div key={k} style={{flex:1,textAlign:"center",padding:"4px 2px",background:"rgba(0,0,0,0.3)",borderRadius:5,border:`1px solid ${bonus>0?"rgba(96,192,112,0.4)":bonus<0?"rgba(224,112,112,0.4)":"rgba(255,255,255,0.07)"}`}}>
                    <div className="cinzel" style={{fontSize:13,color:bonus>0?"#60c070":bonus<0?"#e07070":"var(--gold)",lineHeight:1}}>{final}</div>
                    <div style={{fontSize:7,color:"var(--text-dim)",marginTop:1}}>{k}</div>
                    {bonus!==0&&<div style={{fontSize:7,color:bonus>0?"#60c070":"#e07070",marginTop:1}}>{bonus>0?"+":""}{bonus}</div>}
                  </div>
                );})}
                {pickedRace&&pickedRace.hpBonus!==0&&<div style={{flex:1,textAlign:"center",padding:"4px 2px",background:"rgba(200,48,48,0.12)",borderRadius:5,border:"1px solid rgba(200,48,48,0.3)"}}><div className="cinzel" style={{fontSize:13,color:"#e09090",lineHeight:1}}>{pickedClass.maxHp+(pickedRace.hpBonus||0)}</div><div style={{fontSize:7,color:"var(--text-dim)",marginTop:1}}>HP</div><div style={{fontSize:7,color:pickedRace.hpBonus>0?"#60c070":"#e07070",marginTop:1}}>{pickedRace.hpBonus>0?"+":""}{pickedRace.hpBonus}</div></div>}
              </div>
              {pickedRace&&<div style={{marginTop:6,fontSize:9,color:"var(--gold-dim)",fontFamily:"Cinzel,serif"}}>{pickedRace.icon} {pickedRace.trait} — <span style={{color:"var(--text-dim)",fontFamily:"Crimson Text,serif",fontSize:10}}>{pickedRace.traitDesc}</span></div>}
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setStep(3)} style={{flex:1,padding:9,background:"transparent",border:"1px solid var(--border)",borderRadius:7,color:"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:10}}>← 返回</button>
              <button onClick={handleStart} disabled={!pickedRace} style={{flex:2,padding:10,fontFamily:"Cinzel,serif",fontSize:11,letterSpacing:2,fontWeight:700,background:pickedRace?"linear-gradient(135deg,#8a6010,#c9973a)":"rgba(255,255,255,0.04)",border:"none",borderRadius:7,color:pickedRace?"#1a1208":"var(--text-dim)",cursor:pickedRace?"pointer":"default"}}>⚔️ 開始冒險</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── GAME SCREEN ──────────────────────────────────────────────────────────────
function GameScreen({gameState,onExit,onAbandon}){
  const [players,setPlayers]=useState(gameState.players);
  const [currentPlayerIdx,setCurrentPlayerIdx]=useState(gameState.currentPlayerIdx||0);
  const [theme]=useState(gameState.theme);
  const [msgs,setMsgs]=useState(gameState.msgs||[{role:"assistant",content:gameState.theme.intro}]);
  const [tab,setTab]=useState("chat");
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const [rolling,setRolling]=useState(false);
  const [pendingDice,setPendingDice]=useState(null);
  const [toasts,setToasts]=useState([]);
  const [mapOpen,setMapOpen]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const [apiKey,setApiKey]=useState(()=>localStorage.getItem("dnd_api_key")||"");
  const [showKeyInput,setShowKeyInput]=useState(()=>!localStorage.getItem("dnd_api_key"));
  const [confirmAbandon,setConfirmAbandon]=useState(false);
  const chatEnd=useRef(null);
  const toastId=useRef(0);
  const curPlayer=players[currentPlayerIdx];

  useEffect(()=>{saveGame({players,currentPlayerIdx,theme,msgs,savedAt:Date.now()});},[players,currentPlayerIdx,msgs]);
  useEffect(()=>{chatEnd.current?.scrollIntoView({behavior:"smooth"});},[msgs]);

  const addToasts=(events)=>{const newT=events.map(e=>({...e,id:++toastId.current}));setToasts(prev=>[...prev,...newT]);newT.forEach(t=>setTimeout(()=>setToasts(prev=>prev.filter(x=>x.id!==t.id)),2700));};

  const send=async(text,dice=null)=>{
    if(loading||!text.trim())return;
    const userContent=dice?`${curPlayer.playerName}：${text}（擲出 ${dice.label}：${dice.value}）`:`${curPlayer.playerName}：${text}`;
    const newMsgs=[...msgs,{role:"user",content:userContent}];
    setMsgs(newMsgs);setInput("");setPendingDice(null);setLoading(true);
    try{
      const reply=await callDM(newMsgs,players,currentPlayerIdx,theme,dice,apiKey);
      const{player:updated,events}=parseEvents(reply,curPlayer);
      setPlayers(prev=>prev.map((p,i)=>i===currentPlayerIdx?updated:p));
      if(events.length)addToasts(events);
      setMsgs(prev=>[...prev,{role:"assistant",content:reply}]);
      if(players.length>1){const next=(currentPlayerIdx+1)%players.length;setCurrentPlayerIdx(next);addToasts([{type:"join",label:`輪到 ${players[next].playerName}`,id:++toastId.current}]);}
    }catch(err){setMsgs(prev=>[...prev,{role:"assistant",content:`⚠️ DM 連線失敗：${err.message}。請確認 API Key 是否正確，或點選單重新輸入。`}]);}
    setLoading(false);
  };

  const roll=async(dice)=>{if(rolling||loading)return;setRolling(true);await new Promise(r=>setTimeout(r,850));const value=Math.floor(Math.random()*dice.sides)+1;setRolling(false);if(input.trim())send(input.trim(),{...dice,value});else setPendingDice({...dice,value});};
  const handleSend=()=>{if(!input.trim()||loading)return;send(input.trim(),pendingDice||null);};
  const handleLeave=()=>{saveGame({players,currentPlayerIdx,theme,msgs,savedAt:Date.now()});onExit();};
  const handleAbandon=()=>{clearSave();onAbandon();};
  const TABS=[{id:"chat",label:"📜 對話"},{id:"char",label:"⚔️ 角色"},{id:"bag",label:"🎒 背包"}];

  return(
    <div style={{height:"100%",width:"100%",display:"flex",flexDirection:"column",background:"#0d0a04",position:"relative"}}>
      <style>{G}</style>
      <ToastLayer toasts={toasts}/>
      {mapOpen&&<div style={{position:"absolute",inset:0,zIndex:190}}><BattleMap players={players} currentPlayerIdx={currentPlayerIdx} open={mapOpen} onClose={()=>setMapOpen(false)}/></div>}
      <MapTabButton open={mapOpen} onClick={()=>setMapOpen(o=>!o)}/>

      {/* API Key modal */}
      {showKeyInput&&(
        <div style={{position:"absolute",inset:0,zIndex:400,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.88)",backdropFilter:"blur(4px)"}}>
          <div style={{width:"90%",maxWidth:340,padding:"22px 18px",background:"linear-gradient(160deg,#1e1508,#0d0a04)",border:"1px solid var(--gold-dim)",borderRadius:11,boxShadow:"0 8px 40px rgba(0,0,0,0.8)"}}>
            <div className="cinzel" style={{fontSize:14,color:"var(--gold)",marginBottom:5,textAlign:"center"}}>🔑 Anthropic API Key</div>
            <div style={{fontSize:11,color:"var(--text-dim)",marginBottom:14,textAlign:"center",lineHeight:1.6}}>取得：<a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{color:"var(--gold)"}}>console.anthropic.com</a><br/>Key 儲存在本機，不會上傳</div>
            <input type="password" placeholder="sk-ant-api03-..." defaultValue={apiKey} id="api-key-input"
              style={{width:"100%",padding:"9px 11px",fontSize:12,background:"rgba(255,255,255,0.05)",border:"1px solid var(--border)",borderRadius:6,color:"var(--text-main)",fontFamily:"monospace",outline:"none",marginBottom:10}}/>
            <button onClick={()=>{const v=document.getElementById("api-key-input").value.trim();if(!v)return;setApiKey(v);localStorage.setItem("dnd_api_key",v);setShowKeyInput(false);}} className="cinzel"
              style={{width:"100%",padding:"10px",background:"linear-gradient(135deg,#8a6010,#c9973a)",border:"none",borderRadius:6,color:"#1a1208",fontSize:12,fontWeight:700,letterSpacing:2,cursor:"pointer",marginBottom:8}}>確認，開始冒險 ⚔️</button>
            <div style={{textAlign:"center"}}><span onClick={()=>setShowKeyInput(false)} style={{fontSize:10,color:"var(--text-dim)",cursor:"pointer",textDecoration:"underline"}}>先跳過（Claude.ai 代理模式）</span></div>
          </div>
        </div>
      )}

      {/* Abandon confirm */}
      {confirmAbandon&&(
        <div style={{position:"absolute",inset:0,zIndex:400,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.88)"}}>
          <div style={{width:"85%",maxWidth:300,padding:"22px 18px",background:"linear-gradient(160deg,#1e0808,#0d0404)",border:"1px solid rgba(200,50,50,0.4)",borderRadius:11,textAlign:"center"}}>
            <div style={{fontSize:28,marginBottom:8}}>⚠️</div>
            <div className="cinzel" style={{fontSize:13,color:"#e07070",marginBottom:7}}>確認棄局？</div>
            <div style={{fontSize:11,color:"var(--text-dim)",marginBottom:16,lineHeight:1.6}}>這局所有進度將消失，無法恢復。</div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setConfirmAbandon(false)} style={{flex:1,padding:9,background:"transparent",border:"1px solid var(--border)",borderRadius:6,color:"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:11}}>取消</button>
              <button onClick={handleAbandon} style={{flex:1,padding:9,background:"rgba(200,50,50,0.15)",border:"1px solid rgba(200,50,50,0.5)",borderRadius:6,color:"#e07070",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:11,fontWeight:700}}>確認棄局</button>
            </div>
          </div>
        </div>
      )}

      {/* Menu */}
      {menuOpen&&(
        <div style={{position:"absolute",bottom:50,left:0,right:40,zIndex:150,background:"linear-gradient(0deg,#1a1005,#221508)",border:"1px solid var(--border)",borderTop:"1px solid var(--gold-dim)",borderRadius:"12px 12px 0 0",padding:"14px",animation:"fadeUp 0.2s ease"}}>
          <div className="cinzel" style={{fontSize:10,letterSpacing:3,color:"var(--gold-dim)",marginBottom:10,textAlign:"center"}}>選單</div>
          <button onClick={()=>{setMenuOpen(false);setShowKeyInput(true);}} style={{width:"100%",padding:"11px 8px",background:"rgba(255,255,255,0.04)",border:"1px solid var(--border)",borderRadius:7,color:"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:11,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>🔑 更換 API Key</button>
        </div>
      )}

      {/* Header */}
      <div style={{flexShrink:0,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 42px 7px 11px",background:"rgba(0,0,0,0.55)",borderBottom:"1px solid var(--border)"}}>
        <div><div className="cinzel" style={{fontSize:11,color:"var(--gold)"}}>{curPlayer.icon} {curPlayer.playerName}</div><div style={{fontSize:9,color:"var(--text-dim)"}}>{curPlayer.raceIcon} {curPlayer.race} {curPlayer.name} · Lv.{curPlayer.level}</div></div>
        <div style={{display:"flex",gap:10,fontSize:12}}><span>❤️ <span style={{color:"#e05050",fontFamily:"Cinzel,serif"}}>{curPlayer.hp}<span style={{color:"var(--text-dim)",fontSize:9}}>/{curPlayer.maxHp}</span></span></span><span>💙 <span style={{color:"#5090e8",fontFamily:"Cinzel,serif"}}>{curPlayer.mp}<span style={{color:"var(--text-dim)",fontSize:9}}>/{curPlayer.maxMp}</span></span></span></div>
        <div className="cinzel" style={{fontSize:8,color:"var(--gold-dim)",letterSpacing:1}}>{theme.icon} {theme.name}</div>
      </div>

      {/* Multi-player turn bar */}
      {players.length>1&&(
        <div style={{flexShrink:0,display:"flex",background:"rgba(0,0,0,0.4)",borderBottom:"1px solid var(--border)",overflowX:"auto"}}>
          {players.map((p,i)=>(
            <div key={i} style={{flex:1,padding:"5px 8px",textAlign:"center",background:i===currentPlayerIdx?"rgba(201,151,58,0.12)":"transparent",borderBottom:i===currentPlayerIdx?"2px solid var(--gold)":"2px solid transparent",animation:i===currentPlayerIdx?"turnPulse 2s ease-in-out infinite":"none",minWidth:70}}>
              <div style={{fontSize:14}}>{p.icon}</div>
              <div className="cinzel" style={{fontSize:8,color:i===currentPlayerIdx?"var(--gold)":"var(--text-dim)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.playerName}</div>
              <div style={{fontSize:8,color:"#e05050"}}>{p.hp}/{p.maxHp}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{flexShrink:0,display:"flex",borderBottom:"1px solid var(--border)",background:"rgba(0,0,0,0.35)"}}>
        {TABS.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:"8px 4px",background:"transparent",border:"none",borderBottom:tab===t.id?"2px solid var(--gold)":"2px solid transparent",color:tab===t.id?"var(--gold)":"var(--text-dim)",fontFamily:"Cinzel,serif",fontSize:10,letterSpacing:1,cursor:"pointer",transition:"color 0.2s"}}>{t.label}</button>)}
      </div>

      {/* Content */}
      <div style={{flex:1,overflow:"hidden"}}>
        {tab==="chat"&&(
          <div style={{height:"100%",display:"flex",flexDirection:"column"}}>
            <div style={{flex:1,overflowY:"auto",padding:"11px 11px 5px"}}>
              {msgs.map((m,i)=>(
                <div key={i} style={{marginBottom:11,display:"flex",flexDirection:"column",alignItems:m.role==="user"?"flex-end":"flex-start",animation:"fadeUp 0.3s ease"}}>
                  {m.role==="assistant"&&<div className="cinzel" style={{fontSize:8,color:"var(--gold-dim)",marginBottom:3,letterSpacing:1}}>🎲 DM</div>}
                  <div style={{maxWidth:"92%",padding:"9px 13px",fontSize:14,lineHeight:1.8,whiteSpace:"pre-wrap",borderRadius:m.role==="user"?"11px 11px 4px 11px":"4px 11px 11px 11px",background:m.role==="user"?"linear-gradient(135deg,rgba(201,151,58,0.17),rgba(201,151,58,0.07))":"rgba(255,255,255,0.04)",border:`1px solid ${m.role==="user"?"rgba(201,151,58,0.26)":"var(--border)"}`,color:m.role==="user"?"var(--gold-light)":"var(--text-main)"}}>{m.content}</div>
                </div>
              ))}
              {loading&&<div style={{padding:"3px 0 8px"}}><span className="cinzel" style={{fontSize:9,color:"var(--gold-dim)",animation:"flicker 1.2s infinite"}}>🎲 DM 正在書寫命運...</span></div>}
              <div ref={chatEnd}/>
            </div>
            {(pendingDice||rolling)&&(
              <div style={{margin:"0 9px 6px",padding:"7px 11px",borderRadius:7,display:"flex",alignItems:"center",gap:10,background:"linear-gradient(135deg,rgba(201,151,58,0.12),rgba(201,151,58,0.04))",border:"1px solid var(--gold-dim)",animation:rolling?"none":"glow 2s ease-in-out infinite"}}>
                <div style={{fontSize:20,animation:rolling?"diceRoll 0.85s ease":"none"}}>🎲</div>
                {rolling?<div className="cinzel" style={{fontSize:10,color:"var(--gold-dim)",animation:"flicker 0.5s infinite"}}>擲骰中...</div>:(
                  <><div><div className="cinzel" style={{color:"var(--gold)",fontSize:12}}>{pendingDice.label} · <span style={{fontSize:16}}>{pendingDice.value}</span></div><div style={{fontSize:10,color:"var(--text-dim)"}}>輸入行動後送出，帶入骰子結果</div></div><button onClick={()=>setPendingDice(null)} style={{marginLeft:"auto",background:"none",border:"none",color:"var(--text-dim)",cursor:"pointer",fontSize:14}}>✕</button></>
                )}
              </div>
            )}
            <div style={{flexShrink:0,display:"flex",gap:5,flexWrap:"wrap",justifyContent:"center",padding:"6px 10px",background:"rgba(0,0,0,0.28)",borderTop:"1px solid var(--border)"}}>
              {DICE.map(d=><button key={d.sides} onClick={()=>roll(d)} className="cinzel" style={{padding:"4px 8px",borderRadius:5,fontSize:9,minWidth:32,background:`linear-gradient(135deg,${d.color}18,${d.color}30)`,border:`1px solid ${d.color}50`,color:rolling||loading?"var(--text-dim)":d.color,cursor:rolling||loading?"not-allowed":"pointer",fontWeight:700,letterSpacing:1}}>{d.label}</button>)}
            </div>
            <div style={{flexShrink:0,display:"flex",gap:6,padding:"6px 10px 0",background:"rgba(0,0,0,0.28)"}}>
              <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&handleSend()} placeholder={players.length>1?`${curPlayer.playerName} 的行動...`:"描述你的行動..."} disabled={loading}
                style={{flex:1,padding:"9px 12px",borderRadius:6,fontSize:14,background:"rgba(255,255,255,0.05)",border:"1px solid var(--border)",color:"var(--text-main)",fontFamily:"Crimson Text,serif",outline:"none"}}/>
              <button onClick={handleSend} disabled={!input.trim()||loading} style={{padding:"9px 13px",borderRadius:6,fontSize:14,background:input.trim()&&!loading?"linear-gradient(135deg,#8a6010,#c9973a)":"rgba(255,255,255,0.05)",border:"none",color:input.trim()&&!loading?"#1a1208":"var(--text-dim)",cursor:input.trim()&&!loading?"pointer":"not-allowed"}}>⚡</button>
            </div>
            {/* Bottom bar */}
            <div style={{flexShrink:0,display:"flex",gap:0,background:"rgba(0,0,0,0.5)",borderTop:"1px solid var(--border)",padding:"4px 8px 6px"}}>
              <button onClick={()=>setMenuOpen(o=>!o)} style={{flex:1,padding:"7px 4px",background:menuOpen?"rgba(201,151,58,0.1)":"transparent",border:"none",borderRadius:6,color:menuOpen?"var(--gold)":"var(--text-dim)",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:9,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><span style={{fontSize:14}}>☰</span><span>選單</span></button>
              <button onClick={handleLeave} style={{flex:1,padding:"7px 4px",background:"transparent",border:"none",borderRadius:6,color:"#e8c84b",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:9,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><span style={{fontSize:14}}>🚪</span><span>離開</span></button>
              <button onClick={()=>{setMenuOpen(false);setConfirmAbandon(true);}} style={{flex:1,padding:"7px 4px",background:"transparent",border:"none",borderRadius:6,color:"#e07070",cursor:"pointer",fontFamily:"Cinzel,serif",fontSize:9,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><span style={{fontSize:14}}>💀</span><span>棄局</span></button>
            </div>
          </div>
        )}
        {tab==="char"&&<CharTab character={curPlayer}/>}
        {tab==="bag"&&<BagTab character={curPlayer}/>}
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App(){
  const [gameState,setGameState]=useState(null);
  const [key,setKey]=useState(0);
  const saved=loadGame();
  return(
    <div style={{height:"100vh",width:"100vw",overflow:"hidden"}}>
      {gameState
        ?<GameScreen key={`game-${key}`} gameState={gameState} onExit={()=>setGameState(null)} onAbandon={()=>{setGameState(null);setKey(k=>k+1);}}/>
        :<SetupScreen key={`setup-${key}`} onStart={setGameState} savedGame={saved}/>
      }
    </div>
  );
}