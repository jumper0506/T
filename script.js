let currentLevel = 0; // 0: random, 2~9: specific table
let currentQuestionIndex = 0;
let score = 0;
const totalQuestions = 10;
let currentAnswer = 0;
let isAcceptingAnswers = false;

// Initialize level buttons (2~9단)
function initLevelButtons() {
  const container = document.getElementById('level-buttons');
  const colors = ['#f368e0', '#ff9f43', '#ee5253', '#0abde3', '#10ac84', '#222f3e', '#5f27cd', '#c8d6e5'];
  
  for (let i = 2; i <= 9; i++) {
    const btn = document.createElement('button');
    btn.className = 'btn-level';
    btn.textContent = `${i}단`;
    btn.style.backgroundColor = colors[i - 2];
    btn.onclick = () => startGame(i);
    container.appendChild(btn);
  }
}

// 화면 전환 함수
function goToScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });
  const target = document.getElementById(screenId);
  target.classList.remove('hidden');
  target.classList.add('active');
}

// 게임 시작
function startGame(level) {
  currentLevel = level === 'random' ? 0 : level;
  currentQuestionIndex = 0;
  score = 0;
  goToScreen('screen-play');
  nextQuestion();
}

// 다음 문제 출제
function nextQuestion() {
  isAcceptingAnswers = true;
  document.getElementById('feedback-msg').classList.remove('active');
  document.getElementById('feedback-msg').classList.add('hidden');
  
  // 프로그레스 바 및 횟수 업데이트
  const progressPercent = ((currentQuestionIndex) / totalQuestions) * 100;
  document.getElementById('progress-bar').style.width = `${progressPercent}%`;
  document.getElementById('question-count').textContent = `${currentQuestionIndex + 1} / ${totalQuestions}`;

  // 문제 생성
  let num1, num2;
  if (currentLevel === 0) {
    num1 = Math.floor(Math.random() * 8) + 2; // 2~9
  } else {
    num1 = currentLevel;
  }
  num2 = Math.floor(Math.random() * 9) + 1; // 1~9

  currentAnswer = num1 * num2;
  document.getElementById('question-text').textContent = `${num1} x ${num2} = ?`;

  // 오답 생성 (정답과 비슷한 값들로)
  const answers = new Set();
  answers.add(currentAnswer);

  while (answers.size < 4) {
    let wrongAnswer = currentAnswer + (Math.floor(Math.random() * 10) - 5);
    if (wrongAnswer < 2 || wrongAnswer === currentAnswer || answers.has(wrongAnswer)) {
      wrongAnswer = (Math.floor(Math.random() * 8) + 2) * (Math.floor(Math.random() * 9) + 1);
    }
    answers.add(wrongAnswer);
  }

  // 섞어서 버튼에 할당
  const shuffledAnswers = Array.from(answers).sort(() => Math.random() - 0.5);
  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`ans-${i}`);
    btn.textContent = shuffledAnswers[i];
  }
}

// 정답 확인
function checkAnswer(btnIndex) {
  if (!isAcceptingAnswers) return;
  isAcceptingAnswers = false;

  const btn = document.getElementById(`ans-${btnIndex}`);
  const chosenAnswer = parseInt(btn.textContent);
  
  const feedbackMsg = document.getElementById('feedback-msg');
  feedbackMsg.className = 'feedback-msg active';

  if (chosenAnswer === currentAnswer) {
    // 정답일 때
    score += 10;
    feedbackMsg.textContent = '정답!!';
    feedbackMsg.classList.add('correct');
    
    // 폭죽 이펙트
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff4757', '#1dd1a1', '#feca57']
    });

  } else {
    // 오답일 때
    feedbackMsg.textContent = '앗! 오답!';
    feedbackMsg.classList.add('wrong');
    
    // 화면 흔들림 이펙트
    const appBox = document.getElementById('app');
    appBox.classList.add('shake-effect');
    setTimeout(() => { appBox.classList.remove('shake-effect'); }, 400);
  }

  // 1초 후 다음 문제로
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < totalQuestions) {
      nextQuestion();
    } else {
      showResult();
    }
  }, 1000);
}

// 결과 화면 표시
function showResult() {
  document.getElementById('progress-bar').style.width = `100%`;
  setTimeout(() => {
    goToScreen('screen-result');
    document.getElementById('final-score').textContent = score;
    
    const resultMsg = document.getElementById('result-message');
    if (score === 100) {
      resultMsg.textContent = "우주 최고 천재! 외계인이 도망갔다!";
      // 대왕 폭죽
      var end = Date.now() + (2 * 1000);
      var colors = ['#bb0000', '#ffffff'];
      (function frame() {
        if (!document.getElementById('screen-result').classList.contains('active')) return;
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: colors });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: colors });
        if (Date.now() < end) { requestAnimationFrame(frame); }
      }());

    } else if (score >= 70) {
      resultMsg.textContent = "참 잘했어요! 조금만 더 해볼까?";
    } else {
      resultMsg.textContent = "앗! 뇌를 뺏겼나?! 다시 한번 더!";
    }
  }, 500);
}

// 앱 초기화 구동
window.onload = () => {
  initLevelButtons();
  goToScreen('screen-start');
};
