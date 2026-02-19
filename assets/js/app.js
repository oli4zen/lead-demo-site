// --- STATE ---
let leadId = null; // bleibt, aber jetzt korrekt genutzt

// DOM
const chatBox = document.getElementById("chatBox");
const openChatBtn = document.getElementById("openChatBtn");
const closeChatBtn = document.getElementById("closeChatBtn");
const chatLog = document.getElementById("chatLog");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

const leadForm = document.getElementById("leadForm");
const formStatus = document.getElementById("formStatus");

// TODO: hier deine n8n Webhook-URL eintragen
const N8N_WEBHOOK_URL = "https://oli4zen.app.n8n.cloud/webhook/lead-demo";

// UI helpers
function addMsg(text, who = "bot") {
  const div = document.createElement("div");
  div.className = `msg ${who}`;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function openChat() {
  chatBox.classList.remove("hidden");
  chatBox.setAttribute("aria-hidden", "false");

  // Startmessage einmalig
  if (!leadId) {
    leadId = crypto?.randomUUID?.() || String(Date.now());
    addMsg("Hi — kurze Frage: wie schnell antwortet ihr typischerweise auf neue Anfragen?", "bot");
  }
}

function closeChat() {
  chatBox.classList.add("hidden");
  chatBox.setAttribute("aria-hidden", "true");
}

// Events
openChatBtn.addEventListener("click", (e) => {
  e.preventDefault();
  openChat();
});

closeChatBtn.addEventListener("click", closeChat);

// Chat submit
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMsg(text, "me");
  chatInput.value = "";

  // Minimal: nur loggen. Später: an n8n schicken.
  try {
    await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "chat",
        leadId,
        message: text,
        ts: new Date().toISOString(),
      }),
    });
    addMsg("Danke. Letzte Frage: nutzt ihr aktuell WhatsApp, E-Mail oder Formular am meisten?", "bot");
  } catch (err) {
    addMsg("Kurz eine technische Störung. Bitte per Formular oder WhatsApp senden.", "bot");
  }
});

// Lead form submit
leadForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  formStatus.textContent = "Sende…";

  const data = Object.fromEntries(new FormData(leadForm).entries());
  const id = leadId || (crypto?.randomUUID?.() || String(Date.now()));

  try {
    await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "form",
        leadId: id,
        ...data,
        ts: new Date().toISOString(),
      }),
    });
    formStatus.textContent = "Gesendet. Wir melden uns.";
    leadForm.reset();
  } catch (err) {
    formStatus.textContent = "Fehler beim Senden. Bitte E-Mail/WhatsApp nutzen.";
  }
});
