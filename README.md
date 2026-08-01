<p align="center">
  <a href="https://github.com">
    <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=30&pause=1000&color=00E5FF&center=true&vCenter=true&width=750&height=60&lines=%F0%9F%A4%96+NoTrack+AI+%E2%80%94+Universal+CLI+%26+REST+API+Engine;Multi-Model+AI+%E2%80%A2+Debate+Mode+%E2%80%A2+Vision+OCR;Zero+NPM+Dependencies+%E2%80%A2+100%25+Privacy-Protected;v3.3.0+Enterprise-Ready+Full+Stack+Integration" alt="NoTrack AI Typing Header" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Runtime-Node.js_v18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Architecture-Zero_Dependencies-brightgreen?style=for-the-badge&logo=npm&logoColor=white" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/REST_API-Port_3000-007ACC?style=for-the-badge&logo=json&logoColor=white" alt="REST API" />
  <img src="https://img.shields.io/badge/Vision-OCR_Supported-FF6F00?style=for-the-badge&logo=googlecloud&logoColor=white" alt="Vision OCR" />
  <img src="https://img.shields.io/badge/Privacy-100%25_IP_Redacted-7B1FA2?style=for-the-badge&logo=shield&logoColor=white" alt="Privacy Redacted" />
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/andrei-surzhan/andrei-surzhan/main/assets/line.gif" width="100%" alt="Animated Line" />
</p>

---

## 📌 Executive Summary / Ringkasan Eksekutif

**NoTrack AI Engine (v3.3.0)** is an enterprise-grade, high-performance **CLI & REST API Middleware** built with pure Node.js (*Zero Third-Party Dependencies*). Designed for seamless full-stack integration, it exposes multi-model AI capabilities, multi-agent debate modes, Vision OCR processing, and automatic IP privacy sanitization.

**NoTrack AI Engine (v3.3.0)** adalah middleware **CLI & REST API** berperforma tinggi yang dibangun dengan Node.js murni (*Zero NPM Dependencies*). Dirancang untuk integrasi full-stack yang mudah, engine ini menyediakan akses ke multi-model AI, mode debat multi-agent, pengolahan Vision OCR, serta pembersihan privasi alamat IP secara otomatis.

---

## 💻 Terminal Animation Preview

<div align="center">
  <pre style="background:#0d1117; color:#58a6ff; padding:18px; border-radius:10px; text-align:left; font-family:'Fira Code', 'Courier New', monospace; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
┌────────────────────────────────────────────────────────────┐
│ 💬 NOTRACK AI INTERACTIVE ENGINE (v3.3.0)                  │
├────────────────────────────────────────────────────────────┤
│ ⠋ ⚔ [Debate Mode] Turn 1/6: NoTrack AI is thinking...      │
│ ⠙ ⚔ [Debate Mode] Turn 2/6: Minimax is analyzing...       │
│ ⠹ ⚔ [Debate Mode] Turn 3/6: ChatGPT is synthesizing...    │
└────────────────────────────────────────────────────────────┘
  </pre>
</div>

---

## 🌟 Key Features / Fitur Utama

- 🤖 **Multi-Model AI Selector**:
  - **NoTrack AI (`C`)** — Default privacy-focused AI model.
  - **ChatGPT (`B`)** — General purpose conversational model.
  - **Minimax (`A`)** — Critical analysis & comparative reasoning agent.
- ⚔️ **Multi-Agent Debate Mode (`debate`)**:
  - Automated 3-way agent debate producing multi-turn evaluations and consensus synthesis (`Synthesis`).
- 🎭 **4 Persona Options / Gaya Jawaban**:
  - `normal` | `concise` | `detailed` | `creative`
- 🎬 **5 Smooth Loading Animation Themes**:
  - Switchable terminal animations (`Dots Motion`, `Breathing Pulse`, `Bouncing Bar`, `Clock Spinner`, `Arrows Motion`).
- 📷 **Vision & Document OCR Processing (`!attach`)**:
  - Direct file upload & text extraction for images (`.png`, `.jpg`, `.webp`) and documents (`.pdf`, `.txt`, `.md`).
- 🌐 **CORS-Enabled REST API Server (Port `3000`)**:
  - Production-ready REST endpoints ready for React, Next.js, Vue, mobile apps, or backend services.
- 🛡️ **Automated Privacy Sanitization**:
  - Complete IP address and User-Agent redaction from all API responses to ensure total user privacy.

---

## 🚀 Getting Started / Cara Menjalankan

```bash
# Run CLI & REST API Server simultaneously
node notrack_cli.js
```

---

## 📡 REST API Reference / Spesifikasi REST API (`http://localhost:3000`)

