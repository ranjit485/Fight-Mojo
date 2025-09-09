const API_URL = "/predict";

// Manual emoji list
const allEmojis = ["😭","❤️","🐱","💍","🥊","😡","🔥","👑","😈","😂","😉","😎","😱","🍑","💋","💌","💘","💝","💖","💗","💓","💞","💕","💟","❣️","💔","🧡","💛","💚","💙","💜","🤎","🖤","🤍","🍏","🍎","🍐","🍊","🍋","🍌","🍉","🍇","🍓","🍈","🍒","🥭","🍍","🥥","🥝","🍅","🍆","🥑","🥦","🥬","🥒","🌶️","🌽","🥕","🧄","🧅","🥔","🍠","🥐","🥯","🍞","🥖","🤯","😇","👻","🤡","💩","👀","😋","🤤","🤩","🤑","🤪","😤","😜","😝","😛","🤔","😏","🙃","😶","😐","😑","😒","😳","🥵","🥶","🥳","😵","😲","🤫","🤭","🤐","👋","🤚","🖐️","✋","🖖","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆","🖕","👇","☝️","👍","👎","✊","👊","🤛","🤜","👏","🙌","👐","🤲","🙏","✍️","💪","🦾","🦵","🦶"];

// Split into 4 stages
const stageSize = Math.ceil(allEmojis.length / 4);
const emojiBarContainer = document.getElementById('emoji-bar-container');
for (let i = 0; i < 4; i++) {
  const stage = document.createElement('div');
  stage.className = 'emoji-stage';
  allEmojis.slice(i * stageSize, (i + 1) * stageSize).forEach(e => {
    const span = document.createElement('span');
    span.textContent = e;
    span.addEventListener('click', () => {
      const input = document.getElementById('user-input');
      input.value += e;
      input.focus();
    });
    stage.appendChild(span);
  });
  emojiBarContainer.appendChild(stage);
}

// Dark mode toggle
const darkToggle = document.getElementById('dark-toggle');
darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  darkToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
});

// Send message
async function sendMessage() {
  const inputBox = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");
  const userText = inputBox.value.trim();
  if (!userText) return;

  const userMsg = document.createElement("div");
  userMsg.className = "message user";
  userMsg.textContent = userText;
  chatBox.appendChild(userMsg);
  inputBox.value = '';
  chatBox.scrollTop = chatBox.scrollHeight;

  const typing = document.createElement("div");
  typing.className = "message bot";
  typing.textContent = "Typing...";
  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({"emojis":[userText],"max_length":20,"num_return_sequences":1})
    });
    const data = await res.json();
    typing.remove();

    if (!data.length) {
      const noResp = document.createElement("div");
      noResp.className = "message bot";
      noResp.textContent = "❌ No match found!";
      chatBox.appendChild(noResp);
      chatBox.scrollTop = chatBox.scrollHeight;
      return;
    }

    for (let item of data) {
      const emojiBubble = document.createElement("div");
      emojiBubble.className = "message bot fight-emoji";
      emojiBubble.textContent = item.output;
      chatBox.appendChild(emojiBubble);
      chatBox.scrollTop = chatBox.scrollHeight;
      await new Promise(r => setTimeout(r, 500));

      const sentenceBubble = document.createElement("div");
      sentenceBubble.className = "message bot";
      sentenceBubble.textContent = item.sentence || "";
      chatBox.appendChild(sentenceBubble);
      chatBox.scrollTop = chatBox.scrollHeight;
    }
  } catch (err) {
    typing.remove();
    const errMsg = document.createElement("div");
    errMsg.className = "message bot";
    errMsg.textContent = "⚠️ Error fetching prediction!";
    chatBox.appendChild(errMsg);
  }
}

// Enter key support
document.getElementById("user-input").addEventListener("keypress", e => {
  if (e.key === "Enter") { e.preventDefault(); sendMessage(); }
});
