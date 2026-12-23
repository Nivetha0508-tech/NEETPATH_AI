
// ==========================================
// NEETPath AI - Main JavaScript
// ==========================================


// 1. STUDY CHAPTERS

const chapters = [
    { id: 1, subject: "Physics", name: "Physical World", duration: "2 hours" },
    { id: 2, subject: "Physics", name: "Units and Measurements", duration: "3 hours" },
    { id: 3, subject: "Physics", name: "Motion in a Straight Line", duration: "4 hours" },
    { id: 4, subject: "Physics", name: "Laws of Motion", duration: "4 hours" },

    { id: 5, subject: "Chemistry", name: "Some Basic Concepts of Chemistry", duration: "3 hours" },
    { id: 6, subject: "Chemistry", name: "Structure of Atom", duration: "3 hours" },
    { id: 7, subject: "Chemistry", name: "Chemical Bonding", duration: "4 hours" },
    { id: 8, subject: "Chemistry", name: "Thermodynamics", duration: "4 hours" },

    { id: 9, subject: "Biology", name: "The Living World", duration: "2 hours" },
    { id: 10, subject: "Biology", name: "Biological Classification", duration: "3 hours" },
    { id: 11, subject: "Biology", name: "Plant Kingdom", duration: "3 hours" },
    { id: 12, subject: "Biology", name: "Animal Kingdom", duration: "4 hours" }
];

let completedChapters = JSON.parse(
    localStorage.getItem("neetCompletedChapters") || "[]"
);


// 2. NAVIGATION

const navigationButtons = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page-section");

function showPage(pageName) {
    pages.forEach(page => {
        page.classList.toggle("active", page.id === pageName);
    });

    navigationButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });
}

navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.goto);
    });
});


// 3. CHAPTER DISPLAY AND PROGRESS

const chapterList = document.getElementById("chapter-list");

function renderChapters(subject = "All") {

    const filteredChapters = chapters.filter(chapter =>
        subject === "All" || chapter.subject === subject
    );

    chapterList.innerHTML = "";

    filteredChapters.forEach(chapter => {

        const isCompleted = completedChapters.includes(chapter.id);

        const card = document.createElement("div");
        card.className = "chapter-card";

        card.innerHTML = `
            <span class="subject-tag">${chapter.subject}</span>
            <h3>${chapter.name}</h3>
            <p>Estimated study time: ${chapter.duration}</p>
            <button
                class="${isCompleted ? "completed" : ""}"
                data-chapter-id="${chapter.id}">
                ${isCompleted ? "✓ Completed" : "Mark as Completed"}
            </button>
        `;

        chapterList.appendChild(card);
    });
}

chapterList.addEventListener("click", event => {

    const button = event.target.closest("[data-chapter-id]");

    if (!button) return;

    const chapterId = Number(button.dataset.chapterId);

    if (completedChapters.includes(chapterId)) {
        completedChapters = completedChapters.filter(
            id => id !== chapterId
        );
    } else {
        completedChapters.push(chapterId);
    }

    localStorage.setItem(
        "neetCompletedChapters",
        JSON.stringify(completedChapters)
    );

    renderChapters(getSelectedSubject());
    updateDashboard();
});


// Subject filters

const filterButtons = document.querySelectorAll(".filter-btn");

function getSelectedSubject() {
    const activeButton = document.querySelector(".filter-btn.active");
    return activeButton ? activeButton.dataset.subject : "All";
}

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        renderChapters(button.dataset.subject);
    });
});


// Dashboard progress

function updateDashboard() {

    const total = chapters.length;
    const completed = completedChapters.length;
    const percentage = Math.round((completed / total) * 100);

    document.getElementById("total-chapters").textContent = total;

    document.getElementById("completed-chapters").textContent = completed;

    document.getElementById("progress-percent").textContent =
        percentage + "%";

    document.getElementById("progress-bar").style.width =
        percentage + "%";

    const progressLabel = document.getElementById("progress-label");

    if (percentage === 0) {
        progressLabel.textContent = "Just getting started";
    } else if (percentage === 100) {
        progressLabel.textContent = "All chapters completed!";
    } else {
        progressLabel.textContent = `${completed} of ${total} chapters completed`;
    }
}


// 4. SAMPLE MOCK TEST

