const chatWindow = document.getElementById('ai-chat-window');
const aiInput = document.getElementById('ai-input');
const aiSendBtn = document.getElementById('ai-send-btn');

// Add "Typing..." indicator
function showTyping() {
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.className = 'chat-ai chat-bubble fst-italic text-muted';
    div.id = id;
    div.innerHTML = '<i class="fa-solid fa-ellipsis fa-fade"></i> AI is thinking...';
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return id;
}

function removeTyping(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `chat-bubble chat-${sender}`;
    // Parse Markdown if AI
    if (sender === 'ai') {
        div.innerHTML = marked.parse(text);
    } else {
        div.textContent = text;
    }
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function askAI(query) {
    if (!query && aiInput.value.trim() === "") return;

    const userMessage = query || aiInput.value.trim();
    if (!query) aiInput.value = '';

    appendMessage(userMessage, 'user');
    const typingId = showTyping();

    // Context for the AI
    const totalIncome = document.getElementById('total-income').textContent;
    const totalExpense = document.getElementById('total-expense').textContent;
    const balance = document.getElementById('balance').textContent;

    const context = `
    You are a wise and encouraging Personal Finance Mentor.
    User's Data currently:
    Income: ${totalIncome}
    Expense: ${totalExpense}
    Balance: ${balance}
    
    User Query: ${userMessage}
    
    Provide helpful, short, and actionable financial advice. Use formatting like bullet points if needed.
    `;

    try {
        if (typeof GEMINI_API_KEY === 'undefined' || GEMINI_API_KEY.includes("YOUR_")) {
            throw new Error("Please configure your Gemini API Key in js/config.js");
        }

        // 1. Fetch Available Models uniquely for this key
        const listResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`);
        const listData = await listResponse.json();

        if (listData.error) {
            throw new Error(`API Check Failed: ${listData.error.message}`);
        }

        if (!listData.models) {
            throw new Error("No models available. This usually means the 'Google Generative AI API' is not enabled for this project.");
        }

        // 2. Find a model that supports generation
        const validModel = listData.models.find(m =>
            m.supportedGenerationMethods &&
            m.supportedGenerationMethods.includes('generateContent') &&
            (m.name.includes('gemini') || m.name.includes('flash') || m.name.includes('pro'))
        );

        if (!validModel) {
            throw new Error("No chat models found available for this API key.");
        }

        // 3. Use the found model
        // console.log("Using Model:", validModel.name);
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${validModel.name}:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: context }] }]
            })
        });

        const data = await response.json();
        removeTyping(typingId);

        if (data.candidates && data.candidates[0].content) {
            const aiResponse = data.candidates[0].content.parts[0].text;
            appendMessage(aiResponse, 'ai');
        } else if (data.error) {
            appendMessage(`Error with ${validModel.name}: ${data.error.message}`, 'ai');
        } else {
            appendMessage("Unexpected response from AI.", 'ai');
        }

    } catch (error) {
        removeTyping(typingId);
        let msg = error.message;
        if (msg.includes('API Check Failed')) {
            msg = "API not enabled. Search 'Generative Language API' in Google Cloud Console and enable it.";
        }
        appendMessage(`System Error: ${msg}`, 'ai');
        console.error(error);
    }
}

if (aiSendBtn) {
    aiSendBtn.addEventListener('click', () => askAI());
}

if (aiInput) {
    aiInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') askAI();
    });
}
