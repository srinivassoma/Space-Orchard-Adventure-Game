
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");

    const shootSound = document.getElementById("shootSound");
    const killSound = document.getElementById("killSound");

    const moneyDisplay = document.getElementById("money");
    const hpDisplay = document.getElementById("hp");

let money = 90;
let baseHP = 10;
    let enemies = [];
    let towers = [];
    let bullets = [];
    let selectedTower = null;
    let waveInProgress = false;

    const fruits = ["🪐", "🚀", "👾", "🌟", "🛰️", "🛸", "🌌"];


    function selectTower(type) {
      selectedTower = type;
      document.getElementById("fastBtn").classList.remove("selected");
      document.getElementById("strongBtn").classList.remove("selected");
      if (type === "fast") document.getElementById("fastBtn").classList.add("selected");
      if (type === "strong") document.getElementById("strongBtn").classList.add("selected");
    }

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

  let cost = selectedTower === "fast" ? 45 : 80;
      if (selectedTower && money >= cost) {
        towers.push({
          x: x,
          y: y,
          type: selectedTower,
          fireRate: selectedTower === "fast" ? 15 : 40,
          damage: selectedTower === "fast" ? 1 : 3,
          timer: 0,
        });
        money -= cost;
        updateUI();
      }
    });

function startWave() {
  if (waveInProgress) return;
  waveInProgress = true;
  // Moderate: medium enemies per wave, spawn at medium speed
  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      enemies.push({
        x: 0,
        y: 50 + Math.random() * 300,
        hp: 7, // Moderate HP
        speed: 0.8 + Math.random() * 0.6, // Slower speed
        emoji: fruits[Math.floor(Math.random() * fruits.length)],
      });
      if (i === 11) waveInProgress = false;
    }, i * 500); // Moderate spawn interval
  }
}

    function updateUI() {
      moneyDisplay.textContent = money;
      hpDisplay.textContent = baseHP;
    }

let gameActive = true;
function gameLoop() {
  if (!gameActive) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw enemies
  enemies.forEach((enemy, index) => {
    enemy.x += enemy.speed;
    ctx.font = "24px Arial";
    ctx.fillText(enemy.emoji, enemy.x, enemy.y);
    if (enemy.x > canvas.width) {
      enemies.splice(index, 1);
      baseHP--;
      updateUI();
      if (baseHP <= 0) {
        gameActive = false;
        document.getElementById("gameOverBlock").style.display = "block";
      }
    }
  });

  // Towers attack
  towers.forEach((tower) => {
    tower.timer++;
    if (tower.timer >= tower.fireRate) {
      const target = enemies.find(e => Math.hypot(e.x - tower.x, e.y - tower.y) < 100);
      if (target) {
        bullets.push({ x: tower.x, y: tower.y, target: target, damage: tower.damage });
        shootSound.currentTime = 0;
        shootSound.play();
        tower.timer = 0;
      }
    }
    ctx.fillStyle = tower.type === "fast" ? "#ff3e3eff" : "#520078ff";
    ctx.beginPath();
    ctx.arc(tower.x, tower.y, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bullets
  bullets.forEach((b, i) => {
    const dx = b.target.x - b.x;
    const dy = b.target.y - b.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 5) {
      b.target.hp -= b.damage;
      bullets.splice(i, 1);
      if (b.target.hp <= 0) {
        enemies.splice(enemies.indexOf(b.target), 1);
        money += 10; // Moderate: balanced reward per kill
        killSound.currentTime = 0;
        killSound.play();
        updateUI();
      }
    } else {
      b.x += dx / dist * 5;
      b.y += dy / dist * 5;
      b.x += dx / dist * 5;
      b.y += dy / dist * 5;
      ctx.font = "20px Arial";
      ctx.fillText("✨", b.x, b.y);
    }
  });

  requestAnimationFrame(gameLoop);
}


updateUI();
gameLoop();

function restartGame() {
  // Reset all game variables
  money = 90;
  baseHP = 10;
  enemies = [];
  towers = [];
  bullets = [];
  selectedTower = null;
  waveInProgress = false;
  gameActive = true;
  updateUI();
  document.getElementById("gameOverBlock").style.display = "none";
  gameLoop();
}