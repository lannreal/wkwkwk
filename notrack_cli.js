const readline = require('readline');
const fs = require('fs');
const path = require('path');
const http = require('http');

const COOKIE = "si_usr_id=54MKqMzC_10GRwc; si_ses_id=54MKqMzC_10GRwc; uid=6cfe2d14-d522-4ee9-b135-deb9a0dbc9ec";

const headers = {
  "accept": "*/*",
  "accept-language": "en-US,en;q=0.9,id;q=0.8",
  "cookie": COOKIE,
  "origin": "https://notrack.ai",
  "referer": "https://notrack.ai/chat",
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36"
};

const AGENTS = {
  "1": { code: "C", name: "NoTrack AI" },
  "2": { code: "B", name: "ChatGPT" },
  "3": { code: "A", name: "Minimax" }
};

const AGENT_NAMES = {
  "C": "NoTrack AI",
  "B": "ChatGPT",
  "A": "Minimax",
  "F": "Synthesis",
  "syn": "Synthesis",
  "consensus": "Consensus"
};

const MODES = {
  "1": { code: "usual", name: "usual" },
  "2": { code: "debate", name: "debate" }
};

const PERSONAS = {
  "1": { code: "normal", name: "normal" },
  "2": { code: "concise", name: "concise" },
  "3": { code: "detailed", name: "detailed" },
  "4": { code: "creative", name: "creative" }
};

