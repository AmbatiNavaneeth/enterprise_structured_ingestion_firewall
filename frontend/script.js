const API_URL = "http://127.0.0.1:8000/analyze";

const STORAGE_KEY = "ai_support_conversations";
const ACTIVE_CHAT_KEY = "ai_support_active_chat";

// DOM ELEMENTS

const newChatBtn = document.getElementById("newChatBtn");
const newChatTopBtn = document.getElementById("newChatTopBtn");
const welcomeSection = document.getElementById("welcomeSection");
const messagesContainer = document.getElementById("messages");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const suggestionCards = document.getElementById("suggestionCards");
const insightsContent = document.getElementById("insightsContent");
const recentChats = document.getElementById("recentChats");

const connectionStatus = document.querySelector(".connection-status");
const statusDot = document.querySelector(".status-dot");
const statusText = connectionStatus.querySelector("strong");
const modelStatus = connectionStatus.querySelector("small");
const insightsIndicator = document.querySelector(".insights-indicator");

// APPLICATION STATE

let conversations = loadConversations();
let activeConversationId = localStorage.getItem(ACTIVE_CHAT_KEY);
let isSending = false;


// STORAGE

function loadConversations() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return [];
        }

        const parsed = JSON.parse(saved);

        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {
        console.error("Could not load conversations:", error);
        return [];
    }
}


function saveToStorage() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(conversations)
    );

    localStorage.setItem(
        ACTIVE_CHAT_KEY,
        activeConversationId || ""
    );
}


// CONVERSATION FUNCTIONS

function getActiveConversation() {
    return conversations.find(
        chat => chat.id === activeConversationId
    );
}


function createConversation() {
    const conversation = {
        id: crypto.randomUUID(),
        title: "New Conversation",
        messages: [],
        updatedAt: new Date().toISOString()
    };

    conversations.unshift(conversation);

    activeConversationId = conversation.id;

    saveToStorage();
    renderRecentChats();

    return conversation;
}


function createMessage(role, content, extra = {}) {
    return {
        id: crypto.randomUUID(),
        role,
        content,
        analysis: extra.analysis || null,
        token_metadata: extra.token_metadata || null,
        rawResponse: extra.rawResponse || null,
        createdAt: new Date().toISOString()
    };
}


function addMessageToConversation(message) {
    const conversation = getActiveConversation();

    if (!conversation) {
        return;
    }

    conversation.messages.push(message);
    conversation.updatedAt = new Date().toISOString();

    // Use the first user message as the chat title.
    if (
        message.role === "user" &&
        conversation.title === "New Conversation"
    ) {
        conversation.title =
            message.content.length > 30
                ? message.content.substring(0, 30) + "..."
                : message.content;
    }

    saveToStorage();
    renderRecentChats();
}


// MESSAGE DISPLAY