const questions = [
    {
        question: "Which physical quantity has the SI unit of Newton?",
        options: ["Energy", "Force", "Power", "Pressure"],
        answer: 1,
        explanation: "Newton (N) is the SI unit of force."
    },
    {
        question: "What is the atomic number of Carbon?",
        options: ["4", "6", "8", "12"],
        answer: 1,
        explanation: "Carbon has 6 protons, so its atomic number is 6."
    },
    {
        question: "Which organelle is known as the powerhouse of the cell?",
        options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi body"],
        answer: 2,
        explanation: "Mitochondria produce most of the usable energy in the cell."
    },
    {
        question: "Which gas is released during photosynthesis?",
        options: ["Nitrogen", "Oxygen", "Carbon dioxide", "Hydrogen"],
        answer: 1,
        explanation: "Oxygen is released during the light-dependent reactions of photosynthesis."
    },
    {
        question: "What is the chemical formula of water?",
        options: ["CO2", "O2", "H2O", "NaCl"],
        answer: 2,
        explanation: "A water molecule contains two hydrogen atoms and one oxygen atom."
    }
];

let currentQuestion = 0;
let selectedAnswer = null;
let score = 0;
let answeredQuestions = [];

const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const nextButton = document.getElementById("next-question");
const answerFeedback = document.getElementById("answer-feedback");

function loadQuestion() {

    selectedAnswer = null;

    const question = questions[currentQuestion];

    document.getElementById("question-number").textContent =
        `Question ${currentQuestion + 1}`;

    document.getElementById("question-total").textContent =
        `of ${questions.length}`;

    document.getElementById("quiz-progress").style.width =
        `${((currentQuestion + 1) / questions.length) * 100}%`;

    questionText.textContent = question.question;

    answerFeedback.textContent = "";

    optionsContainer.innerHTML = "";

    nextButton.disabled = false;
    nextButton.textContent =
        currentQuestion === questions.length - 1
            ? "Submit Test"
            : "Next Question";

    question.options.forEach((option, index) => {

        const button = document.createElement("button");

        button.className = "option-btn";
        button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;

        button.addEventListener("click", () => selectAnswer(index));

        optionsContainer.appendChild(button);
    });
}


function selectAnswer(index) {

    if (selectedAnswer !== null) return;

    selectedAnswer = index;

    const question = questions[currentQuestion];

    const optionButtons =
        document.querySelectorAll(".option-btn");

    optionButtons.forEach((button, buttonIndex) => {

        button.disabled = true;

        if (buttonIndex === question.answer) {
            button.classList.add("correct");
        }

        if (buttonIndex === index && index !== question.answer) {
            button.classList.add("wrong");
        }
    });

    if (index === question.answer) {

        score += 4;

        answerFeedback.textContent =
            "✓ Correct! " + question.explanation;

        answerFeedback.style.color = "#20a779";

    } else {

        score -= 1;

        answerFeedback.textContent =
            "✗ Not quite. " + question.explanation;

        answerFeedback.style.color = "#d95765";
    }
}


nextButton.addEventListener("click", () => {

    if (selectedAnswer === null) {
        answerFeedback.textContent = "Please select an answer first.";
        answerFeedback.style.color = "#d95765";
        return;
    }

    currentQuestion++;

    if (currentQuestion < questions.length) {
        loadQuestion();
    } else {
        showQuizResult();
    }
});


function showQuizResult() {

    document.getElementById("quiz-container").classList.add("hidden");

    document.getElementById("quiz-result").classList.remove("hidden");

    document.getElementById("final-score").textContent =
        `${score} / 20`;

    document.getElementById("result-message").textContent =
        score >= 15
            ? "Excellent work! Keep learning."
            : score >= 8
                ? "Good effort! Keep practising."
                : "Keep going! Review your mistakes and try again.";
}


document.getElementById("restart-quiz").addEventListener("click", () => {

    currentQuestion = 0;
    score = 0;
    selectedAnswer = null;

    document.getElementById("quiz-result").classList.add("hidden");

    document.getElementById("quiz-container").classList.remove("hidden");

    loadQuestion();
});


// 5. STUDY PLANNER

let studyTasks = JSON.parse(
    localStorage.getItem("neetStudyTasks") || "[]"
);

const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const addTaskButton = document.getElementById("add-task");


function saveTasks() {

    localStorage.setItem(
        "neetStudyTasks",
        JSON.stringify(studyTasks)
    );
}


function renderTasks() {

    taskList.innerHTML = "";

    if (studyTasks.length === 0) {

        taskList.innerHTML =
            '<p style="color:#8992a8;font-size:13px;padding:15px 0;">No study tasks yet. Add your first task!</p>';

        return;
    }

    studyTasks.forEach((task, index) => {

        const item = document.createElement("div");

        item.className = "task-item" +
            (task.completed ? " completed" : "");

        item.innerHTML = `
            <input type="checkbox"
                data-task-index="${index}"
                ${task.completed ? "checked" : ""}>

            <span></span>

            <button class="delete-task"
                data-delete-index="${index}">
                Delete
            </button>
        `;

        item.querySelector("span").textContent = task.text;

        taskList.appendChild(item);
    });
}


