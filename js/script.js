const toggleBtn = document.querySelector(".toggle-sidebar");
const sidebar = document.querySelector(".sidebar");
const chatList = document.querySelector(".chat-list");
const newChatBtn = document.querySelector(".new-chat-btn");
const messagesContainer = document.querySelector(".messages");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const body = document.body;

const url = "http://127.0.0.1:5000/";
let chatSelected = "";

async function initialize() {
  listChat = await listenChatListClicks();
  createChatListItem(listChat);
}

// criação de containers
function createChatListItem(json) {
  if (json.length > 0) {
    json.forEach((chat) => {
      const chatItem = document.createElement("div");
      chatItem.classList.add("chat-item");
      const icon = document.createElement("i");
      icon.classList.add("fas", "fa-comments");
      const title = document.createElement("span");
      title.textContent = chat.title;
      chatItem.addEventListener("click", () => {
        chatSelected = chat.name;
        const prev = chatList.querySelector(".chat-item.active");
        if (prev) {
          prev.classList.remove("active");
          prev.style.color = "";
        }
        chatItem.classList.add("active");
        chatItem.style.color = "blue";
        loadChat();
      });
      chatItem.appendChild(icon);
      chatItem.appendChild(title);
      chatList.appendChild(chatItem);
    });
  }
}

function createMessageItem(chatInput) {
  const messageItem = document.createElement("div");
  messageItem.classList.add("message");
  if (chatInput.role === "humam") {
    messageItem.classList.add("user");
  } else {
    messageItem.classList.add("system");
  }
  messageItem.textContent = chatInput.content;
  messagesContainer.appendChild(messageItem);
}

function resetContainer() {
  messagesContainer.innerHTML = "";
  createMessageItem({
    role: "system",
    content: "Olá, Meu nome é Aldo, como posso ajudar com suas finanças",
  });
}

// Funções
async function listenChatListClicks() {
  try {
    const res = await fetch(`${url}conversations`);
    const json = await res.json();
    return json;
  } catch (error) {
    console.error("Error fetching chat list:", error);
    return [];
  }
}

async function responseSystem(messageUser) {
  let urlPost = `${url}chat`;
  if (chatSelected !== "") {
    urlPost = `${url}chat?conv=${chatSelected}`;
  }

  try {
    const message_initial = { role: "ai", content: "Digitando..." };
    createMessageItem(message_initial);
    const res = await fetch(urlPost, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ input: messageUser }),
    });
    const json = await res.json();
    const message = { role: "ai", content: json.output };
    messagesContainer.removeChild(messagesContainer.lastChild);
    createMessageItem(message);
    if (chatSelected === "") {
      chatList.innerHTML = "";
      listChat = await listenChatListClicks();
      createChatListItem(listChat);
    }
    chatSelected = json.name;
  } catch (error) {
    console.error("Error fetching system response:", error);
  }
}

async function loadChat() {
  if (chatSelected !== "") {
    resetContainer();
    const res = await fetch(`${url}conversation/${chatSelected}`);
    const json = await res.json();
    json.forEach((msg) => {
      createMessageItem(msg);
    });
  }
}

// eventos
toggleBtn.addEventListener("click", () => {
  const isMobile = window.matchMedia("(max-width: 600px)").matches;
  if (isMobile) {
    // on mobile we toggle overlay open/close
    const opened = sidebar.classList.toggle("sidebar-open");
    // keep body class in sync for any mobile-specific styling if needed
    document.body.classList.toggle("sidebar-open-body", opened);

    // manage backdrop for mobile: create it when opened, remove when closed
    let backdrop = document.querySelector(".sidebar-backdrop");
    if (opened) {
      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.className = "sidebar-backdrop";
        document.body.appendChild(backdrop);
        // clicking backdrop closes sidebar
        backdrop.addEventListener("click", () => {
          sidebar.classList.remove("sidebar-open");
          document.body.classList.remove("sidebar-open-body");
          backdrop.remove();
        });
      }
    } else {
      if (backdrop) backdrop.remove();
    }
  } else {
    // on desktop use the previous closed class and body helper
    const closed = sidebar.classList.toggle("sidebar-closed");
    document.body.classList.toggle("sidebar-closed-body", closed);
  }
});

if (newChatBtn) {
  newChatBtn.addEventListener("click", () => {
    chatSelected = "";
    resetContainer();
    const prev = chatList.querySelector(".chat-item.active");
    if (prev) {
      prev.classList.remove("active");
      prev.style.color = "";
    }
  });
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = { role: "humam", content: chatInput.value };
  createMessageItem(message);
  chatInput.value = "";
  responseSystem(message.content);
});

initialize();
