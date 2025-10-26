// ==========================
// Language Flashcards App
// ==========================

// --- Selectors ---
const frontText = document.getElementById("frontText");
const backText = document.getElementById("backText");
const card = document.getElementById("card");
const cardMeta = document.getElementById("cardMeta");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const flipBtn = document.getElementById("flipBtn");
const addCardBtn = document.getElementById("addCardBtn");
const termIn = document.getElementById("termIn");
const defIn = document.getElementById("defIn");
const cardList = document.getElementById("cardList");
const statTotal = document.getElementById("statTotal");
const statMastered = document.getElementById("statMastered");
const statCorrect = document.getElementById("statCorrect");
const statStreak = document.getElementById("statStreak");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const quizArea = document.getElementById("quizArea");
const mcChoices = document.getElementById("mcChoices");
const studyModeBtn = document.getElementById("studyMode");
const quizModeBtn = document.getElementById("quizMode");
const resetStatsBtn = document.getElementById("resetStats");

// --- State ---
let cards = JSON.parse(localStorage.getItem("flashcards") || "[]");
let stats = JSON.parse(localStorage.getItem("stats") || '{"total":0,"mastered":0,"correct":0,"streak":0}');
let current = 0;
let flipped = false;
let mode = "study"; // 'study' or 'quiz'

// --- Functions ---
function saveData() {
  localStorage.setItem("flashcards", JSON.stringify(cards));
  localStorage.setItem("stats", JSON.stringify(stats));
}

function renderStats() {
  statTotal.textContent = cards.length;
  statMastered.textContent = stats.mastered;
  statCorrect.textContent = stats.correct;
  statStreak.textContent = stats.streak;
}

function renderCard() {
  if (cards.length === 0) {
    frontText.textContent = "No cards yet";
    backText.textContent = "Add new words in the sidebar.";
    cardMeta.textContent = "0 / 0";
    return;
  }

  const cardData = cards[current];
  frontText.textContent = cardData.term;
  backText.textContent = cardData.def;
  cardMeta.textContent = `${current + 1} / ${cards.length}`;
  flipped = false;
  card.classList.remove("flipped");

  updateProgress();
  if (mode === "quiz") generateQuiz();
}

function updateProgress() {
  const percent = ((current + 1) / cards.length) * 100;
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${Math.round(percent)}%`;
}

function renderList() {
  cardList.innerHTML = "";
  cards.forEach((c, i) => {
    const div = document.createElement("div");
    div.className = "list-item";
    div.innerHTML = `
      <span>${c.term} — ${c.def}</span>
      <button class="btn small secondary" onclick="deleteCard(${i})">x</button>
    `;
    cardList.appendChild(div);
  });
}

function deleteCard(index) {
  cards.splice(index, 1);
  stats.total = cards.length;
  saveData();
  renderList();
  renderStats();
  if (current >= cards.length) current = cards.length - 1;
  renderCard();
}

function addCard() {
  const term = termIn.value.trim();
  const def = defIn.value.trim();
  if (!term || !def) return alert("Enter both term and definition!");
  cards.push({ term, def, correct: 0 });
  termIn.value = "";
  defIn.value = "";
  saveData();
  renderList();
  renderStats();
  renderCard();
}

function nextCard() {
  if (cards.length === 0) return;
  current = (current + 1) % cards.length;
  renderCard();
}

function prevCard() {
  if (cards.length === 0) return;
  current = (current - 1 + cards.length) % cards.length;
  renderCard();
}

function flipCard() {
  if (cards.length === 0) return;
  flipped = !flipped;
  card.classList.toggle("flipped", flipped);
}

function resetStats() {
  if (!confirm("Reset progress and stats?")) return;
  stats = { total: cards.length, mastered: 0, correct: 0, streak: 0 };
  saveData();
  renderStats();
}

// --- Quiz Functions ---
function setMode(newMode) {
  mode = newMode;
  quizArea.style.display = mode === "quiz" ? "block" : "none";
  studyModeBtn.classList.toggle("active", mode === "study");
  quizModeBtn.classList.toggle("active", mode === "quiz");
  renderCard();
}

function generateQuiz() {
  if (cards.length < 2) {
    mcChoices.innerHTML = `<p>Add at least 2 cards to use quiz mode.</p>`;
    return;
  }

  const correctCard = cards[current];
  const options = [correctCard.def];
  while (options.length < 4) {
    const r = cards[Math.floor(Math.random() * cards.length)].def;
    if (!options.includes(r)) options.push(r);
  }
  options.sort(() => Math.random() - 0.5);

  mcChoices.innerHTML = "";
  options.forEach(opt => {
    const div = document.createElement("div");
    div.className = "choice";
    div.textContent = opt;
    div.onclick = () => checkAnswer(opt === correctCard.def, div);
    mcChoices.appendChild(div);
  });
}

function checkAnswer(isCorrect, element) {
  if (isCorrect) {
    element.classList.add("correct");
    stats.correct++;
    stats.streak++;
    if (cards[current].correct < 1) stats.mastered++;
    cards[current].correct++;
  } else {
    element.classList.add("wrong");
    stats.streak = 0;
  }
  saveData();
  renderStats();
  setTimeout(nextCard, 700);
}

// --- Events ---
addCardBtn.onclick = addCard;
nextBtn.onclick = nextCard;
prevBtn.onclick = prevCard;
flipBtn.onclick = flipCard;
resetStatsBtn.onclick = resetStats;
studyModeBtn.onclick = () => setMode("study");
quizModeBtn.onclick = () => setMode("quiz");

// --- Initialize ---
renderStats();
renderList();
renderCard();