function addMessageToUI(message) {
    const messageElement = document.createElement("div");

    messageElement.className = `message ${message.role}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = message.role === "user" ? "U" : "✦";

    const contentWrapper = document.createElement("div");
    contentWrapper.className = "message-content";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = message.content;

    const time = document.createElement("div");
    time.className = "message-time";

    time.textContent = new Date(
        message.createdAt
    ).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    contentWrapper.appendChild(bubble);
    contentWrapper.appendChild(time);

    messageElement.appendChild(avatar);
    messageElement.appendChild(contentWrapper);

    messagesContainer.appendChild(messageElement);

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}


function renderConversation(conversation) {
    messagesContainer.innerHTML = "";

    if (!conversation || conversation.messages.length === 0) {
        welcomeSection.style.display = "block";
        showEmptyInsights();
        return;
    }

    welcomeSection.style.display = "none";

    conversation.messages.forEach(message => {
        addMessageToUI(message);
    });

    // Show the latest assistant response in the insights panel.
    const latestAssistantMessage = [...conversation.messages]
        .reverse()
        .find(message => message.role === "assistant");

    if (
        latestAssistantMessage &&
        latestAssistantMessage.rawResponse
    ) {
        updateInsights(latestAssistantMessage.rawResponse);
    } else {
        showEmptyInsights();
    }
}


// LOADING MESSAGE

function showLoadingMessage() {
    const loadingElement = document.createElement("div");

    loadingElement.className = "message assistant";
    loadingElement.id = "loadingMessage";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = "✦";

    const content = document.createElement("div");
    content.className = "message-content";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    const loadingText = document.createElement("span");
    loadingText.className = "typing-dots";
    loadingText.textContent = "Analysing your message";

    bubble.appendChild(loadingText);
    content.appendChild(bubble);

    loadingElement.appendChild(avatar);
    loadingElement.appendChild(content);

    messagesContainer.appendChild(loadingElement);

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}


function removeLoadingMessage() {
    const loadingElement = document.getElementById("loadingMessage");

    if (loadingElement) {
        loadingElement.remove();
    }
}


// SEND MESSAGE

async function sendMessage() {
    const message = messageInput.value.trim();

    if (!message || isSending) {
        return;
    }

    if (message.length < 5) {
        alert("Please enter at least 5 characters.");
        return;
    }

    if (message.length > 5000) {
        alert("Message cannot exceed 5000 characters.");
        return;
    }

    isSending = true;
    sendBtn.disabled = true;

    welcomeSection.style.display = "none";

    let conversation = getActiveConversation();

    if (!conversation) {
        conversation = createConversation();
    }

    // Save and display the user's message.
    const userMessage = createMessage("user", message);

    addMessageToConversation(userMessage);
    addMessageToUI(userMessage);

    messageInput.value = "";
    messageInput.style.height = "auto";

    showLoadingMessage();

    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || data.message || "Something went wrong."
            );
        }

        // Match the actual backend response structure.
        const answer = data.answer;
        const analysis = data.analysis;
        const tokenMetadata = data.token_metadata;

        if (
            typeof answer !== "string" ||
            !analysis ||
            !tokenMetadata
        ) {
            throw new Error("Unexpected response format from backend.");
        }

        const assistantMessage = createMessage(
            "assistant",
            answer,
            {
                analysis: analysis,
                token_metadata: tokenMetadata,
                rawResponse: data
            }
        );

        removeLoadingMessage();

        addMessageToConversation(assistantMessage);
        addMessageToUI(assistantMessage);

        updateInsights(data);

    } catch (error) {
        console.error("API error:", error);

        removeLoadingMessage();

        const errorMessage = createMessage(
            "assistant",
            `Sorry, I couldn't process your request. ${error.message}`
        );

        addMessageToUI(errorMessage);

    } finally {
        isSending = false;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}


// INSIGHTS PANEL

function showEmptyInsights() {
    insightsContent.innerHTML = "";

    insightsIndicator.classList.remove("active");

    const empty = document.createElement("div");
    empty.className = "empty-insights";

    const icon = document.createElement("div");
    icon.className = "empty-insights-icon";
    icon.textContent = "✧";

    const heading = document.createElement("h3");
    heading.textContent = "No analysis yet";

    const description = document.createElement("p");
    description.textContent =
        "Send a message to see its AI analysis and token usage here.";

    empty.appendChild(icon);
    empty.appendChild(heading);
    empty.appendChild(description);

    insightsContent.appendChild(empty);
}


function createInsightCard(title, rows) {
    const card = document.createElement("div");
    card.className = "insight-card";

    const heading = document.createElement("h3");
    heading.textContent = title;

    card.appendChild(heading);

    rows.forEach(([label, value, extraClass]) => {
        if (value === null || value === undefined || value === "") {
            return;
        }

        const row = document.createElement("div");
        row.className = "insight-row";

        const labelElement = document.createElement("span");
        labelElement.textContent = label;

        const valueElement = document.createElement("span");
        valueElement.textContent = value;
        valueElement.className = extraClass || "insight-value";

        row.appendChild(labelElement);
        row.appendChild(valueElement);

        card.appendChild(row);
    });

    return card;
}


function updateInsights(data) {
    if (!data || !data.analysis || !data.token_metadata) {
        showEmptyInsights();
        return;
    }

    insightsContent.innerHTML = "";

    insightsIndicator.classList.add("active");

    const analysis = data.analysis;
    const tokens = data.token_metadata;

    // ANALYSIS CARD

    const riskClass = `risk-${analysis.risk || "low"}`;

    const priorityClass =
        analysis.priority === "urgent"
            ? "priority-urgent"
            : "insight-value";

    const analysisRows = [
        ["Intent", analysis.intent, "insight-value"],
        ["Risk", analysis.risk, riskClass],
        ["Priority", analysis.priority, priorityClass],
        [
            "Amount",
            analysis.amount !== null && analysis.amount !== undefined
                ? analysis.amount
                : null,
            "insight-value"
        ],
        ["Currency", analysis.currency, "insight-value"]
    ];

    const analysisCard = createInsightCard(
        "Customer Analysis",
        analysisRows
    );

    insightsContent.appendChild(analysisCard);


    // TOKEN USAGE CARD
    // These keys match TokenMetadata in the backend schema.

    const tokenRows = [
        ["Input Tokens", tokens.input_tokens],
        ["Output Tokens", tokens.output_tokens],
        ["Total Tokens", tokens.total_tokens]
    ];

    const tokenCard = createInsightCard(
        "Token Usage",
        tokenRows
    );

    insightsContent.appendChild(tokenCard);


    // RAW JSON RESPONSE

    const details = document.createElement("details");
    details.className = "json-details";

    const summary = document.createElement("summary");
    summary.textContent = "View JSON Response";

    const jsonOutput = document.createElement("pre");
    jsonOutput.className = "json-output";
    jsonOutput.textContent = JSON.stringify(data, null, 2);

    const copyButton = document.createElement("button");
    copyButton.className = "copy-json-btn";
    copyButton.textContent = "Copy JSON";

    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(
                JSON.stringify(data, null, 2)
            );

            copyButton.textContent = "Copied!";

            setTimeout(() => {
                copyButton.textContent = "Copy JSON";
            }, 1500);

        } catch (error) {
            console.error("Copy failed:", error);
            copyButton.textContent = "Copy failed";
        }
    });

    details.appendChild(summary);
    details.appendChild(jsonOutput);
    details.appendChild(copyButton);

    insightsContent.appendChild(details);
}