// Smooth Animation Themes
const SPINNER_THEMES = {
  "1": { name: "Dots (Smooth)", frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'], interval: 70 },
  "2": { name: "Breathing Pulse", frames: ['░', '▒', '▓', '█', '▓', '▒'], interval: 100 },
  "3": { name: "Bouncing Bar", frames: ['[=   ]', '[ =  ]', '[  = ]', '[   =]', '[  = ]', '[ =  ]'], interval: 90 },
  "4": { name: "Clock Spinner", frames: ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'], interval: 80 },
  "5": { name: "Arrows Motion", frames: ['←', '↖', '↑', '↗', '→', '↘', '↓', '↙'], interval: 70 }
};

let activeSpinnerTheme = SPINNER_THEMES["1"];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function createSpinner(initialMessage, theme = activeSpinnerTheme) {
  const frames = theme.frames;
  let i = 0;
  let message = initialMessage;

  const timer = setInterval(() => {
    if (process.stdout.isTTY) {
      process.stdout.write(`\r\x1b[K${frames[i % frames.length]} ${message}`);
    }
    i++;
  }, theme.interval);

  return {
    update(newMessage) {
      if (message !== newMessage) {
        message = newMessage;
        if (process.stdout.isTTY) {
          process.stdout.write(`\r\x1b[K${frames[i % frames.length]} ${message}`);
        }
      }
    },
    stop(clearLine = true) {
      clearInterval(timer);
      if (clearLine && process.stdout.isTTY) {
        process.stdout.write('\r\x1b[K');
      }
    }
  };
}

async function uploadBuffer(fileBuffer, fileName, mimeType = "application/octet-stream") {
  const blob = new Blob([fileBuffer], { type: mimeType });
  const formData = new FormData();
  formData.append("file", blob, fileName);

  try {
    const res = await fetch("https://notrack.ai/api/upload", {
      method: "POST",
      headers: {
        "accept": "*/*",
        "cookie": COOKIE,
        "origin": "https://notrack.ai",
        "referer": "https://notrack.ai/chat",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36"
      },
      body: formData
    });

    if (!res.ok) {
      return { status: "error", code: res.status, message: res.statusText };
    }

    const data = await res.json();
    if (data.status === "ready" && data.file_id) {
      return {
        status: "success",
        file_id: data.file_id,
        filename: fileName,
        kind: data.kind,
        ocr_used: data.extraction?.ocr_used || false,
        token_estimate: data.extraction?.token_estimate || 0,
        preview: data.preview ? data.preview.slice(0, 100) : null
      };
    } else {
      return { status: "error", message: data.error || "Upload failed." };
    }
  } catch (err) {
    return { status: "error", message: err.message };
  }
}

async function uploadAttachment(filePath) {
  const resolvedPath = path.resolve(filePath);
  if (!fs.existsSync(resolvedPath)) {
    return { status: "error", message: `File not found: ${resolvedPath}` };
  }

  const fileName = path.basename(resolvedPath);
  const fileBuffer = fs.readFileSync(resolvedPath);
  
  let mimeType = "application/octet-stream";
  const ext = path.extname(fileName).toLowerCase();
  if (['.jpg', '.jpeg'].includes(ext)) mimeType = "image/jpeg";
  else if (ext === '.png') mimeType = "image/png";
  else if (ext === '.webp') mimeType = "image/webp";
  else if (ext === '.pdf') mimeType = "application/pdf";
  else if (['.txt', '.md', '.json', '.js', '.py'].includes(ext)) mimeType = "text/plain";

  return await uploadBuffer(fileBuffer, fileName, mimeType);
}

async function fetchUserChats() {
  try {
    const res = await fetch("https://notrack.ai/api/chats", { headers: { ...headers, "content-type": "application/json" } });
    if (!res.ok) return [];
    const json = await res.json();
    const chats = json.chats || [];
    chats.forEach(c => { if (c.ip) delete c.ip; });
    return chats;
  } catch (err) {
    return [];
  }
}

async function fetchChatDetail(chatId) {
  try {
    const res = await fetch(`https://notrack.ai/api/chat?id=${chatId}`, { headers: { ...headers, "content-type": "application/json" } });
    if (!res.ok) return null;
    const json = await res.json();
    if (json.chat) {
      delete json.chat.ip;
      delete json.chat.user_agent;
    }
    return json;
  } catch (err) {
    return null;
  }
}

async function sendDispatch({ userInput, chatId = null, attachments = [], model = "C", mode = "usual", persona = "normal", regenerate = false, edit = false, editMid = null, quiet = false }) {
  const modePrefix = mode === "debate" ? "⚔ [Debate Mode]" : `✦ [${AGENT_NAMES[model] || model}]`;
  const initialStatus = attachments.length > 0
    ? `${modePrefix} Uploading ${attachments.length} attachment(s) to Vision OCR...`
    : `${modePrefix} Connecting to notrack.ai API...`;
  
  const spinner = quiet ? null : createSpinner(initialStatus);

  const payload = {
    attachments: attachments,
    chat_id: chatId,
    edit: edit,
    edit_mid: editMid,
    max_turns: mode === "debate" ? 6 : 2,
    mode: mode,
    model: model,
    persona: persona,
    regenerate: regenerate,
    user_input: userInput
  };

  try {
    const res = await fetch("https://notrack.ai/api/dispatch", {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (res.status === 429) {
      if (spinner) spinner.stop();
      return {
        status: "rate_limited",
        code: 429,
        message: "Server rate limit hit (HTTP 429). Please wait a few seconds before asking again."
      };
    }

    if (!res.ok) {
      if (spinner) spinner.stop();
      return {
        status: "error",
        code: res.status,
        message: res.statusText
      };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    let updatedChatId = chatId;
    let mainSpeaker = model;
    let singleResponseContent = "";
    const debateMessages = [];
    let isStreamDone = false;

    while (!isStreamDone) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const jsonStr = line.replace("data: ", "").trim();
          try {
            const dataObj = JSON.parse(jsonStr);

            if (dataObj.type === "chat_meta" && dataObj.chat_id) {
              updatedChatId = dataObj.chat_id;
            }

            if (mode === "debate") {
              const speakerCode = dataObj.speaker || "C";
              const speakerName = AGENT_NAMES[speakerCode] || `Agent (${speakerCode})`;
              const turnNum = dataObj.turn || (debateMessages.length + 1);

              if (dataObj.type === "thinking" && spinner) {
                spinner.update(`⚔ [Debate] Turn ${turnNum}/6: ${speakerName} is thinking...`);
              } else if (dataObj.type === "delta" && spinner) {
                spinner.update(`⚔ [Debate] Turn ${turnNum}/6: ${speakerName} is generating response...`);
              } else if (dataObj.type === "message" && dataObj.content) {
                if (spinner) spinner.update(`⚔ [Debate] Turn ${turnNum}/6: ${speakerName} completed message.`);
                debateMessages.push({
                  turn: turnNum,
                  speaker: speakerCode,
                  agent_name: speakerName,
                  content: dataObj.content
                });
              } else if (dataObj.type === "done") {
                isStreamDone = true;
                break;
              }
            } else {
              if (dataObj.type === "thinking" && spinner) {
                spinner.update(`${modePrefix} Agent is thinking & analyzing input...`);
              } else if (dataObj.type === "delta" && spinner) {
                spinner.update(`${modePrefix} Generating streaming response...`);
              } else if (dataObj.type === "message" && dataObj.content) {
                mainSpeaker = dataObj.speaker || model;
                singleResponseContent = dataObj.content;
              } else if (dataObj.type === "done") {
                isStreamDone = true;
                break;
              }
            }
          } catch (e) {}
        }
      }
    }

    if (spinner) spinner.stop();

    if (mode === "debate") {
      return {
        status: "success",
        chat_id: updatedChatId,
        mode: "debate",
        persona: persona,
        attachments_used: attachments.length,
        prompt: userInput,
        total_debate_turns: debateMessages.length,
        debate_results: debateMessages
      };
    } else {
      return {
        status: "success",
        chat_id: updatedChatId,
        agent: {
          code: model,
          name: AGENT_NAMES[model] || model,
          speaker: mainSpeaker
        },
        mode: mode,
        persona: persona,
        attachments_used: attachments.length,
        prompt: userInput,
        response: singleResponseContent
      };
    }

  } catch (err) {
    if (spinner) spinner.stop();
    return {
      status: "error",
      message: err.message
    };
  }
}

async function exportChat(chatId) {
  if (!chatId) {
    console.log(JSON.stringify({ status: "error", message: "No active chat session to export." }, null, 2));
    return;
  }

  const spinner = createSpinner(`Exporting chat ${chatId}...`);
  const detail = await fetchChatDetail(chatId);
  spinner.stop();

  if (!detail || !detail.chat) {
    console.log(JSON.stringify({ status: "error", message: "Failed to fetch chat details for export." }, null, 2));
    return;
  }

  const filenameMarkdown = `export_chat_${chatId.slice(0, 8)}.md`;
  const filePathMarkdown = path.join(__dirname, filenameMarkdown);

  let mdContent = `# Chat Export: ${detail.chat.title || chatId}\n`;
  mdContent += `- **Chat ID**: ${detail.chat.chat_id}\n`;
  mdContent += `- **Created At**: ${detail.chat.created_at}\n`;
  mdContent += `- **Country**: ${detail.chat.country || '-'}\n`;
  mdContent += `- **Total Messages**: ${detail.messages?.length || 0}\n\n`;
  mdContent += `----------------------------------------\n\n`;

  (detail.messages || []).forEach((m) => {
    const speakerLabel = m.speaker === "user" ? "USER" : (AGENT_NAMES[m.speaker] || m.speaker);
    const durationInfo = m.duration_ms ? ` (${m.duration_ms}ms)` : '';
    mdContent += `### [${speakerLabel}] ${m.created_at}${durationInfo}\n`;
    mdContent += `${m.content}\n\n`;
  });

  fs.writeFileSync(filePathMarkdown, mdContent, "utf-8");

  console.log(JSON.stringify({
    status: "success",
    message: "Chat exported successfully.",
    chat_id: chatId,
    file_exported: filenameMarkdown,
    path: filePathMarkdown
  }, null, 2) + "\n");
}

function startRESTServer(port = 3000) {
  const server = http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    const sendJSON = (statusCode, data) => {
      res.writeHead(statusCode, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data, null, 2));
    };

    const parseBody = () => new Promise((resolve) => {
      let bodyStr = "";
      req.on("data", chunk => { bodyStr += chunk; });
      req.on("end", () => {
        try {
          resolve(JSON.parse(bodyStr || "{}"));
        } catch (e) {
          resolve({});
        }
      });
    });

    if (pathname === "/api/health" && req.method === "GET") {
      return sendJSON(200, {
        status: "online",
        service: "NoTrack AI REST API",
        version: "3.3.0 (Smooth Animations)",
        agents: AGENTS,
        modes: MODES,
        personas: PERSONAS,
        spinner_themes: Object.fromEntries(Object.entries(SPINNER_THEMES).map(([k, v]) => [k, v.name])),
        vision_supported: true
      });
    }

    if (pathname === "/api/upload" && req.method === "POST") {
      const chunks = [];
      req.on("data", chunk => chunks.push(chunk));
      req.on("end", async () => {
        try {
          const rawBuffer = Buffer.concat(chunks);
          const notrackRes = await fetch("https://notrack.ai/api/upload", {
            method: "POST",
            headers: {
              "accept": "*/*",
              "cookie": COOKIE,
              "origin": "https://notrack.ai",
              "referer": "https://notrack.ai/chat",
              "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
              "content-type": req.headers["content-type"]
            },
            body: rawBuffer
          });

          const notrackData = await notrackRes.json();
          return sendJSON(notrackRes.ok ? 200 : notrackRes.status, notrackData);
        } catch (e) {
          return sendJSON(500, { status: "error", message: e.message });
        }
      });
      return;
    }

    if (pathname === "/api/chat" && req.method === "POST") {
      const body = await parseBody();
      if (!body.prompt && !body.user_input) {
        return sendJSON(400, { status: "error", message: "Field 'prompt' or 'user_input' is required." });
      }

      const result = await sendDispatch({
        userInput: body.prompt || body.user_input,
        chatId: body.chat_id || null,
        attachments: body.attachments || [],
        model: body.model || body.agent || "C",
        mode: body.mode || "usual",
        persona: body.persona || "normal",
        regenerate: body.regenerate || false,
        edit: body.edit || false,
        editMid: body.edit_mid || null,
        quiet: true
      });

      const statusCode = result.status === "success" ? 200 : (result.code || 500);
      return sendJSON(statusCode, result);
    }

    if (pathname === "/api/chats" && req.method === "GET") {
      const chats = await fetchUserChats();
      return sendJSON(200, { status: "success", count: chats.length, chats });
    }

    if (pathname === "/api/chat/detail" && req.method === "GET") {
      const chatId = url.searchParams.get("id") || url.searchParams.get("chat_id");
      if (!chatId) {
        return sendJSON(400, { status: "error", message: "Query parameter 'id' is required." });
      }
      const detail = await fetchChatDetail(chatId);
      if (!detail) {
        return sendJSON(404, { status: "error", message: "Chat session not found." });
      }
      return sendJSON(200, { status: "success", detail });
    }

    sendJSON(404, { status: "error", message: "Endpoint not found." });
  });

  server.listen(port, () => {
    console.log(`\n🚀 REST API Server active on: http://localhost:${port}`);
    console.log(`   - POST http://localhost:${port}/api/upload     (Upload Vision Image/Doc)`);
    console.log(`   - POST http://localhost:${port}/api/chat       (Send Prompt / Vision Chat)`);
    console.log(`   - GET  http://localhost:${port}/api/chats      (Fetch History)`);
    console.log(`   - GET  http://localhost:${port}/api/chat/detail?id=<id> (Fetch Detail)`);
    console.log(`   - GET  http://localhost:${port}/api/health     (Health Info)\n`);
  });
}

