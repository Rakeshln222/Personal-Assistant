// DOM Elements
const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');
const calendarDays = document.getElementById('calendar-days');
const currentMonthElement = document.getElementById('current-month');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const eventTitleInput = document.getElementById('event-title');
const eventDateInput = document.getElementById('event-date');
const eventDescInput = document.getElementById('event-desc');
const addEventBtn = document.getElementById('add-event');
const eventsContainer = document.getElementById('events-container');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const notification = document.getElementById('notification');
const assistantContainer = document.querySelector('.assistant-container');
const mouth = document.querySelector('.mouth');

// App State
let currentDate = new Date();
let events = JSON.parse(localStorage.getItem('events')) || [];
let chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];

// Initialize the app
function init() {
    // Set up event listeners
    setupEventListeners();
    
    // Initialize calendar
    renderCalendar();
    
    // Initialize events
    renderEvents();
    
    // Initialize chat
    renderChatHistory();
    
    // Show welcome message
    if (chatHistory.length === 0) {
        addAssistantMessage("Hello! I'm your personal assistant. How can I help you today?");
    }
    
    // Set up mouth animation when talking
    setupMouthAnimation();
}

// Set up event listeners
function setupEventListeners() {
    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const tabId = button.getAttribute('data-tab');
            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
        });
    });
    
    // Calendar navigation
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });
    
    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
    
    // Event form
    addEventBtn.addEventListener('click', addNewEvent);
    
    // Chat functionality
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
    
    // Assistant interaction
    assistantContainer.addEventListener('click', () => {
        document.getElementById('chat').classroll.add('active');
        document.querySelector('[data-tab="chat"]').classList.add('active');
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById('chat').classList.add('active');
        userInput.focus();
    });
}

// Calendar functions
function renderCalendar() {
    // Clear previous days
    calendarDays.innerHTML = '';
    
    // Set current month header
    const monthNames = ["January", "February", "March", "April", "May", "June", 
                        "July", "August", "September", "October", "November", "December"];
    currentMonthElement.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    
    // Get first day of month and total days
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    
    // Add empty cells for days before first day
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day empty';
        calendarDays.appendChild(emptyCell);
    }
    
    // Add day cells
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        dayCell.textContent = i;
        
        // Check if this day has any events
        const dayEvents = events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getDate() === i && 
                   eventDate.getMonth() === currentDate.getMonth() && 
                   eventDate.getFullYear() === currentDate.getFullYear();
        });
        
        if (dayEvents.length > 0) {
            dayCell.classList.add('has-event');
            dayCell.addEventListener('click', () => showEventsForDay(dayEvents));
        }
        
        // Highlight today
        if (i === today.getDate() && 
            currentDate.getMonth() === today.getMonth() && 
            currentDate.getFullYear() === today.getFullYear()) {
            dayCell.classList.add('today');
        }
        
        calendarDays.appendChild(dayCell);
    }
}

function showEventsForDay(dayEvents) {
    // Switch to events tab
    document.querySelector('[data-tab="events"]').click();
    
    // Filter and show events
    const filteredEvents = dayEvents.map(event => `
        <div class="event-item">
            <h4>${event.title}</h4>
            <div class="event-date">${formatDateTime(event.date)}</div>
            <div class="event-desc">${event.description}</div>
            <button class="delete-event" data-id="${event.id}"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
    
    eventsContainer.innerHTML = filteredEvents;
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-event').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteEvent(button.getAttribute('data-id'));
        });
    });
}

// Event functions
function renderEvents() {
    if (events.length === 0) {
        eventsContainer.innerHTML = '<p>No events scheduled yet. Add one above!</p>';
        return;
    }
    
    // Sort events by date
    events.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const eventsHTML = events.map(event => `
        <div class="event-item">
            <h4>${event.title}</h4>
            <div class="event-date">${formatDateTime(event.date)}</div>
            <div class="event-desc">${event.description}</div>
            <button class="delete-event" data-id="${event.id}"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
    
    eventsContainer.innerHTML = eventsHTML;
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-event').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteEvent(button.getAttribute('data-id'));
        });
    });
}

function addNewEvent() {
    const title = eventTitleInput.value.trim();
    const date = eventDateInput.value;
    const description = eventDescInput.value.trim();
    
    if (!title || !date) {
        showNotification('Please fill in all required fields');
        return;
    }
    
    const newEvent = {
        id: Date.now().toString(),
        title,
        date,
        description
    };
    
    events.push(newEvent);
    saveEvents();
    renderEvents();
    renderCalendar();
    
    // Clear form
    eventTitleInput.value = '';
    eventDateInput.value = '';
    eventDescInput.value = '';
    
    showNotification('Event added successfully!');
}

