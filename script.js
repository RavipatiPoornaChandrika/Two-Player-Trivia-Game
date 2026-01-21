let screenPlayer = document.getElementById("screenPlayer");
let screenCategory = document.getElementById("screenCategory");
let screenQuestion = document.getElementById("screenQuestion");
let screenSummary = document.getElementById("screenSummary");
let screenFinal = document.getElementById("screenFinal");
let player1Input = document.getElementById("player1Input");
let player2Input = document.getElementById("player2Input");
let startGameBtn = document.getElementById("startGameBtn");
let nameError = document.getElementById("nameError");
let categorySelect = document.getElementById("categorySelect");
let startRoundBtn = document.getElementById("startRoundBtn");
let infoText = document.getElementById("infoText");
let scoreText = document.getElementById("scoreText");
let questionText = document.getElementById("questionText");
let optionsBox = document.getElementById("optionsBox");
let answerResult = document.getElementById("answerResult");
let nextBtn = document.getElementById("nextBtn");
let player1Name = "";
let player2Name = "";
let player1Score = 0;
let player2Score = 0;
let roundNumber = 1;
let categories = ["science", "history", "geography", "music", "movies"];
let usedCategories = [];
let selectedCategory = "";
let questions = [];
let questionIndex = 0;
let turnOrder = [
  "Player 1",
  "Player 2",
  "Player 1",
  "Player 2",
  "Player 1",
  "Player 2"
];

function showScreen(screenToShow) {
  screenPlayer.style.display = "none";
  screenCategory.style.display = "none";
  screenQuestion.style.display = "none";
  screenSummary.style.display = "none";
  screenFinal.style.display = "none";

  screenToShow.style.display = "block";
}

startGameBtn.addEventListener("click", function () {
  let p1 = player1Input.value.trim();
  let p2 = player2Input.value.trim();

  if (p1 === "" || p2 === "") {
    nameError.innerText = "Both player names are required";
    return;
  }
  if (p1 === p2) {
    nameError.innerText = "Player names must be different";
    return;
  }

  player1Name = p1;
  player2Name = p2;
  nameError.innerText = "";
  document.getElementById("roundText").innerText = "Round " + roundNumber;
  loadCategories();
  showScreen(screenCategory);
});

function loadCategories() {
  categorySelect.innerHTML = '<option value="">Select Category</option>';

  for (let i = 0; i < categories.length; i++) {
    let cat = categories[i];
    if (!usedCategories.includes(cat)) {
      let option = document.createElement("option");
      option.value = cat;
      option.innerText = cat;
      categorySelect.appendChild(option);
    }
  }
}

startRoundBtn.addEventListener("click", function () {
  if (categorySelect.value === "") {
    alert("Please select a category");
    return;
  }

  selectedCategory = categorySelect.value;
  usedCategories.push(selectedCategory);
  fetchQuestionsForRound(selectedCategory);
  showScreen(screenQuestion);
});

function fetchQuestionsForRound(category) {
  questions = [];
  questionIndex = 0;

  fetch("https://the-trivia-api.com/v2/questions?categories=" + category + "&difficulties=easy&limit=2")
    .then(function (res) { return res.json(); })
    .then(function (easyQ) {

      fetch("https://the-trivia-api.com/v2/questions?categories=" + category + "&difficulties=medium&limit=2")
        .then(function (res) { return res.json(); })
        .then(function (mediumQ) {

          fetch("https://the-trivia-api.com/v2/questions?categories=" + category + "&difficulties=hard&limit=2")
            .then(function (res) { return res.json(); })
            .then(function (hardQ) {

              questions = questions.concat(easyQ, mediumQ, hardQ);
              showQuestion();
            });
        });
    });
}

function showQuestion() {
let q = questions[questionIndex];
let currentTurn = turnOrder[questionIndex];
let currentPlayerName = "";

if (currentTurn === "Player 1") {
  currentPlayerName = player1Name;
} else {
  currentPlayerName = player2Name;
}
infoText.innerText =
  "Round " + roundNumber +
  " | Category: " + selectedCategory.toUpperCase() +
  " | Turn: " + currentPlayerName .toUpperCase()+
  " | Difficulty: " + q.difficulty.toUpperCase();

  scoreText.innerText =
  player1Name + ": " + player1Score + " | " +
  player2Name + ": " + player2Score;
  questionText.innerText = q.question.text;
  optionsBox.innerHTML = "";
  answerResult.innerText = "";
  let allOptions = [];
  allOptions.push(q.correctAnswer);
  for (let i = 0; i < q.incorrectAnswers.length; i++) {
    allOptions.push(q.incorrectAnswers[i]);
  }
shuffleOptions(allOptions);
for (let i = 0; i < allOptions.length; i++) {
  let btn = document.createElement("button");
  let selectedOption = allOptions[i];   
  btn.innerText = selectedOption;
  btn.addEventListener("click", function () {
    handleAnswer(selectedOption);
  });
  optionsBox.appendChild(btn);
}
  nextBtn.disabled = true;
}

function shuffleOptions(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    let temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
}

function handleAnswer(selectedAnswer) {
  let q = questions[questionIndex];

  if (selectedAnswer === q.correctAnswer) {
    answerResult.innerText = "Correct!";
    let points = 0;

    if (q.difficulty === "easy") {
      points = 10;
    } else if (q.difficulty === "medium") {
      points = 15;
    } else if (q.difficulty === "hard") {
      points = 20;
    }
    let currentTurn = turnOrder[questionIndex];
    if (currentTurn === "Player 1") {
      player1Score = player1Score + points;
    } else {
      player2Score = player2Score + points;
    }
  } else {
    answerResult.innerText = "Wrong!";
  }
  let buttons = optionsBox.querySelectorAll("button");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
  }
  nextBtn.disabled = false;
}

nextBtn.addEventListener("click", function () {
  questionIndex++;
  if (questionIndex < questions.length) {
    showQuestion();
  } else {
     showRoundSummary();
  }
}
);

function showRoundSummary() {
  document.getElementById("summaryScore").innerText =
    player1Name + ": " + player1Score + " | " +
    player2Name + ": " + player2Score;
  if (usedCategories.length === categories.length) {
    document.getElementById("nextRoundBtn").disabled = true;
  } else {
    document.getElementById("nextRoundBtn").disabled = false;
  }
  showScreen(screenSummary);
}

document.getElementById("nextRoundBtn").addEventListener("click", function () {
  roundNumber = roundNumber + 1;
  document.getElementById("roundText").innerText = "Round " + roundNumber;
  loadCategories();
  showScreen(screenCategory);
});

document.getElementById("endGameBtn").addEventListener("click", function () {
  let finalMessage = "";
  if (player1Score > player2Score) {
    finalMessage = player1Name + " wins!";
  } else if (player2Score > player1Score) {
    finalMessage = player2Name + " wins!";
  } else {
    finalMessage = "It's a Draw!";
  }
  document.getElementById("finalResultText").innerText =
    player1Name + ": " + player1Score + "\n" +
    player2Name + ": " + player2Score + "\n\n" +
    finalMessage;
  showScreen(screenFinal);
});
