
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const startBtn = document.getElementById("start-btn");
const categorySelect = document.getElementById("category-select");

const questionElement = document.getElementById("question-text");
const answerButtons = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-btn");
const questionNumberText = document.getElementById("question-number");
const scoreDisplay = document.getElementById("score-display");
const progressFill = document.getElementById("progress-fill");
const timerElement = document.getElementById("timer");

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;

// API se naye questions fetch karne ka function
async function fetchNewQuestions() {
    const category = categorySelect.value;
    startBtn.innerText = "Loading Questions... ⏳";
    startBtn.disabled = true;

    try {
        // Open Trivia DB API se 5 random multiple-choice questions lana
        const response = await fetch(`https://opentdb.com/api.php?amount=5&category=${category}&type=multiple`);
        const data = await response.json();

        // API ke data ko hamare format mein convert karna aur options shuffle karna
        questions = data.results.map(item => {
            const formattedAnswers = [
                { text: decodeHTML(item.correct_answer), correct: true },
                ...item.incorrect_answers.map(ans => ({ text: decodeHTML(ans), correct: false }))
            ];
            
            // Options ko random order mein mix karna (Fisher-Yates Shuffle)
            for (let i = formattedAnswers.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [formattedAnswers[i], formattedAnswers[j]] = [formattedAnswers[j], formattedAnswers[i]];
            }

            return {
                question: decodeHTML(item.question),
                answers: formattedAnswers
            };
        });

        startScreen.classList.add("hide");
        quizScreen.classList.remove("hide");
        startQuiz();

    } catch (error) {
        alert("Internet connection check karein! Naye questions load nahi ho paye.");
    } finally {
        startBtn.innerText = "Start Quiz 🚀";
        startBtn.disabled = false;
    }
}

// API se aane wale special symbols (", ') ko clean text mein badalne ke liye
function decodeHTML(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    scoreDisplay.innerText = `Score: ${score}`;
    nextButton.innerText = "Next Question ➔";
    showQuestion();
}

function showQuestion() {
    resetState();
    startTimer();

    let currentQuestion = questions[currentQuestionIndex];
    let questionNo = currentQuestionIndex + 1;
    
    questionNumberText.innerText = `Q ${questionNo}/${questions.length}`;
    questionElement.innerText = `${questionNo}. ${currentQuestion.question}`;
    progressFill.style.width = `${(questionNo / questions.length) * 100}%`;

    currentQuestion.answers.forEach(answer => {
        const button = document.createElement("button");
        button.innerText = answer.text;
        button.classList.add("btn");
        if (answer.correct) {
            button.dataset.correct = answer.correct;
        }
        button.addEventListener("click", selectAnswer);
        answerButtons.appendChild(button);
    });
}

function startTimer() {
    timeLeft = 15;
    timerElement.innerText = `⏳ ${timeLeft}s`;
    timerElement.classList.remove("danger");

    timer = setInterval(() => {
        timeLeft--;
        timerElement.innerText = `⏳ ${timeLeft}s`;

        if (timeLeft <= 5) {
            timerElement.classList.add("danger");
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            autoRevealAnswer();
        }
    }, 1000);
}

// Time khatam hone par apne aap sahi answer dikhana
function autoRevealAnswer() {
    Array.from(answerButtons.children).forEach(button => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        }
        button.disabled = true;
    });
    nextButton.classList.remove("hide");
}

function resetState() {
    clearInterval(timer);
    nextButton.classList.add("hide");
    while (answerButtons.firstChild) {
        answerButtons.removeChild(answerButtons.firstChild);
    }
}

function selectAnswer(e) {
    clearInterval(timer); // Click karte hi timer rok dein
    const selectedBtn = e.target;
    const isCorrect = selectedBtn.dataset.correct === "true";

    if (isCorrect) {
        selectedBtn.classList.add("correct");
        score++;
        scoreDisplay.innerText = `Score: ${score}`;
    } else {
        selectedBtn.classList.add("wrong");
    }

    Array.from(answerButtons.children).forEach(button => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        }
        button.disabled = true;
    });

    nextButton.classList.remove("hide");
}

function showScore() {
    resetState();
    timerElement.innerText = "Done!";
    questionNumberText.innerText = "Result";
    questionElement.innerText = `Shandar! Aapne ${questions.length} mein se ${score} sahi jawab diye! 🎉`;
    nextButton.innerText = "Play New Quiz 🔄";
    nextButton.classList.remove("hide");
}

startBtn.addEventListener("click", fetchNewQuestions);

nextButton.addEventListener("click", () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else if (currentQuestionIndex === questions.length) {
        showScore();
    } else {
        // Wapas category screen par bhejein taaki naye questions load ho sakein
        quizScreen.classList.add("hide");
        startScreen.classList.remove("hide");
    }
});