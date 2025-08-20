let questions = [];
let answers = [];
let allData = [];
let currentIndex = 0;
let score = 0;
let timerInterval;
let timeLeft = 30;
const MAX_QUESTIONS = 50;

const questionBox = document.getElementById('question-box');
const optionsBox = document.getElementById('options-box');
const progressBox = document.getElementById('progress');
const scoreBox = document.getElementById('score');

const timerBox = document.createElement('div');
timerBox.id = 'timer';
timerBox.style.margin = '10px';
timerBox.style.fontSize = '18px';
questionBox.after(timerBox);

const nextBtn = document.createElement('button');
nextBtn.textContent = 'Next Question';
nextBtn.style.marginTop = '20px';
nextBtn.style.padding = '10px 20px';
nextBtn.style.display = 'none';
nextBtn.onclick = () => {
  currentIndex++;
  nextBtn.style.display = 'none';
  clearInterval(timerInterval);
  showQuestion();
};
document.body.appendChild(nextBtn);

const exitBtn = document.createElement('button');
exitBtn.textContent = 'Exit Game';
exitBtn.style.marginTop = '10px';
exitBtn.style.padding = '10px 20px';
exitBtn.onclick = showExitScreen;
document.body.appendChild(exitBtn);

const winSound = new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_891e682f47.mp3');

async function loadGameData() {
  try {
    const qRes = await fetch('questions.json');
    const aRes = await fetch('answers.json');
    if (!qRes.ok || !aRes.ok) throw new Error('File load failed');

    const allQuestions = await qRes.json();
    const allAnswers = await aRes.json();

    allData = allQuestions.map(q => ({
      ...q,
      correct_answer: allAnswers.find(a => a.id === q.id)?.correct_answer || ""
    })).filter(item => item.correct_answer !== "");

    shuffleArray(allData);
    questions = allData.slice(0, MAX_QUESTIONS);
    currentIndex = 0;
    showQuestion();
  } catch (err) {
    questionBox.textContent = '❌ Error loading data. Use Live Server or fix paths.';
    console.error(err);
  }
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function showExitScreen() {
  clearInterval(timerInterval);
  document.body.innerHTML = `
    <div class="game-container">
      <h1 class="title">🎙️ Kaun Banega Genius? 💡</h1>
      <p style="font-size: 1.3em; margin-top: 20px">Do you want to play Kaun Banega Genius?</p>
      <button onclick="location.reload()" style="padding:10px 20px; margin-top:20px">Play Again</button>
    </div>
  `;
}

function showQuestion() {
  if (currentIndex >= questions.length) {
    questionBox.textContent = `🎉 Congratulations! You completed the quiz.`;
    winSound.play();
    optionsBox.innerHTML = '';
    progressBox.textContent = '';
    nextBtn.style.display = 'none';
    timerBox.textContent = '';
    scoreBox.innerHTML = `Your Score: ${score} / ${questions.length}<br><button onclick='location.reload()'>Play Again</button>`;
    return;
  }

  const q = questions[currentIndex];
  questionBox.textContent = q.question;
  optionsBox.innerHTML = '';
  timeLeft = 30;
  startTimer();

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = `${String.fromCharCode(65 + i)}. ${opt}`;
    btn.onclick = () => {
      clearInterval(timerInterval);
      checkAnswer(btn, opt);
    };
    optionsBox.appendChild(btn);
  });

  progressBox.textContent = `Question ${currentIndex + 1} / ${MAX_QUESTIONS}`;
  scoreBox.textContent = `Score: ${score}`;
}

function startTimer() {
  timerBox.textContent = `⏳ Time left: ${timeLeft}s`;
  timerInterval = setInterval(() => {
    timeLeft--;
    timerBox.textContent = `⏳ Time left: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      document.body.innerHTML = `
        <div class="game-container">
          <h1 class="title">⏰ Time Ran Out!</h1>
          <p style="font-size: 1.2em; margin-top: 20px">Sorry, you ran out of time.</p>
          <button onclick="location.reload()" style="padding:10px 20px; margin-top:20px">Try Again</button>
        </div>
      `;
    }
  }, 1000);
}

function checkAnswer(btn, selectedText) {
  const correctText = questions[currentIndex].correct_answer;

  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(b => b.disabled = true);

  if (selectedText === correctText) {
    btn.classList.add('correct');
    score++;
    scoreBox.textContent = `Score: ${score}`;
  } else {
    btn.classList.add('wrong');
    const correctBtn = Array.from(buttons).find(b => b.textContent.includes(correctText));
    if (correctBtn) correctBtn.classList.add('correct');
  }

  nextBtn.style.display = 'inline-block';
}

loadGameData();
