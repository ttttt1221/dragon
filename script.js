let depth = 0, enemyHP = 20, maxHP = 20, clickPower = 10, currentMode = "START";
let hasHatched = false, hasEvolved = false, bossCount = 0, cardCount = 0;

const depthEl = document.getElementById('depth'),
  statusText = document.getElementById('status-text'),
  petEl = document.getElementById('pet-display'),
  hpEl = document.getElementById('hp'),
  maxHpEl = document.getElementById('max-hp'),
  hpFill = document.getElementById('hp-fill'),
  enemyArea = document.getElementById('enemy-hp-area'),
  enemyName = document.getElementById('enemy-name'),
  cardArea = document.getElementById('card-area'),
  mainBtn = document.getElementById('main-action-btn'),
  resetBtn = document.getElementById('reset-btn'),
  container = document.getElementById('game-container'),
  progressBar = document.getElementById('progress-bar');

function spawnDebris(emoji) {
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('div');
    d.innerText = emoji; d.className = 'debris';
    const tx = (Math.random() - 0.5) * 400 + "px", ty = (Math.random() - 0.5) * 400 + "px";
    d.style.setProperty('--tx', tx); d.style.setProperty('--ty', ty);
    document.getElementById('visual-area').appendChild(d);
    setTimeout(() => d.remove(), 800);
  }
}

mainBtn.addEventListener('click', () => {
  if (currentMode === "START") {
    currentMode = "MINE"; mainBtn.innerText = "挖掘"; statusText.innerText = "狀態: 挖掘中..."; processMine();
  } else if (currentMode === "MINE") processMine();
  else if (currentMode === "BATTLE") processAttack();
});

function processMine() {
  depth += clickPower; if (depth > 2000) depth = 2000;
  depthEl.innerText = depth;
  const pct = (depth / 2000) * 100;
  progressBar.style.width = pct + "%";
  
  if (depth >= 1500) progressBar.className = "progress-final";
  else if (depth >= 1000) progressBar.className = "progress-stage2";
  else if (depth >= 150) progressBar.className = "progress-stage1";

  petEl.classList.remove("jump"); void petEl.offsetWidth; petEl.classList.add("jump");
  checkEvents();
}

function checkEvents() {
  if (depth >= 150 && !hasHatched) {
    hasHatched = true; petEl.innerText = "🐣"; alert("孵化成功！");
  }
  if (depth >= 500 && bossCount === 0 && currentMode !== "BATTLE") {
    triggerBoss("💀", "骷髏兵", 20);
  }
  if (depth >= 1000 && !hasEvolved) {
    hasEvolved = true; petEl.innerText = "🐥"; alert("進化！小雞變強了！");
  }
  if (depth >= 1300 && bossCount === 1 && currentMode !== "BATTLE") {
    triggerBoss("🐕", "地獄犬", 50);
  }
  // 第一次翻牌 (800m) 與 第二次翻牌 (1600m)
  if (((depth >= 800 && depth < 850 && cardCount === 0) || (depth >= 1600 && depth < 1650 && cardCount === 1)) && currentMode === "MINE") {
    currentMode = "CARD";
    petEl.style.display = "none";
    cardArea.style.display = "block";
    mainBtn.style.display = "none";
    setupFateCards();
  }
  // 效果持續時間結束判定
  if (((depth >= 950 && depth < 1000) || (depth >= 1850 && depth < 1950)) && clickPower !== 10) {
    clickPower = 10; alert("魔法失效，恢復正常速度！");
  }
  if (depth >= 2000 && currentMode !== "END") {
    currentMode = "END"; petEl.innerText = "🐉"; petEl.classList.add("dragon-active"); container.classList.add("shake-effect");
    statusText.innerText = "狀態: 傳說覺醒"; mainBtn.style.display = "none"; resetBtn.style.display = "inline-block"; alert("抵達終點！");
  }
}

function triggerBoss(emoji, name, hp) {
  currentMode = "BATTLE"; bossCount++;
  petEl.innerText = emoji; enemyName.innerText = `⚠️ 警告：${name}出現！`;
  enemyHP = hp; maxHP = hp; hpEl.innerText = hp; maxHpEl.innerText = hp;
  hpFill.style.width = "100%"; enemyArea.style.display = "block";
  mainBtn.innerText = `攻擊${name}`; mainBtn.classList.add("attack");
}

function processAttack() {
  enemyHP--; hpEl.innerText = enemyHP;
  hpFill.style.width = (enemyHP / maxHP * 100) + "%";
  // 紫色閃爍
  container.classList.add("hit-flash"); setTimeout(() => container.classList.remove("hit-flash"), 100);

  if (enemyHP <= 0) {
    spawnDebris(bossCount === 1 ? "🦴" : "🔥");
    currentMode = "MINE"; enemyArea.style.display = "none"; mainBtn.innerText = "挖掘";
    mainBtn.classList.remove("attack"); petEl.innerText = hasEvolved ? "🐥" : "🐣";
    alert("強敵已擊敗！");
    processMine();
  }
}

function setupFateCards() {
  const isLeftGood = Math.random() < 0.5;
  const onChoice = (isDouble) => {
    cardCount++;
    if (cardCount === 1) { // 第一次翻牌數值
      clickPower = isDouble ? 20 : 5;
      alert(isDouble ? "命運青睞！(每次+20)" : "運氣稍差...(每次+5)");
    } else { // 第二次翻牌數值
      clickPower = isDouble ? 25 : 3;
      alert(isDouble ? "神力覺醒！(每次+25)" : "陷入泥沼...(每次+3)");
    }
    currentMode = "MINE"; cardArea.style.display = "none"; petEl.style.display = "block";
    mainBtn.style.display = "inline-block"; mainBtn.innerText = "挖掘";
  };
  document.getElementById('card-left').onclick = () => onChoice(isLeftGood);
  document.getElementById('card-right').onclick = () => onChoice(!isLeftGood);
}

resetBtn.addEventListener('click', () => {
  depth = 0; bossCount = 0; cardCount = 0; clickPower = 10; currentMode = "START"; hasHatched = false; hasEvolved = false;
  depthEl.innerText = "0"; statusText.innerText = "狀態: 等待開始"; petEl.innerText = "🥚";
  progressBar.style.width = "0%"; progressBar.className = "";
  petEl.classList.remove("dragon-active"); container.classList.remove("shake-effect");
  enemyArea.style.display = "none"; cardArea.style.display = "none";
  mainBtn.style.display = "inline-block"; mainBtn.innerText = "點擊後遊戲開始";
  mainBtn.classList.remove("attack"); resetBtn.style.display = "none";
});