function deleteEvent(id) {
    events = events.filter(event => event.id !== id);
    saveEvents();
    renderEvents();
    renderCalendar();
    showNotification('Event deleted');
}

function saveEvents() {
    localStorage.setItem('events', JSON.stringify(events));
}

// Chat functions
function renderChatHistory() {
    if (chatHistory.length === 0) return;
    
    chatMessages.innerHTML = '';
    chatHistory.forEach(message => {
        if (message.role === 'user') {
            addUserMessage(message.content);
        } else {
            addAssistantMessage(message.content);
        }
    });
    
    scrollChatToBottom();
}

function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    addUserMessage(message);
    userInput.value = '';
    
    // Simulate typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'message assistant-message typing';
    typingIndicator.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    chatMessages.appendChild(typingIndicator);
    scrollChatToBottom();
    
    // Process message after a short delay
    setTimeout(() => {
        chatMessages.removeChild(typingIndicator);
        processUserMessage(message);
    }, 1000 + Math.random() * 2000); // Random delay for more natural feel
}

function addUserMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message user-message';
    messageElement.textContent = message;
    chatMessages.appendChild(messageElement);
    
    // Add to chat history
    chatHistory.push({ role: 'user', content: message });
    saveChatHistory();
    
    scrollChatToBottom();
}

function addAssistantMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message assistant-message';
    messageElement.textContent = message;
    chatMessages.appendChild(messageElement);
    
    // Add to chat history
    chatHistory.push({ role: 'assistant', content: message });
    saveChatHistory();
    
    scrollChatToBottom();
    
    // Animate mouth when speaking
    animateMouth();
}

function saveChatHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

function scrollChatToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Message processing
function processUserMessage(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check for greetings
    if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
        addAssistantMessage("Hello there! How can I assist you today?");
        return;
    }
    
    // Check for time/date questions
    if (lowerMessage.includes('time') || lowerMessage.includes('date')) {
        const now = new Date();
        addAssistantMessage(`The current time is ${now.toLocaleTimeString()} and the date is ${now.toLocaleDateString()}.`);
        return;
    }
    
    // Check for event-related questions
    if (lowerMessage.includes('event') || lowerMessage.includes('meeting') || lowerMessage.includes('appointment')) {
        if (events.length === 0) {
            addAssistantMessage("You don't have any events scheduled yet. Would you like to add one?");
            return;
        }
        
        const nextEvent = events.sort((a, b) => new Date(a.date) - new Date(b.date))[0];
        const eventTime = formatDateTime(nextEvent.date);
        addAssistantMessage(`Your next event is "${nextEvent.title}" on ${eventTime}. ${nextEvent.description ? `Details: ${nextEvent.description}` : ''}`);
        return;
    }
    
    // Check for help
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
        addAssistantMessage("I can help you manage your events, appointments, and answer questions. Try asking about your schedule or adding a new event!");
        return;
    }
    
    // Default response
    const randomResponses = [
        "I'm not sure I understand. Can you rephrase that?",
        "Interesting! Tell me more about what you need.",
        "I can help you with events and appointments. Would you like to add one?",
        "Let me check on that for you...",
        "How can I assist you with that?"
    ];
    
    addAssistantMessage(randomResponses[Math.floor(Math.random() * randomResponses.length)]);
}

// Helper functions
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showNotification(message) {
    notification.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Mouth animation for assistant
function setupMouthAnimation() {
    // Initial state
    mouth.style.height = '10px';
    mouth.style.borderRadius = '5px';
}

function animateMouth() {
    // Animate mouth when speaking
    let animationCount = 0;
    const maxAnimations = 5 + Math.floor(Math.random() * 5);
    
    const animationInterval = setInterval(() => {
        if (animationCount >= maxAnimations * 2) {
            clearInterval(animationInterval);
            mouth.style.height = '10px';
            mouth.style.borderRadius = '5px';
            return;
        }
        
        if (animationCount % 2 === 0) {
            mouth.style.height = '5px';
            mouth.style.borderRadius = '50%';
        } else {
            mouth.style.height = '10px';
            mouth.style.borderRadius = '5px';
        }
        
        animationCount++;
    }, 200);
}

// Initialize the app
document.addEventListener('DOMContentLoaded', init);