function addTask() {

    const taskText = taskInput.value.trim();

    if (!taskText) {
        alert("Please enter a study task.");
        return;
    }

    studyTasks.push({
        text: taskText,
        completed: false
    });

    saveTasks();

    renderTasks();

    taskInput.value = "";
}


addTaskButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        addTask();
    }
});


taskList.addEventListener("change", event => {

    const checkbox = event.target.closest("[data-task-index]");

    if (!checkbox) return;

    const index = Number(checkbox.dataset.taskIndex);

    studyTasks[index].completed = checkbox.checked;

    saveTasks();

    renderTasks();
});


taskList.addEventListener("click", event => {

    const deleteButton = event.target.closest("[data-delete-index]");

    if (!deleteButton) return;

    const index = Number(deleteButton.dataset.deleteIndex);

    studyTasks.splice(index, 1);

    saveTasks();

    renderTasks();
});


// 6. INITIALIZE THE APPLICATION

renderChapters();
updateDashboard();
loadQuestion();
renderTasks();

console.log("NEETPath AI initialized successfully!");


 // ==========================================
 // 7. AI STUDY ASSISTANT - CONVERSATION MEMORY
 // ==========================================

const chatMessages = document.getElementById("chat-messages");
const chatInput = document.getElementById("chat-input");
const sendMessageButton = document.getElementById("send-message");
const clearChatButton = document.getElementById("clear-chat");

const CHAT_HISTORY_KEY = "neetChatHistory";

// Load saved conversation
let chatHistory = [];

try {
    const savedHistory = JSON.parse(
        localStorage.getItem(CHAT_HISTORY_KEY) || "[]"
    );

    if (Array.isArray(savedHistory)) {
        chatHistory = savedHistory.filter(message =>
            message &&
            (message.role === "user" || message.role === "model") &&
            typeof message.text === "string" &&
            message.text.trim() !== "" &&
            message.text.length <= 4000
        );
    }
} catch {
    chatHistory = [];
}

// Keep the initial welcome message
const welcomeMessage =
    chatMessages.querySelector(".ai-message")?.textContent ||
    "Hello! I'm NEETPath AI. How can I help you study today?";

// Display a chat message
function addChatMessage(message, sender) {
    const messageElement = document.createElement("div");

    messageElement.className =
        sender === "user"
            ? "message user-message"
            : "message ai-message";

    messageElement.textContent = message;

    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageElement;
}

// Save conversation in browser storage
function saveChatHistory() {
    localStorage.setItem(
        CHAT_HISTORY_KEY,
        JSON.stringify(chatHistory)
    );
}

// Keep the latest 20 messages
function trimChatHistory() {
    while (chatHistory.length > 20) {
        chatHistory.shift();
    }

    // Ensure the conversation starts with a user message
    while (
        chatHistory.length > 0 &&
        chatHistory[0].role !== "user"
    ) {
        chatHistory.shift();
    }
}

// Restore previous messages when the page loads
chatHistory.forEach(message => {
    addChatMessage(
        message.text,
        message.role === "user" ? "user" : "ai"
    );
});

// Send a message to Gemini
async function sendChatMessage() {
    const message = chatInput.value.trim();

    if (!message || sendMessageButton.disabled) return;

    // Display the user's question
    addChatMessage(message, "user");

    // Add question to conversation history
    chatHistory.push({
        role: "user",
        text: message
    });

    trimChatHistory();
    saveChatHistory();

    chatInput.value = "";
    sendMessageButton.disabled = true;
    sendMessageButton.textContent = "Thinking...";

    const loadingMessage = addChatMessage(
        "Preparing your answer...",
        "ai"
    );

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                history: chatHistory
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.error ||
                "Unable to get an answer."
            );
        }

        const answer =
            data.answer || "Sorry, no answer was returned.";

        loadingMessage.textContent = answer;

        // Add Gemini's answer to conversation history
        chatHistory.push({
            role: "model",
            text: answer
        });

        trimChatHistory();
        saveChatHistory();

    } catch (error) {
        loadingMessage.textContent =
            "Sorry, something went wrong. " + error.message;

        // Remove the unanswered question from saved history
        chatHistory.pop();
        saveChatHistory();

    } finally {
        sendMessageButton.disabled = false;
        sendMessageButton.textContent = "Send ➤";

        chatMessages.scrollTop = chatMessages.scrollHeight;
        chatInput.focus();
    }
}

// Send button
sendMessageButton.addEventListener(
    "click",
    sendChatMessage
);

// Enter to send, Shift + Enter for a new line
chatInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendChatMessage();
    }
});

// Clear conversation
if (clearChatButton) {
    clearChatButton.addEventListener("click", () => {
        chatHistory = [];

        localStorage.removeItem(CHAT_HISTORY_KEY);

        chatMessages.innerHTML = "";

        addChatMessage(welcomeMessage, "ai");
    });
}
