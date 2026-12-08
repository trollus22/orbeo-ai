(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const app = $("#app");
  const feed = $("#feed");
  const messagesEl = $("#messages");
  const emptyState = $("#emptyState");
  const input = $("#input");
  const composer = $("#composer");
  const sendBtn = $("#sendBtn");
  const agentStatus = $("#agentStatus");
  const chatList = $("#chatList");

  let conversations = [];
  let activeId = null;
  let sending = false;

  // ---- Conversation state ----
  function newConversation(makeActive) {
    const conv = { id: "c_" + Date.now(), title: "Nueva conversación", messages: [] };
    conversations.unshift(conv);
    if (makeActive !== false) activeId = conv.id;
    renderChatList();
    renderMessages();
    return conv;
  }
  function active() {
    return conversations.find((c) => c.id === activeId);
  }

  function renderChatList() {
    chatList.innerHTML = "";
    conversations.forEach((c) => {
      const b = document.createElement("button");
      b.className = "chat-item" + (c.id === activeId ? " active" : "");
      b.textContent = c.title;
      b.onclick = () => {
        activeId = c.id;
        renderChatList();
        renderMessages();
        closeSidebarMobile();
      };
      chatList.appendChild(b);
    });
  }

  // ---- Rendering ----
  function renderMessages() {
    const conv = active();
    messagesEl.innerHTML = "";
    if (!conv || conv.messages.length === 0) {
      emptyState.style.display = "flex";
      messagesEl.style.display = "none";
      return;
    }
    emptyState.style.display = "none";
    messagesEl.style.display = "flex";
    conv.messages.forEach((m) => messagesEl.appendChild(bubbleEl(m.role, m.text)));
    scrollToBottom();
  }

  function bubbleEl(role, text) {
    const wrap = document.createElement("div");
    wrap.className = "msg " + role;
    const b = document.createElement("div");
    b.className = "bubble";
    b.innerHTML = formatText(text);
    wrap.appendChild(b);
    return wrap;
  }

  // Minimal, safe markdown-ish formatting
  function formatText(text) {
    const esc = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    let html = esc.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    // numbered lists
    const lines = html.split("\n");
    let out = "";
    let inOl = false;
    for (const line of lines) {
      const m = line.match(/^\s*(\d+)\.\s+(.*)$/);
      if (m) {
        if (!inOl) { out += "<ol>"; inOl = true; }
        out += "<li>" + m[2] + "</li>";
      } else {
        if (inOl) { out += "</ol>"; inOl = false; }
        out += line + "\n";
      }
    }
    if (inOl) out += "</ol>";
    return out.trim();
  }

  function scrollToBottom() {
    requestAnimationFrame(() => { feed.scrollTop = feed.scrollHeight; });
  }

  function setStatus(txt) {
    if (txt) { agentStatus.textContent = txt; agentStatus.hidden = false; }
    else { agentStatus.hidden = true; }
  }

  // ---- Sending ----
  async function sendMessage(text) {
    if (sending || !text.trim()) return;
    let conv = active();
    if (!conv) conv = newConversation();
    sending = true;

    conv.messages.push({ role: "user", text: text });
    if (conv.messages.length === 1) {
      conv.title = text.length > 34 ? text.slice(0, 34) + "…" : text;
      renderChatList();
    }
    renderMessages();

    // typing indicator
    const typing = document.createElement("div");
    typing.className = "msg agent";
    typing.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(typing);
    scrollToBottom();
    setStatus("Escribiendo…");

    // Client-side mock agent: streams the answer word-by-word, no server.
    await new Promise((resolve) => {
      let agentBubble = null;
      const ensureBubble = () => {
        if (!agentBubble) {
          typing.remove();
          agentBubble = bubbleEl("agent", "");
          messagesEl.appendChild(agentBubble);
        }
      };
      window.OrbeoMock.streamResponse(
        text,
        function onDelta(acc) {
          ensureBubble();
          agentBubble.querySelector(".bubble").innerHTML = formatText(acc);
          scrollToBottom();
        },
        function onDone(fullText) {
          ensureBubble();
          agentBubble.querySelector(".bubble").innerHTML = formatText(fullText);
          conv.messages.push({ role: "agent", text: fullText });
          sending = false;
          setStatus("");
          scrollToBottom();
          resolve();
        }
      );
    });
  }

  // ---- Composer behavior ----
  function autosize() {
    input.style.height = "42px";
    const h = Math.min(input.scrollHeight, 160);
    input.style.height = Math.max(h, 42) + "px";
    sendBtn.hidden = input.value.trim().length === 0;
  }
  input.addEventListener("input", autosize);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  });
  composer.addEventListener("submit", (e) => { e.preventDefault(); submit(); });
  function submit() {
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    autosize();
    sendMessage(text);
  }

  // Suggestions
  document.querySelectorAll(".suggestion").forEach((s) => {
    s.addEventListener("click", () => sendMessage(s.textContent));
  });

  // New chat buttons
  $("#newChat").addEventListener("click", () => { newConversation(); closeSidebarMobile(); });
  $("#topNewChat").addEventListener("click", () => newConversation());

  // Sidebar toggles
  function openSidebarMobile() { app.classList.add("sidebar-open"); }
  function closeSidebarMobile() { app.classList.remove("sidebar-open"); }
  $("#openSidebar").addEventListener("click", () => {
    if (window.innerWidth <= 900) openSidebarMobile();
    else app.classList.toggle("sidebar-collapsed");
  });
  $("#closeSidebar").addEventListener("click", () => {
    if (window.innerWidth <= 900) closeSidebarMobile();
    else app.classList.add("sidebar-collapsed");
  });
  $("#overlay").addEventListener("click", closeSidebarMobile);

  // ---- Init ----
  newConversation();
  autosize();
  input.focus();
})();
