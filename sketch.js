let capture;
let hands;
let handLandmarks = [];
let handReady = false;
let lastHandSeen = 0;

const GESTURE = {
  none: "NO HAND",
  point: "INDEX PILOT",
};

let gesture = GESTURE.none;
let gestureStrength = 0;
let wheel = {
  active: false,
  leftY: 0,
  rightY: 0,
  diff: 0,
  turn: 0,
  direction: "LOCKED",
};
let fingerPilot = {
  active: false,
  x: 0,
  y: 0,
  targetX: 0,
};

let gameState = "title";
let player;
let particles = [];
let optionClouds = [];
let worldOffset = 0;
let spawnTimer = 0;
let score = 0;
let stamps = 0;
let totalMistakes = 0;
let combo = 1;
let comboTimer = 0;
let routeIndex = 0;
let shake = 0;
let startTime = 0;
let gameMessage = "";
let messageTimer = 0;
let countryOrder = [];
let currentCountryIndex = 0;
let questionQueue = [];
let currentQuestion = null;
let currentQuestionNumber = 1;
let feedback = null;
let feedbackTimer = 0;
let answerCooldown = 0;
let countryImages = {};
let prevCountryIndex = -1;
let bgTransitionAlpha = 0;

const countries = [
  {
    name: "法國",
    english: "France",
    color: "#b9a7ff",
    questions: [
      {
        category: "飲食文化",
        text: "下列哪一種麵包是法國最具代表性、甚至立法保護其傳統製法的食物？",
        options: ["貝果", "長棍麵包（Baguette）", "司康", "可頌"],
        answer: 1,
        explanation: "1920年代法國通過法律，禁止麵包師傅在清晨4點前工作。為了讓早起市民能吃到新鮮麵包，師傅們發明了烘烤速度快的細長麵包。現在法國甚至有長棍麵包法，規定其成分。",
      },
      {
        category: "經典地標",
        text: "著名的「艾菲爾鐵塔」當初是為了慶祝什麼歷史事件而建造的？",
        options: ["慶祝拿破崙稱帝", "法國大革命100週年", "第一次世界大戰勝利", "巴黎建城紀念"],
        answer: 1,
        explanation: "鐵塔建於1889年，為巴黎世界博覽會與紀念法國大革命100週年而建。當時不少巴黎藝術家覺得它像巨大鐵架，還聯名反對，後來卻成了法國代表地標。",
      },
      {
        category: "歷史習俗",
        text: "現代女性常穿的「高跟鞋」，在17世紀的法國宮廷其實是誰帶起風潮的？",
        options: ["國王路易十四", "聖女貞德", "瑪麗王后", "拿破崙"],
        answer: 0,
        explanation: "路易十四身高約163公分，為了顯得更有威嚴，命令鞋匠加高鞋底並塗上象徵高貴的紅色。當時高跟鞋其實是宮廷男性權力的象徵。",
      },
    ],
  },
  {
    name: "日本",
    english: "Japan",
    color: "#f2c14e",
    questions: [
      {
        category: "飲食文化",
        text: "日本傳統美食「壽司」，在古代最早發明的最初目的是什麼？",
        options: ["為了方便在船上吃", "為了保存魚肉", "祭祀神明的貢品", "皇室減肥餐"],
        answer: 1,
        explanation: "古代的熟壽司是用鹽和米飯醃漬魚肉發酵。當時米飯主要是天然防腐劑，古人常只吃魚肉，把發酵後變酸變黏的飯丟掉。",
      },
      {
        category: "歷史習俗",
        text: "日本人見面時習慣「鞠躬」，這個動作在古代歷史中最初代表什麼含意？",
        options: ["炫耀自己的髮型", "向對方借錢", "露出脖子表示毫無防備與敵意", "祈求天氣晴朗"],
        answer: 2,
        explanation: "鞠躬與武士時代及佛教文化有關。低頭露出毫無防備的頸部，在古代代表信任、沒有武器，也沒有敵意。",
      },
      {
        category: "傳統文化",
        text: "在日本歷史中，負責刺探情報、進行游擊戰，身穿暗色衣服的神秘職業是？",
        options: ["西部牛仔", "皇家衛兵", "角鬥士", "忍者"],
        answer: 3,
        explanation: "忍者活躍於日本戰國時代，是情報與奇襲任務的特務。他們常穿深藍或深灰色，因為純黑在月光下反而容易形成剪影。",
      },
    ],
  },
  {
    name: "美國",
    english: "USA",
    color: "#78f0ff",
    questions: [
      {
        category: "經典地標",
        text: "紐約的「自由女神像」是哪個國家送給美國的禮物？",
        options: ["英國", "法國", "義大利", "西班牙"],
        answer: 1,
        explanation: "自由女神像是法國在1886年送給美國的禮物，象徵兩國在美國獨立戰爭中的盟友情誼。女神像原本是銅色，後來因氧化變成青綠色。",
      },
      {
        category: "飲食文化",
        text: "美國快餐文化代表「漢堡（Hamburger）」，其名稱來源自哪裡？",
        options: ["發明人的名字叫漢堡", "德國的城市「漢堡」", "城堡的形狀", "某種牛肉的品種"],
        answer: 1,
        explanation: "19世紀德國移民從漢堡港前往美國，帶去家鄉的漢堡牛排。後來有人用麵包夾住肉餅，方便工人邊走邊吃，形成現代漢堡。",
      },
      {
        category: "文化藝術",
        text: "誕生於美國紐奧良，融合非洲節奏與歐洲和弦，強調即興演奏的音樂是？",
        options: ["爵士樂（Jazz）", "芭蕾舞曲", "佛朗明哥", "搖滾樂"],
        answer: 0,
        explanation: "19世紀末，美國南方非裔美國人把勞動號子、靈歌與歐洲樂器結合，以即興演奏抒發情感，發展出影響世界的爵士樂。",
      },
    ],
  },
  {
    name: "義大利",
    english: "Italy",
    color: "#61d4b3",
    questions: [
      {
        category: "飲食文化",
        text: "經典的「瑪格麗特披薩」上番茄、起司、羅勒三種配料有什麼歷史意義？",
        options: ["當時廚房只剩這三種食材", "顏色代表義大利國旗", "這是羅馬教宗最愛的三種顏色", "為了紀念三位偉大的藝術家"],
        answer: 1,
        explanation: "1889年義大利王后瑪格麗特訪問拿坡里，主廚以紅番茄、白起司、綠羅勒做出代表義大利國旗的披薩，並以王后命名。",
      },
      {
        category: "經典地標",
        text: "古羅馬時期的「羅馬競技場」，當初建造的主要功能是什麼？",
        options: ["舉行皇家婚禮", "供市民觀看鬥獸與角鬥士表演", "儲存全城糧食的倉庫", "祭祀太陽神的神殿"],
        answer: 1,
        explanation: "競技場建於西元1世紀，統治者提供免費娛樂來安撫民眾，鬥獸與角鬥士表演是政治手段的一部分，也就是麵包與馬戲。",
      },
      {
        category: "歷史習俗",
        text: "威尼斯面具節中，古代人戴面具出門的歷史原因是什麼？",
        options: ["因為城內發生嚴重傳染病", "為了躲避債主", "為了打破階級限制，讓貴族與平民能平等狂歡", "當時法律規定不准露臉"],
        answer: 2,
        explanation: "威尼斯面具節始於12世紀。戴上面具後身份被隱藏，貴族和平民能暫時拋開階級，在節日期間平等狂歡。",
      },
    ],
  },
  {
    name: "瑞士",
    english: "Switzerland",
    color: "#ff8f70",
    questions: [
      {
        category: "飲食文化",
        text: "瑞士著名的「起司鍋（Fondue）」在歷史上最早是怎麼出現的？",
        options: ["阿爾卑斯山區農民在冬天的清冰箱料理", "國王發明來招待外賓的宮廷菜", "登山隊發明的求生口糧", "為了消耗過剩的白葡萄酒"],
        answer: 0,
        explanation: "瑞士冬天漫長，硬掉的麵包與起司不易入口。山區農民把起司加熱融化，再用硬麵包沾著吃，既保暖又能利用剩餘食材。",
      },
      {
        category: "傳統工藝",
        text: "瑞士精密鐘錶業在16世紀蓬勃發展，跟哪項歷史事件有關？",
        options: ["瑞士國王愛錶成痴", "宗教改革禁止人民穿戴珠寶首飾", "瑞士為了航海計算經緯度", "鋼鐵產量過剩"],
        answer: 1,
        explanation: "宗教改革家喀爾文在日內瓦推行禁奢令，金匠與珠寶師傅不能做首飾，只好轉向製作實用的計時工具，造就瑞士鐘錶業。",
      },
      {
        category: "歷史角色",
        text: "總部位於瑞士日內瓦的「紅十字會」，其標誌顏色設計歷史由來為何？",
        options: ["純粹因為紅色很顯眼", "醫學界傳統圖騰", "將瑞士國旗的顏色對調", "代表鮮血與和平"],
        answer: 2,
        explanation: "紅十字會由瑞士人亨利·杜南推動成立。為向永久中立的瑞士致敬，標誌採用瑞士國旗紅底白十字的反轉設計。",
      },
    ],
  },
  {
    name: "埃及",
    english: "Egypt",
    color: "#f7a84a",
    questions: [
      {
        category: "經典地標",
        text: "古埃及人建造巨大的「金字塔」，在歷史上的真實用途是什麼？",
        options: ["外星人的停機坪", "法老王（國王）的陵墓", "觀測氣象的天文台", "裝穀物的超大倉庫"],
        answer: 1,
        explanation: "金字塔是法老王的巨大陵墓。古埃及人相信死後靈魂會復活，所以法老生前便建造金字塔，作為通往永生世界的通道。",
      },
      {
        category: "傳統文化",
        text: "古埃及人利用尼羅河畔的植物發明了世界上最早的書寫載體，它叫什麼？",
        options: ["羊皮紙", "竹簡", "宣紙", "紙莎草紙"],
        answer: 3,
        explanation: "古埃及人把紙莎草莖切片、編織、壓平並曬乾，做成紙莎草紙。英文 Paper 也從 Papyrus 演變而來。",
      },
      {
        category: "歷史習俗",
        text: "古埃及哪種動物因能捕鼠、保護糧倉，而被提升到神明地位受崇拜？",
        options: ["熊貓", "貓", "鷹", "狼"],
        answer: 1,
        explanation: "古埃及人崇拜貓，也有貓頭人身女神芭絲特。貓能捕捉破壞糧倉的老鼠與毒蛇，生生不息被視為保護者。",
      },
    ],
  },
  {
    name: "中國",
    english: "China",
    color: "#e45a84",
    questions: [
      {
        category: "經典地標",
        text: "「萬里長城」在歷史上最初建造的最核心軍事功能是什麼？",
        options: ["當作馬拉松賽跑的跑道", "防禦北方遊牧民族的入侵", "防止國內人民逃跑", "區隔各省份的邊界"],
        answer: 1,
        explanation: "中原農耕民族為抵禦北方遊牧民族南下掠奪而修築長城。烽火台能在發現敵情時用煙火快速傳遞軍事訊號。",
      },
      {
        category: "飲食文化",
        text: "傳說由神農氏發現，從藥用演變成社交禮儀，並透過絲綢之路風靡世界的東方飲品是？",
        options: ["咖啡", "可樂", "紅酒", "茶"],
        answer: 3,
        explanation: "中國是茶樹原產地。茶最初常作藥用，唐宋時成為文人社交文化與藝術，再透過貿易傳向世界。",
      },
      {
        category: "經典地標",
        text: "西安出土、被譽為「世界第八大奇蹟」的「兵馬俑」，是誰的陪葬品？",
        options: ["漢武帝", "唐太宗", "秦始皇", "康熙皇帝"],
        answer: 2,
        explanation: "兵馬俑是秦始皇的地下軍隊。秦始皇希望死後仍能統治天下，因此製作大量等身陶土士兵與戰馬陪葬。",
      },
    ],
  },
];