### 1. `POST /api/chat` — Dispatch AI Prompt
- **Endpoint**: `http://localhost:3000/api/chat`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`

#### Request Payload:
```json
{
  "prompt": "Jelaskan konsep dasar machine learning",
  "chat_id": null,       // Session UUID for multi-turn persistence
  "model": "B",          // "C" (NoTrack), "B" (ChatGPT), "A" (Minimax)
  "mode": "usual",       // "usual" or "debate"
  "persona": "normal",   // "normal", "concise", "detailed", "creative"
  "attachments": []      // Array of file_ids from /api/upload
}
```

#### Response (JSON):
```json
{
  "status": "success",
  "chat_id": "95999e02-0a87-4aaa-9b0f-63abf12c496a",
  "agent": { "code": "B", "name": "ChatGPT", "speaker": "B" },
  "mode": "usual",
  "persona": "normal",
  "prompt": "Jelaskan konsep dasar machine learning",
  "response": "Machine Learning (ML) adalah cabang dari kecerdasan buatan..."
}
```

---

### 2. `POST /api/upload` — Vision & File OCR Upload
- **Endpoint**: `http://localhost:3000/api/upload`
- **Method**: `POST`
- **Content-Type**: `multipart/form-data`

#### Response (JSON):
```json
{
  "status": "ready",
  "file_id": "f4d3a91c-78ac-4e47-8568-0faaaca64a1c",
  "name": "diagram.png",
  "kind": "image",
  "extraction": { "ocr_used": true, "token_estimate": 35 }
}
```

---

<p align="center">
  <img src="https://raw.githubusercontent.com/andrei-surzhan/andrei-surzhan/main/assets/line.gif" width="100%" alt="Animated Line" />
</p>

## 🌐 Frontend Integration Tutorial / Panduan Integrasi Frontend

Berikut adalah panduan praktis untuk menghubungkan REST API NoTrack AI dengan aplikasi frontend Anda (**Vanilla JS**, **React / Next.js**, dan **Vision File Upload**).

---

### 1. Vanilla JavaScript (`fetch` / async-await)

```javascript
// Function to send a prompt to NoTrack REST API
async function askNoTrack(promptText, chatId = null) {
  try {
    const response = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: promptText,
        chat_id: chatId,
        model: "B",          // "C" (NoTrack), "B" (ChatGPT), "A" (Minimax)
        mode: "usual",       // "usual" or "debate"
        persona: "concise"
      })
    });

    const data = await response.json();
    if (data.status === "success") {
      console.log("AI Response:", data.response);
      console.log("Chat ID for follow-up:", data.chat_id);
      return data;
    } else {
      console.error("API Error:", data.message);
    }
  } catch (error) {
    console.error("Network Error:", error);
  }
}

// Usage Example:
askNoTrack("Apa perbedaan antara SQL dan NoSQL?");
```

---

### 2. React / Next.js Component Example

```jsx
import React, { useState } from 'react';

export default function ChatComponent() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: input,
          chat_id: chatId,
          model: 'B',
          persona: 'normal'
        })
      });

      const data = await res.json();
      if (data.status === 'success') {
        setChatId(data.chat_id); // Save chatId for multi-turn context
        setMessages((prev) => [...prev, { sender: data.agent.name, text: data.response }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '20px auto', fontFamily: 'sans-serif' }}>
      <h2>🤖 NoTrack AI Chat</h2>
      <div style={{ border: '1px solid #ccc', height: '300px', overflowY: 'auto', padding: '10px' }}>
        {messages.map((m, idx) => (
          <div key={idx} style={{ textAlign: m.sender === 'user' ? 'right' : 'left', margin: '5px 0' }}>
            <strong>{m.sender}: </strong>{m.text}
          </div>
        ))}
        {loading && <p><em>AI is thinking...</em></p>}
      </div>
      <form onSubmit={sendMessage} style={{ display: 'flex', marginTop: '10px' }}>
        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tulis pesan Anda..." 
          style={{ flex: 1, padding: '8px' }}
        />
        <button type="submit" style={{ padding: '8px 16px' }}>Kirim</button>
      </form>
    </div>
  );
}
```

---

### 3. Vision & Image Upload Frontend Integration

```javascript
// Step 1: Upload Image File to obtain file_id
async function uploadImageFile(fileInput) {
  const file = fileInput.files[0];
  if (!file) return null;

  const formData = new FormData();
  formData.append("file", file);

  const uploadRes = await fetch("http://localhost:3000/api/upload", {
    method: "POST",
    body: formData
  });

  const uploadData = await uploadRes.json();
  return uploadData.file_id; // e.g. "f4d3a91c-78ac-4e47-8568-0faaaca64a1c"
}

// Step 2: Send Chat Prompt referencing the uploaded file_id
async function analyzeImage(fileInput, promptText) {
  const fileId = await uploadImageFile(fileInput);
  if (!fileId) return;

  const chatRes = await fetch("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: promptText,
      attachments: [fileId],
      model: "C"
    })
  });

  const chatData = await chatRes.json();
  console.log("Vision Analysis Output:", chatData.response);
}
```

---

<p align="center">
  <img src="https://raw.githubusercontent.com/andrei-surzhan/andrei-surzhan/main/assets/line.gif" width="100%" alt="Animated Line" />
</p>

## 📝 License & Maintainer

Distributed under the MIT License. Built with ❤️ for open-source AI developers.