async function main() {
  console.log("=================================================================");
  console.log("   NOTRACK AI - INTEGRATED CLI & REST API v3.3.0 (Smooth Motion) ");
  console.log("=================================================================\n");

  startRESTServer(3000);

  console.log("Select Agent:");
  console.log("  1) NoTrack AI (C)");
  console.log("  2) ChatGPT (B)");
  console.log("  3) Minimax (A)");
  const agentInput = (await ask("agent [1-3] (default: 1): ")).trim() || "1";
  let activeAgent = AGENTS[agentInput] || AGENTS["1"];

  console.log("\nSelect Mode:");
  console.log("  1) Usual");
  console.log("  2) Debate");
  const modeInput = (await ask("mode [1-2] (default: 1): ")).trim() || "1";
  let activeMode = MODES[modeInput] || MODES["1"];

  console.log("\nSelect Persona:");
  console.log("  1) Normal");
  console.log("  2) Concise");
  console.log("  3) Detailed");
  console.log("  4) Creative");
  const personaInput = (await ask("persona [1-4] (default: 1): ")).trim() || "1";
  let activePersona = PERSONAS[personaInput] || PERSONAS["1"];

  console.log("\nSelect Animation Theme:");
  console.log("  1) Dots (Smooth default)");
  console.log("  2) Breathing Pulse");
  console.log("  3) Bouncing Bar");
  console.log("  4) Clock Spinner");
  console.log("  5) Arrows Motion");
  const animInput = (await ask("animation theme [1-5] (default: 1): ")).trim() || "1";
  activeSpinnerTheme = SPINNER_THEMES[animInput] || SPINNER_THEMES["1"];

  console.log("-----------------------------------------------------------------");
  console.log(`Config: agent=${activeAgent.name} (${activeAgent.code}) | mode=${activeMode.name} | persona=${activePersona.name} | anim=${activeSpinnerTheme.name}`);
  console.log("Commands: !spinner [1-5] | !attach <path> | !history | !export | !regen | !edit <text> | !agent [1-3] | !mode [1-2] | !persona [1-4] | exit\n");

  let chatId = null;
  let lastUserPrompt = "";
  let lastUserMessageId = null;
  let currentAttachments = [];

  while (true) {
    const promptLabel = currentAttachments.length > 0 
      ? `notrack [📎 ${currentAttachments.length} file(s)]> `
      : "notrack> ";

    const input = (await ask(promptLabel)).trim();
    if (!input) continue;

    if (["exit", "quit", "q"].includes(input.toLowerCase())) {
      rl.close();
      process.exit(0);
    }

    if (input.startsWith("!spinner ")) {
      const val = input.replace("!spinner ", "").trim();
      if (SPINNER_THEMES[val]) {
        activeSpinnerTheme = SPINNER_THEMES[val];
        console.log(JSON.stringify({ status: "success", active_animation_theme: activeSpinnerTheme.name }, null, 2) + "\n");
      } else {
        console.log(JSON.stringify({ status: "error", message: "Invalid spinner theme. Use 1, 2, 3, 4, or 5." }, null, 2) + "\n");
      }
      continue;
    }

    if (input.startsWith("!attach ")) {
      const filePath = input.replace("!attach ", "").trim();
      if (currentAttachments.length >= 4) {
        console.log(JSON.stringify({ status: "error", message: "Maximum 4 attachments allowed per message." }, null, 2) + "\n");
        continue;
      }

      const uploadResult = await uploadAttachment(filePath);
      if (uploadResult.status === "success") {
        currentAttachments.push(uploadResult.file_id);
        console.log(JSON.stringify({
          status: "success",
          message: "File attached for next prompt.",
          attachment: uploadResult,
          total_attached: currentAttachments.length
        }, null, 2) + "\n");
      } else {
        console.log(JSON.stringify(uploadResult, null, 2) + "\n");
      }
      continue;
    }

    if (input.toLowerCase() === "!history" || input.toLowerCase() === "history") {
      const spinner = createSpinner("Fetching history...");
      const chats = await fetchUserChats();
      spinner.stop();

      if (chats.length === 0) {
        console.log(JSON.stringify({ status: "info", message: "No past chat sessions found." }, null, 2) + "\n");
        continue;
      }

      console.log("\n--- PAST CHAT SESSIONS ---");
      chats.slice(0, 10).forEach((c, idx) => {
        console.log(`  ${idx + 1}) [${c.chat_id.slice(0, 8)}] ${c.title || c.first_message} (${c.created_at})`);
      });
      console.log("----------------------------------------");

      const selectIdx = (await ask("Select chat number to load (or press Enter to cancel): ")).trim();
      const num = parseInt(selectIdx, 10);
      if (num >= 1 && num <= chats.length) {
        const selectedChat = chats[num - 1];
        chatId = selectedChat.chat_id;
        console.log(JSON.stringify({ status: "success", loaded_chat_id: chatId, title: selectedChat.title }, null, 2) + "\n");
      }
      continue;
    }

    if (input.startsWith("!agent ")) {
      const val = input.replace("!agent ", "").trim();
      if (AGENTS[val]) {
        activeAgent = AGENTS[val];
        console.log(JSON.stringify({ status: "success", active_agent: activeAgent }, null, 2) + "\n");
      } else {
        console.log(JSON.stringify({ status: "error", message: "Invalid agent selection. Use 1, 2, or 3." }, null, 2) + "\n");
      }
      continue;
    }

    if (input.startsWith("!mode ")) {
      const val = input.replace("!mode ", "").trim();
      if (MODES[val]) {
        activeMode = MODES[val];
        console.log(JSON.stringify({ status: "success", active_mode: activeMode }, null, 2) + "\n");
      } else {
        console.log(JSON.stringify({ status: "error", message: "Invalid mode selection. Use 1 or 2." }, null, 2) + "\n");
      }
      continue;
    }

    if (input.startsWith("!persona ")) {
      const val = input.replace("!persona ", "").trim();
      if (PERSONAS[val]) {
        activePersona = PERSONAS[val];
        console.log(JSON.stringify({ status: "success", active_persona: activePersona }, null, 2) + "\n");
      } else {
        console.log(JSON.stringify({ status: "error", message: "Invalid persona selection. Use 1, 2, 3, or 4." }, null, 2) + "\n");
      }
      continue;
    }

    const output = await sendDispatch({
      userInput: input,
      chatId: chatId,
      attachments: currentAttachments,
      model: activeAgent.code,
      mode: activeMode.code,
      persona: activePersona.code
    });

    if (output.status === "success" && output.chat_id) {
      chatId = output.chat_id;
      lastUserPrompt = input;
      currentAttachments = [];
    }

    console.log(JSON.stringify(output, null, 2) + "\n");
  }
}

main();
