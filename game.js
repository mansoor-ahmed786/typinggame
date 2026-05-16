const WORDS = [
  "cat",
  "dog",
  "sun",
  "run",
  "fun",
  "red",
  "box",
  "hat",
  "map",
  "cup",
  "bed",
  "jam",
  "bug",
  "top",
  "yes",
  "no",
  "go",
  "up",
  "we",
  "me",
  "see",
  "the",
  "and",
  "you",
  "mom",
  "dad",
  "big",
  "little",
  "look",
  "play",
  "book",
  "tree",
  "ball",
  "fish",
  "milk",
  "jump",
  "fast",
  "happy",
  "star",
  "home"
];

const playArea = document.querySelector("#playArea");
const wordLayer = document.querySelector("#wordLayer");
const typingInput = document.querySelector("#typingInput");
const startButton = document.querySelector("#startButton");
const resetButton = document.querySelector("#resetButton");
const scoreEl = document.querySelector("#score");
const levelEl = document.querySelector("#level");
const livesEl = document.querySelector("#lives");
const statusText = document.querySelector("#statusText");
const catMascot = document.querySelector("#catMascot");
const mascotWrap = document.querySelector(".mascot-wrap");

let words = [];
let score = 0;
let level = 1;
let lives = 5;
let running = false;
let lastFrame = 0;
let lastSpawn = 0;
let animationId = 0;

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

function levelSpeed() {
  return 24 + level * 8;
}

function spawnGap() {
  return Math.max(980, 2100 - level * 120);
}

function updateHud() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  livesEl.textContent = lives;
}

function setStatus(message) {
  statusText.textContent = message;
}

function startGame() {
  if (running) {
    typingInput.focus();
    return;
  }

  running = true;
  startButton.textContent = "Pause";
  typingInput.disabled = false;
  typingInput.focus();
  setStatus("Type a word before it lands.");
  lastFrame = performance.now();
  lastSpawn = lastFrame - spawnGap();
  animationId = requestAnimationFrame(tick);
}

function pauseGame() {
  running = false;
  startButton.textContent = "Start";
  cancelAnimationFrame(animationId);
  setStatus("Paused. Press Start when you are ready.");
}

function resetGame() {
  running = false;
  cancelAnimationFrame(animationId);
  words.forEach((word) => word.element.remove());
  words = [];
  score = 0;
  level = 1;
  lives = 5;
  typingInput.value = "";
  typingInput.disabled = false;
  startButton.textContent = "Start";
  updateHud();
  setStatus("Press Start and help Sunny Cat catch words.");
  typingInput.focus();
}

function createWord(now) {
  const areaWidth = playArea.clientWidth;
  const text = randomWord();
  const element = document.createElement("div");
  element.className = "falling-word";
  element.textContent = text;
  wordLayer.append(element);

  const width = element.offsetWidth || 80;
  const x = Math.max(8, Math.random() * (areaWidth - width - 16));
  const word = {
    text,
    x,
    y: -54,
    speed: levelSpeed() + Math.random() * 10,
    element,
    bornAt: now
  };

  words.push(word);
  renderWord(word);
}

function renderWord(word) {
  word.element.style.setProperty("--x", `${word.x}px`);
  word.element.style.setProperty("--y", `${word.y}px`);
}

function tick(now) {
  if (!running) {
    return;
  }

  const deltaSeconds = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (now - lastSpawn > spawnGap()) {
    createWord(now);
    lastSpawn = now;
  }

  const landingY = playArea.clientHeight * 0.8 - 48;
  words.forEach((word) => {
    word.y += word.speed * deltaSeconds;
    renderWord(word);
  });

  const missed = words.filter((word) => word.y > landingY);
  if (missed.length) {
    missed.forEach(removeWord);
    lives = Math.max(0, lives - missed.length);
    updateHud();
    setStatus(lives > 0 ? "Oops, try the next word." : "Game over. Press Reset to play again.");
    if (lives === 0) {
      endGame();
      return;
    }
  }

  highlightMatches();
  animationId = requestAnimationFrame(tick);
}

function removeWord(word) {
  words = words.filter((item) => item !== word);
  word.element.remove();
}

function popWord(word) {
  words = words.filter((item) => item !== word);
  word.element.classList.add("pop");
  window.setTimeout(() => word.element.remove(), 170);
}

function cheerCat() {
  catMascot.classList.remove("cheer");
  mascotWrap.classList.remove("cheer");
  void catMascot.offsetWidth;
  catMascot.classList.add("cheer");
  mascotWrap.classList.add("cheer");
}

function levelUpIfNeeded() {
  const nextLevel = Math.min(10, Math.floor(score / 5) + 1);
  if (nextLevel !== level) {
    level = nextLevel;
    setStatus(`Level ${level}! The words are faster now.`);
  }
}

function findTypedWord(value) {
  return words
    .filter((word) => word.text === value)
    .sort((a, b) => b.y - a.y)[0];
}

function highlightMatches() {
  const value = typingInput.value.trim().toLowerCase();
  words.forEach((word) => {
    const isMatch = value.length > 0 && word.text.startsWith(value);
    word.element.classList.toggle("matching", isMatch);
  });
}

function handleTyping() {
  const value = typingInput.value.trim().toLowerCase();
  const match = findTypedWord(value);

  if (!match) {
    highlightMatches();
    return;
  }

  score += 1;
  typingInput.value = "";
  popWord(match);
  cheerCat();
  levelUpIfNeeded();
  updateHud();

  if (score % 5 !== 0) {
    setStatus(["Great!", "Nice typing!", "Sunny Cat says yay!", "You got it!"][score % 4]);
  }
}

function endGame() {
  running = false;
  startButton.textContent = "Start";
  typingInput.disabled = true;
  cancelAnimationFrame(animationId);
}

startButton.addEventListener("click", () => {
  if (lives === 0) {
    resetGame();
  }

  if (running) {
    pauseGame();
  } else {
    startGame();
  }
});

resetButton.addEventListener("click", resetGame);
typingInput.addEventListener("input", handleTyping);

typingInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !running) {
    startGame();
  }
});

window.addEventListener("resize", () => {
  const maxX = Math.max(8, playArea.clientWidth - 90);
  words.forEach((word) => {
    word.x = Math.min(word.x, maxX);
    renderWord(word);
  });
});

updateHud();