// RECENT CHATS

function renderRecentChats() {
    recentChats.innerHTML = "";

    if (conversations.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-history";
        empty.textContent = "No conversations yet.";

        recentChats.appendChild(empty);
        return;
    }

    conversations.forEach(conversation => {
        const item = document.createElement("div");

        item.className = "chat-history-item";

        if (conversation.id === activeConversationId) {
            item.classList.add("active");
        }

        const openButton = document.createElement("button");
        openButton.className = "chat-history-open";

        openButton.textContent = conversation.title;

        openButton.title = conversation.title;

        openButton.addEventListener("click", () => {
            if (isSending) {
                return;
            }

            activeConversationId = conversation.id;

            saveToStorage();
            renderConversation(conversation);
            renderRecentChats();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-chat-btn";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete conversation";

        deleteButton.addEventListener("click", event => {
            event.stopPropagation();

            deleteConversation(conversation.id);
        });

        item.appendChild(openButton);
        item.appendChild(deleteButton);

        recentChats.appendChild(item);
    });
}


function deleteConversation(id) {
    if (isSending && id === activeConversationId) {
        return;
    }

    conversations = conversations.filter(
        conversation => conversation.id !== id
    );

    if (activeConversationId === id) {
        activeConversationId = null;

        const nextConversation = conversations[0];

        if (nextConversation) {
            activeConversationId = nextConversation.id;
            renderConversation(nextConversation);
        } else {
            messagesContainer.innerHTML = "";
            welcomeSection.style.display = "block";
            showEmptyInsights();
        }
    }

    saveToStorage();
    renderRecentChats();
}


// NEW CHAT

function startNewChat() {
    if (isSending) {
        return;
    }

    const conversation = createConversation();

    messagesContainer.innerHTML = "";

    welcomeSection.style.display = "block";

    showEmptyInsights();

    renderRecentChats();

    messageInput.value = "";
    messageInput.focus();
}


// BACKEND STATUS

async function checkBackendStatus() {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/openapi.json"
        );

        if (!response.ok) {
            throw new Error("Backend is not responding.");
        }

        statusDot.classList.remove("offline");
        statusDot.classList.add("online");

        statusText.textContent = "Backend Connected";
        modelStatus.textContent = "FastAPI is responding";

    } catch (error) {
        console.error("Backend connection error:", error);

        statusDot.classList.remove("online");
        statusDot.classList.add("offline");

        statusText.textContent = "Backend Offline";
        modelStatus.textContent = "Check FastAPI server";
    }
}


// EVENT LISTENERS

sendBtn.addEventListener("click", sendMessage);

newChatBtn.addEventListener("click", startNewChat);

newChatTopBtn.addEventListener("click", startNewChat);


messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});


messageInput.addEventListener("input", () => {
    messageInput.style.height = "auto";

    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 140) + "px";
});


suggestionCards.addEventListener("click", event => {
    const card = event.target.closest(".suggestion-card");

    if (!card || isSending) {
        return;
    }

    const suggestedMessage = card.dataset.message;

    messageInput.value = suggestedMessage;

    sendMessage();
});


// INITIALIZE APPLICATION

function initializeApp() {
    renderRecentChats();

    const savedConversation = conversations.find(
        conversation => conversation.id === activeConversationId
    );

    if (savedConversation) {
        renderConversation(savedConversation);
    } else {
        activeConversationId = null;

        messagesContainer.innerHTML = "";

        welcomeSection.style.display = "block";

        showEmptyInsights();

        saveToStorage();
    }

    checkBackendStatus();
}

initializeApp();