function preload() {
  countryImages["法國"] = loadImage("圖片/法國.png");
  countryImages["日本"] = loadImage("圖片/日本.png");
  countryImages["美國"] = loadImage("圖片/美國.png");
  countryImages["義大利"] = loadImage("圖片/義大利.png");
  countryImages["瑞士"] = loadImage("圖片/瑞士.png");
  countryImages["埃及"] = loadImage("圖片/埃及.png");
  countryImages["中國"] = loadImage("圖片/中國.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  textFont("Inter, Segoe UI, sans-serif");
  setupCapture();
  resetGame();
}

function setupCapture() {
  capture = createCapture(
    {
      video: {
        width: 640,
        height: 480,
        facingMode: "user",
      },
      audio: false,
    },
    () => setupHands()
  );
  capture.hide();
}

function setupHands() {
  if (typeof ml5 === "undefined") {
    setTimeout(setupHands, 500);
    return;
  }

  // 使用最新版 ml5.js v1.0 官方語法初始化模型
  const options = { maxHands: 2, flipped: false };
  hands = ml5.handPose(options, () => {
    
    // v1.0 必須使用 detectStart 來啟動即時追蹤
    hands.detectStart(capture, (results) => {
      if (results && results.length > 0) {
        const w = capture.width || 640;
        const h = capture.height || 480;
        
        // 解析 v1.0 的 keypoints 資料結構
        handLandmarks = results.map(hand => {
          return hand.keypoints.map(point => ({ 
            x: point.x / w, 
            y: point.y / h 
          }));
        });
        
        lastHandSeen = millis();
        handReady = true;
        updateGesture();
      } else {
        clearHands();
      }
    });
  });
}

function clearHands() {
  handLandmarks = [];
  handReady = false;
  gesture = GESTURE.none;
  wheel.active = false;
  fingerPilot.active = false;
}

function resetGame() {
  player = {
    x: width * 0.5,
    y: height * 0.76,
    vx: 0,
    vy: 0,
    tilt: 0,
    trail: [],
    invincible: 0,
  };
  particles = [];
  optionClouds = [];
  worldOffset = 0;
  spawnTimer = 0;
  score = 0;
  stamps = 0;
  totalMistakes = 0;
  combo = 1;
  comboTimer = 0;
  routeIndex = 0;
  shake = 0;
  gameMessage = "Use either index finger as the flight stick. Move it left and right to steer.";
  messageTimer = 220;
  countryOrder = shuffleArray(countries.slice());
  currentCountryIndex = 0;
  prevCountryIndex = -1;
  bgTransitionAlpha = 0;
  feedback = null;
  feedbackTimer = 0;
  answerCooldown = 0;
  loadCountry();
}

function shuffleArray(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = floor(random(i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function loadCountry() {
  const country = getCurrentCountry();
  if(!country) return;
  questionQueue = country.questions.map((q, index) => ({ ...q, originalNumber: index + 1 }));
  currentQuestionNumber = 1;
  loadNextQuestion();
  showMessage(`抵達 ${country.name}：用食指撞答案雲！`);
}

function getCurrentCountry() {
  return countryOrder[currentCountryIndex];
}

function loadNextQuestion() {
  feedback = null;
  feedbackTimer = 0;
  answerCooldown = 45;
  currentQuestion = questionQueue[0] || null;
  makeOptionClouds();
}

function makeOptionClouds() {
  optionClouds = [];
  if (!currentQuestion) return;

  const margin = max(18, width * 0.025);
  const gap = max(10, width * 0.012);
  const cloudW = min(210, (width - margin * 2 - gap * 3) / 4);
  const cloudH = 108;
  const startY = getOptionCloudStartY(cloudH);
  const laneW = (width - margin * 2) / 4;

  for (let i = 0; i < currentQuestion.options.length; i++) {
    optionClouds.push({
      x: margin + laneW * (i + 0.5),
      y: startY,
      w: cloudW,
      h: cloudH,
      speed: 0.22,
      index: i,
      label: currentQuestion.options[i],
      pulse: random(TWO_PI),
    });
  }
}

function draw() {
  const dt = min(deltaTime / 16.67, 2);
  background("#0d1424");

  push();
  if (shake > 0) {
    translate(random(-shake, shake), random(-shake, shake));
    shake *= 0.88;
  }

  drawWorld(dt);

  if (gameState === "playing") {
    updateGame(dt);
  } else if (gameState === "title") {
    idlePlayer(dt);
  }

  drawEntities();
  drawPlayer();
  drawParticles(dt);
  pop();

  drawHud();

  if (gameState === "title") {
    drawTitle();
  } else if (gameState === "victory") {
    drawEndScreen();
  }
}

function updateGesture() {
  fingerPilot.active = false;
  wheel.active = false;
  wheel.turn = 0;
  wheel.direction = "LOCKED";

  if (handLandmarks.length < 1) {
    gesture = GESTURE.none;
    gestureStrength = 0;
    return;
  }

  const hand = choosePilotHand(handLandmarks);
  if (!hand || hand.length < 21) return;

  const indexTip = hand[8];
  fingerPilot.active = true;
  
  fingerPilot.x = (1 - indexTip.x) * width;
  fingerPilot.y = indexTip.y * height;
  fingerPilot.targetX = constrain(fingerPilot.x, width * 0.08, width * 0.92);

  const xDelta = fingerPilot.targetX - player.x;
  const deadZone = width * 0.01;
  const sensitivity = width * 0.15; 
  wheel.turn = abs(xDelta) < deadZone ? 0 : constrain(xDelta / sensitivity, -1, 1);
  wheel.active = true;
  gestureStrength = constrain(abs(xDelta) / sensitivity, 0, 1);

  if (wheel.turn > 0.04) {
    wheel.direction = "RIGHT";
  } else if (wheel.turn < -0.04) {
    wheel.direction = "LEFT";
  } else {
    wheel.direction = "STRAIGHT";
  }
  gesture = GESTURE.point;
}

function choosePilotHand(handsArray) {
  return handsArray
    .slice()
    .sort((a, b) => {
      if(a.length < 21) return 1;
      if(b.length < 21) return -1;
      const aIndexScore = isFingerExtended(a, 8, 6) ? 0 : 1;
      const bIndexScore = isFingerExtended(b, 8, 6) ? 0 : 1;
      return aIndexScore - bIndexScore;
    })[0];
}

function handCenter(lm) {
  const ids = [0, 5, 9, 13, 17];
  let x = 0;
  let y = 0;
  for (const id of ids) {
    if(lm[id]){
      x += lm[id].x;
      y += lm[id].y;
    }
  }
  return { x: x / ids.length, y: y / ids.length };
}

function countExtendedFingers(lm) {
  let count = 0;
  if (distNorm(lm[4], lm[0]) > distNorm(lm[3], lm[0]) * 1.08) count++;
  if (isFingerExtended(lm, 8, 6)) count++;
  if (isFingerExtended(lm, 12, 10)) count++;
  if (isFingerExtended(lm, 16, 14)) count++;
  if (isFingerExtended(lm, 20, 18)) count++;
  return count;
}

function isFist(lm) {
  const foldedFingers =
    Number(isFingerFolded(lm, 8, 6, 5)) +
    Number(isFingerFolded(lm, 12, 10, 9)) +
    Number(isFingerFolded(lm, 16, 14, 13)) +
    Number(isFingerFolded(lm, 20, 18, 17));

  return foldedFingers >= 3 || countExtendedFingers(lm) <= 2;
}

function isFingerFolded(lm, tip, pip, mcp) {
  if(!lm[tip] || !lm[pip] || !lm[mcp] || !lm[0]) return false;
  const wristDistance = distNorm(lm[tip], lm[0]);
  const palmDistance = distNorm(lm[mcp], lm[0]);
  return wristDistance < palmDistance * 1.45 || distNorm(lm[tip], lm[mcp]) < distNorm(lm[pip], lm[0]) * 0.62;
}

function isFingerExtended(lm, tip, pip) {
  if(!lm[tip] || !lm[pip] || !lm[0]) return false;
  return distNorm(lm[tip], lm[0]) > distNorm(lm[pip], lm[0]) * 1.13;
}

function distNorm(a, b) {
  return dist(a.x, a.y, b.x, b.y);
}

function updateGame(dt) {
  worldOffset += getSpeed() * dt;
  if (bgTransitionAlpha > 0) {
    bgTransitionAlpha -= 3.5 * dt; 
  }
  if (answerCooldown > 0) answerCooldown -= dt;
  if (feedbackTimer > 0) {
    feedbackTimer -= dt;
    if (feedbackTimer <= 0) {
      finishFeedback();
    }
  }
  comboTimer -= dt;
  if (comboTimer <= 0) combo = 1;
  if (player.invincible > 0) player.invincible -= dt;

  updatePlayer(dt);
  updateOptionClouds(dt);
}

function updatePlayer(dt) {
  const oldX = player.x;
  const fallback = !handReady || millis() - lastHandSeen > 850;

  if (fingerPilot.active && !fallback) {
    player.x = lerp(player.x, fingerPilot.targetX, 0.15 * dt);
  } else {
    player.x = lerp(player.x, constrain(mouseX, width * 0.08, width * 0.92), 0.06 * dt);
  }

  player.x = constrain(player.x, width * 0.08, width * 0.92);
  player.y = lerp(player.y, height * 0.74 + sin(frameCount * 0.025) * height * 0.018, 0.045 * dt);
  player.tilt = lerp(player.tilt, constrain((player.x - oldX) * 0.15, -0.72, 0.72), 0.25);

  player.trail.unshift({ x: player.x, y: player.y + 22, life: 1 });
  if (player.trail.length > 28) player.trail.pop();
  for (const t of player.trail) t.life -= 0.035 * dt;
}

function idlePlayer(dt) {
  worldOffset += 2.2 * dt;
  player.x = width * 0.5 + sin(frameCount * 0.025) * width * 0.06;
  player.y = height * 0.72 + cos(frameCount * 0.021) * height * 0.025;
  player.tilt = sin(frameCount * 0.025) * 0.25;
}

function getSpeed() {
  return 4.2;
}

function updateOptionClouds(dt) {
  if (!currentQuestion || feedback || answerCooldown > 0) return;

  for (const option of optionClouds) {
    option.pulse += 0.045 * dt;
    option.y += getSpeed() * option.speed * dt;
    const hitX = abs(player.x - option.x) < option.w * 0.43;
    const hitY = abs(player.y - option.y) < option.h * 0.5;
    if (hitX && hitY) {
      chooseOption(option.index);
      return;
    }
  }

  const rowPassedPlayer = optionClouds.length > 0 && optionClouds.every((option) => option.y > player.y + option.h * 0.95);
  if (rowPassedPlayer) {
    resetOptionCloudRow();
  }
}

function resetOptionCloudRow() {
  const startY = optionClouds.length > 0 ? getOptionCloudStartY(optionClouds[0].h) : 240;
  for (const option of optionClouds) {
    option.y = startY;
    option.pulse = random(TWO_PI);
  }
}

function getOptionCloudStartY(cloudH) {
  return min(height * 0.34, max(238, height * 0.28)) - cloudH * 0.12;
}

function chooseOption(index) {
  if (!currentQuestion || feedback) return;
  const country = getCurrentCountry();
  const correct = index === currentQuestion.answer;
  const selected = currentQuestion.options[index];
  const answerText = currentQuestion.options[currentQuestion.answer];

  if (correct) {
    score += floor(500 * combo);
    combo = min(combo + 0.35, 5);
    comboTimer = 180;
    burst(player.x, player.y, country.color, 42);
    questionQueue.shift();
    feedback = {
      correct: true,
      title: "答對！",
      selected,
      answerText,
      explanation: "航線確認，前往下一題。",
      color: "#61d4b3",
    };
    feedbackTimer = 75;
  } else {
    totalMistakes++;
    combo = 1;
    shake = 7;
    burst(player.x, player.y, "#ff8f70", 34);
    const missed = questionQueue.shift();
    questionQueue.push(missed);
    feedback = {
      correct: false,
      title: "答錯了",
      selected,
      answerText,
      explanation: currentQuestion.explanation,
      color: "#ff8f70",
    };
    feedbackTimer = 310;
  }
}

function finishFeedback() {
  if (!feedback) return;

  if (feedback.correct && questionQueue.length === 0) {
    stamps++;
    prevCountryIndex = currentCountryIndex;
    bgTransitionAlpha = 255; 
    currentCountryIndex++;
    if (currentCountryIndex >= countryOrder.length) {
      gameState = "victory";
      gameMessage = "七國文化航線完成！";
      feedback = null;
      optionClouds = [];
      return;
    }
    loadCountry();
    return;
  }

  if (feedback.correct) {
    currentQuestionNumber++;
  }
  loadNextQuestion();
}

function drawWorld(dt) {
  drawSkyGradient();
  drawOceanGrid();

  const laneY = (worldOffset * 8) % 90;
  stroke(255, 255, 255, 26);
  strokeWeight(1);
  for (let y = laneY - 90; y < height + 90; y += 90) {
    line(width * 0.18, y, width * 0.82, y + 28);
  }
}

function drawSkyGradient() {
  const currentCountry = getCurrentCountry();

  if (currentCountry && countryImages[currentCountry.name]) {
    image(countryImages[currentCountry.name], 0, 0, width, height);
  } else {
    for (let y = 0; y < height; y += 8) {
      const c = lerpColor(color("#10213a"), color("#23375b"), y / height);
      stroke(c);
      strokeWeight(8);
      line(0, y, width, y);
    }
    noStroke();
    fill("#e7c6ff");
    rect(0, 0, width, height);
  }

  if (bgTransitionAlpha > 0 && prevCountryIndex >= 0 && countryOrder[prevCountryIndex]) {
    const prevCountry = countryOrder[prevCountryIndex];
    if (countryImages[prevCountry.name]) {
      push();
      tint(255, max(0, bgTransitionAlpha)); 
      image(countryImages[prevCountry.name], 0, 0, width, height);
      pop();
    }
  }

  noStroke();
  fill(10, 22, 44, (currentCountry && countryImages[currentCountry.name]) ? 100 : 178);
  rect(0, 0, width, height);
}

function drawOceanGrid() {
  const step = 70;
  const offset = (worldOffset * 2.6) % step;
  stroke(231, 198, 255, 24);
  strokeWeight(1);
  for (let x = width * 0.08; x < width * 0.95; x += step) {
    line(x, 0, x - width * 0.18, height);
  }
  for (let y = offset - step; y < height + step; y += step) {
    line(0, y, width, y + 18);
  }
}

function drawEntities() {
  for (const option of optionClouds) drawOptionCloud(option);
}

function drawOptionCloud(option) {
  const country = getCurrentCountry();
  const glow = feedback ? 40 : 68 + sin(option.pulse) * 16;
  push();
  translate(option.x, option.y);
  noStroke();
  fill(red(color(country.color)), green(color(country.color)), blue(color(country.color)), 28);
  ellipse(0, 0, option.w * 1.08, option.h * 1.16);
  fill(245, 249, 255, 232);
  ellipse(-option.w * 0.22, option.h * 0.03, option.w * 0.46, option.h * 0.72);
  ellipse(option.w * 0.03, -option.h * 0.12, option.w * 0.54, option.h * 0.86);
  ellipse(option.w * 0.25, option.h * 0.04, option.w * 0.48, option.h * 0.68);
  rectMode(CENTER);
  rect(0, option.h * 0.12, option.w * 0.82, option.h * 0.52, 26);
  fill(red(color(country.color)), green(color(country.color)), blue(color(country.color)), 18);
  ellipse(0, 0, option.w * 0.98 + glow * 0.08, option.h * 0.98 + glow * 0.04);
  noStroke();
  drawOptionCloudText(option);
  pop();
}

function drawOptionCloudText(option) {
  const label = `${option.index + 1}. ${option.label}`;
  const textW = option.w * 0.8;
  const textH = option.h * 0.65;
  const textX = -textW / 2;
  const textY = -option.h * 0.28;

  const size = fitTextSize(label, textW, textH, 18, 12);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(textX, textY, textW, textH);
  drawingContext.clip();

  fill("#14213d");
  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(size);
  textLeading(size * 1.2);

  const lines = wrapTextToWidth(label, textW);
  const lineH = size * 1.2;
  const startY = textY + max(0, (textH - lines.length * lineH) / 2);

  for (let i = 0; i < lines.length; i++) {
    text(lines[i], 0, startY + i * lineH);
  }

  drawingContext.restore();
}

function fitTextSize(label, boxW, boxH, maxSize, minSize) {
  for (let size = maxSize; size >= minSize; size -= 0.5) {
    textSize(size);
    const lines = wrapTextToWidth(label, boxW);
    if (lines.length * size * 1.2 <= boxH) return size;
  }
  return minSize;
}

function wrapTextToWidth(label, boxW) {
  const lines = [];
  let line = "";
  for (const char of label) {
    const testLine = line + char;
    if (line && textWidth(testLine) > boxW) {
      lines.push(line);
      line = char;
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawPlayer() {
  for (let i = player.trail.length - 1; i >= 0; i--) {
    const t = player.trail[i];
    noStroke();
    fill(120, 240, 255, 70 * t.life);
    circle(t.x, t.y + i * 2, 8 + i * 1.4);
  }

  push();
  translate(player.x, player.y);
  rotate(player.tilt);
  if (player.invincible > 0 && frameCount % 6 < 3) tint(255, 150);

  noStroke();
  fill(0, 0, 0, 75);
  ellipse(0, 34, 52, 18);

  fill("#f8fbff");
  triangle(0, -42, -24, 34, 0, 22);
  triangle(0, -42, 24, 34, 0, 22);
  fill("#6ee7f9");
  triangle(0, -34, -8, 18, 8, 18);
  fill("#ef476f");
  triangle(-9, 18, -34, 43, -4, 30);
  triangle(9, 18, 34, 43, 4, 30);
  fill("#1b2d4a");
  ellipse(0, -9, 13, 25);

  if (fingerPilot.active) {
    noFill();
    stroke("#f2c14e");
    strokeWeight(3);
    circle(0, 0, 82 + sin(frameCount * 0.2) * 8);
  }
  pop();
}

function drawParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    noStroke();
    fill(red(p.c), green(p.c), blue(p.c), map(p.life, 0, p.maxLife, 0, 210));
    circle(p.x, p.y, p.size * (p.life / p.maxLife));
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function addParticle(x, y, c, vx, vy, life) {
  particles.push({
    x,
    y,
    vx,
    vy,
    c: color(c),
    life,
    maxLife: life,
    size: random(5, 14),
  });
}

function burst(x, y, c, amount) {
  for (let i = 0; i < amount; i++) {
    const a = random(TWO_PI);
    const s = random(1.2, 6.2);
    addParticle(x, y, c, cos(a) * s, sin(a) * s, random(24, 54));
  }
}

function drawHud() {
  drawTopBar();
  drawCountryProgress();
  drawQuestionPanel();
  drawDirectionBanner();
  drawGesturePanel();
  drawCameraPreview();
  drawFeedbackPanel();

  if (messageTimer > 0) {
    messageTimer--;
    drawToast(gameMessage);
  }
}

function drawDirectionBanner() {
  const w = min(360, width - 44);
  const h = 52;
  const x = (width - w) / 2;
  const y = 22;
  const label = getDirectionText();
  const activeColor = wheel.direction === "LEFT" ? "#78f0ff" : wheel.direction === "RIGHT" ? "#f2c14e" : "#61d4b3";

  drawGlassPanel(x, y, w, h);
  fill(activeColor);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(22);
  text(label, x + w / 2, y + h / 2 - 1);

  if (fingerPilot.active) {
    noStroke();
    fill(255, 255, 255, 38);
    rect(x + 18, y + h - 9, w - 36, 4, 8);
    fill(activeColor);
    rect(x + w / 2, y + h - 9, wheel.turn * (w / 2 - 22), 4, 8);
  }
}

function getDirectionText() {
  if (!handReady || handLandmarks.length === 0) return "玩家：未偵測到手";
  if (!fingerPilot.active) return "玩家：請伸出食指";
  if (wheel.direction === "RIGHT") return "玩家：往右";
  if (wheel.direction === "LEFT") return "玩家：往左";
  return "玩家：直行";
}

function drawTopBar() {
  const pad = 22;
  drawGlassPanel(pad, pad, min(470, width - pad * 2), 76);
  fill("#f8fbff");
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  
  const topTitle = "環遊世界小機長";
  let topTitleSize = 19;
  textSize(topTitleSize);
  const topMaxW = min(350, width - pad * 2 - 120);
  while (textWidth(topTitle) > topMaxW && topTitleSize > 12) {
    topTitleSize -= 1;
    textSize(topTitleSize);
  }
  text(topTitle, pad + 18, pad + 14);
  textStyle(NORMAL);
  fill(225, 232, 244, 215);
  textSize(12);
  text("七國文化問答飛行", pad + 18, pad + 42);

  drawMeter(pad + 170, pad + 18, 132, 10, (currentCountryIndex + 1) / countryOrder.length, "#61d4b3", "COUNTRY");
  drawMeter(pad + 170, pad + 44, 132, 10, currentQuestionNumber / 3, "#78f0ff", "QUESTION");

  fill("#f8fbff");
  textAlign(RIGHT, TOP);
  textStyle(BOLD);
  textSize(22);
  text(score, pad + min(450, width - pad * 2), pad + 17);
  textStyle(NORMAL);
  textSize(11);
  fill(225, 232, 244, 180);
  text("SCORE", pad + min(450, width - pad * 2), pad + 45);
}

function drawMeter(x, y, w, h, v, c, label) {
  noStroke();
  fill(255, 255, 255, 35);
  rect(x, y, w, h, 20);
  fill(c);
  rect(x, y, w * constrain(v, 0, 1), h, 20);
  fill(225, 232, 244, 190);
  textAlign(LEFT, CENTER);
  textSize(10);
  text(label, x + w + 10, y + h * 0.5);
}

function drawCountryProgress() {
  const panelW = min(470, width - 44);
  const x = width - panelW - 22;
  const y = 22;
  if (width < 820) return;
  drawGlassPanel(x, y, panelW, 76);
  fill("#f8fbff");
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(13);
  text("文化航線", x + 16, y + 22);
  textStyle(NORMAL);
  fill(225, 232, 244, 185);
  text(`${currentCountryIndex + 1}/${countryOrder.length} 國`, x + 16, y + 50);

  const startX = x + 118;
  const gap = (panelW - 142) / countryOrder.length;
  for (let i = 0; i < countryOrder.length; i++) {
    const d = countryOrder[i];
    fill(i < stamps ? d.color : color(255, 255, 255, 38));
    stroke(i === stamps ? "#ffffff" : color(255, 255, 255, 45));
    strokeWeight(i === stamps ? 2 : 1);
    circle(startX + gap * i + gap * 0.45, y + 38, 26);
  }
}

function drawQuestionPanel() {
  if (!currentQuestion || gameState !== "playing") return;
  const w = min(920, width - 44);
  const h = 130;
  const x = (width - w) / 2;
  const y = 94;
  drawGlassPanel(x, y, w, h);
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  fill("#f8fbff");
  textSize(21);
  text(currentQuestion.text, x + 20, y + 34, w - 40, 72);
}

function drawFeedbackPanel() {
  if (!feedback) return;
  const w = min(760, width - 44);

  let explanationH = 0;
  let explanationLines = [];
  if (!feedback.correct) {
    textSize(18); 
    explanationLines = wrapTextToWidth(feedback.explanation, w - 84);
    explanationH = explanationLines.length * 28 + 20; 
  }

  const h = feedback.correct ? 150 : 210 + explanationH;
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  drawGlassPanel(x, y, w, h);

  fill(feedback.color);
  textAlign(CENTER, TOP);
  textStyle(BOLD);
  textSize(30);
  text(feedback.title, x + w / 2, y + 26);

  fill("#f8fbff");
  textSize(16);
  text(`正確答案：${feedback.answerText}`, x + w / 2, y + 72);

  if (!feedback.correct) {
    fill(225, 232, 244, 225);
    textStyle(NORMAL);
    textSize(14);
    text(`你撞到：${feedback.selected}`, x + w / 2, y + 102);

    fill("#e7c6ff");
    textStyle(BOLD);
    textSize(18);
    text("歷史導航", x + w / 2, y + 142);

    fill(238, 242, 255, 225);
    textStyle(NORMAL);
    textSize(18);
    textAlign(LEFT, TOP);
    for (let i = 0; i < explanationLines.length; i++) {
      text(explanationLines[i], x + 42, y + 182 + i * 28);
    }
  }
}

function drawGesturePanel() {
  const w = min(320, width - 44);
  const h = 104;
  const x = 22;
  const y = height - h - 22;
  drawGlassPanel(x, y, w, h);
  fill("#f8fbff");
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(13);
  text("GESTURE CONTROL", x + 16, y + 15);
  textStyle(NORMAL);
  fill(handReady ? "#61d4b3" : "#ff8f70");
  textSize(24);
  text(gesture, x + 16, y + 39);
  fill(225, 232, 244, 180);
  textSize(11);
  text("Use either index finger. Move it left or right to steer the plane.", x + 16, y + 77);

  if (fingerPilot.active) {
    const gaugeX = x + w - 74;
    const gaugeY = y + 50;
    stroke(255, 255, 255, 55);
    strokeWeight(3);
    line(gaugeX - 34, gaugeY, gaugeX + 34, gaugeY);
    stroke("#61d4b3");
    line(gaugeX, gaugeY, gaugeX + wheel.turn * 34, gaugeY);
    noStroke();
    fill("#f8fbff");
    circle(gaugeX + wheel.turn * 34, gaugeY, 9);
  }
}

function drawCameraPreview() {
  if (!capture || width < 720) return;
  const w = 170;
  const h = 128;
  const x = width - w - 22;
  const y = height - h - 22;
  drawGlassPanel(x - 8, y - 8, w + 16, h + 16);
  push();
  translate(x + w, y);
  scale(-1, 1);
  image(capture, 0, 0, w, h);
  pop();
  noFill();
  stroke(handReady ? "#61d4b3" : "#ff8f70");
  strokeWeight(2);
  rect(x, y, w, h, 8);
}

function drawToast(msg) {
  const w = min(620, width - 44);
  const h = 54;
  const x = (width - w) / 2;
  const y = height * 0.65; 
  drawGlassPanel(x, y, w, h);
  fill("#f8fbff");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(18); 
  text(msg, x + w / 2, y + h / 2);
}

function drawTitle() {
  fill(4, 10, 22, 132);
  rect(0, 0, width, height);
  const w = min(760, width - 44);

  const mainTitle = "環遊世界小機長";
  const subTitle = "歡迎你，小小機長";
  const desc = "每次起飛都會重新排列七個國家的順序。用任一手食指操控飛機撞向答案雲；每個國家必須連續完成三題，答錯會看到歷史導航，該題也會排回本國題目最後。";

  const titleSize = min(54, max(32, width * 0.08));
  const subSize = min(24, max(16, width * 0.04));
  const descSize = min(18, max(14, width * 0.035)); 

  textSize(descSize);
  const lines = wrapTextToWidth(desc, w - 80);
  const descH = lines.length * (descSize * 1.6); 

  const h = 250 + titleSize + subSize + descH; 
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  drawGlassPanel(x, y, w, h);

  textAlign(CENTER, TOP);
  fill("#f8fbff");
  textStyle(BOLD);

  textSize(titleSize);
  text(mainTitle, width / 2, y + 45);

  fill("#e7c6ff");
  textSize(subSize);
  text(subTitle, width / 2, y + 45 + titleSize + 10);

  fill(232, 238, 250, 220);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  textSize(descSize);
  
  const descY = y + 45 + titleSize + 10 + subSize + 30;
  for (let i = 0; i < lines.length; i++) {
    text(lines[i], x + 40, descY + i * (descSize * 1.6));
  }

  textAlign(CENTER, TOP);
  drawStartButton(width / 2 - 120, y + h - 90, 240, 58);

  fill(232, 238, 250, 150);
  textSize(12);
  const status = typeof ml5 === "undefined" ? "ml5.js loading from CDN..." : "ml5.js ready. Camera permission may be required.";
  text(status, width / 2, y + h - 30);
}

function drawStartButton(x, y, w, h) {
  const hover = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h;
  noStroke();
  fill(hover ? "#f8fbff" : "#61d4b3");
  rect(x, y, w, h, 8);
  fill("#0d1424");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(16);
  text("開始飛行", x + w / 2, y + h / 2);
}

function drawEndScreen() {
  fill(4, 10, 22, 150);
  rect(0, 0, width, height);
  const w = min(620, width - 44);
  const h = 380;
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  drawGlassPanel(x, y, w, h);

  textAlign(CENTER, TOP);
  fill(gameState === "victory" ? "#61d4b3" : "#ff8f70");
  textStyle(BOLD);
  textSize(42);
  text("環遊世界完成", width / 2, y + 42);

  fill("#f8fbff");
  textSize(22);
  text(`${score} points`, width / 2, y + 102);

  let rankTitle = "";
  let rankColor = "";
  if (totalMistakes === 0) {
    rankTitle = "🏆 完美機長 (Perfect!)";
    rankColor = "#f2c14e";
  } else if (totalMistakes <= 3) {
    rankTitle = "⭐ 優秀機長 (Excellent)";
    rankColor = "#61d4b3";
  } else if (totalMistakes <= 7) {
    rankTitle = "👍 熟練飛行員 (Skilled)";
    rankColor = "#78f0ff";
  } else {
    rankTitle = "✈️ 見習飛行員 (Rookie)";
    rankColor = "#ff8f70";
  }

  fill(rankColor);
  textSize(26);
  text(rankTitle, width / 2, y + 142);

  fill(225, 232, 244, 210);
  textStyle(NORMAL);
  textSize(16);
  text(`答錯題數：${totalMistakes} 題`, width / 2, y + 182);

  textSize(14);
  text(gameMessage, x + 60, y + 220, w - 120, 60);

  drawStartButton(width / 2 - 112, y + h - 82, 224, 54);
}

function drawGlassPanel(x, y, w, h) {
  noStroke();
  fill(7, 15, 31, 178);
  rect(x, y, w, h, 8);
  stroke(255, 255, 255, 42);
  strokeWeight(1);
  noFill();
  rect(x, y, w, h, 8);
}

function showMessage(msg) {
  gameMessage = msg;
  messageTimer = 210;
}

function mousePressed() {
  if (gameState === "title" || gameState === "victory") {
    resetGame();
    gameState = "playing";
    startTime = millis();
  }
}

function keyPressed() {
  if (key === " " || key === "Enter") {
    if (gameState !== "playing") {
      resetGame();
      gameState = "playing";
      startTime = millis();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  resetGame();
}

function clampText(maxSize, basis, ratio) {
  return min(maxSize, max(24, basis * ratio));
}