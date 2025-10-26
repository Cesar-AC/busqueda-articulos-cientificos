import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Chat URL de n8n - TEST URL (funciona sin activar el workflow)
// Cambia a /webhook/ (sin -test) cuando actives el workflow en n8n
const N8N_CHAT_URL = "http://localhost:5678/webhook-test/1132f90f-83e0-4ba6-9de5-edf10d09739d";

// Almacenar sesiones de chat (sessionId por usuario)
const chatSessions = new Map();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Endpoint principal de chat
app.post("/api/chat", async (req, res) => {
  const userText = String(req.body?.text || "").trim();
  const clientId = req.body?.clientId || "default"; // ID único del cliente
  
  if (!userText) {
    return res.status(400).json({ error: "Falta el campo 'text'." });
  }

  try {
    // Obtener o crear sessionId para este cliente
    let sessionId = chatSessions.get(clientId);
    
    // Formato simple para webhook de n8n
    const payload = { 
      text: userText,
      sessionId: sessionId || undefined
    };

    console.log("📤 Enviando a n8n:", JSON.stringify(payload));

    const response = await fetch(N8N_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const contentType = response.headers.get("content-type") || "";
    
    if (!contentType.includes("application/json")) {
      const textResponse = await response.text();
      console.error("❌ Respuesta no es JSON:", textResponse);
      return res.status(502).json({ 
        error: "Respuesta inválida del backend (no JSON)." 
      });
    }

    const data = await response.json();
    
    console.log("📥 Respuesta de n8n:", JSON.stringify(data, null, 2));
    
    // Guardar sessionId si viene en la respuesta
    if (data.sessionId && !sessionId) {
      chatSessions.set(clientId, data.sessionId);
      console.log("💾 Nueva sesión guardada:", data.sessionId);
    }
    
    // Devolver la respuesta
    return res.status(response.ok ? 200 : response.status).json(data);

  } catch (err) {
    console.error("❌ Error al contactar n8n:", err);
    return res.status(502).json({ 
      error: "No se pudo contactar el backend de n8n. Intenta nuevamente." 
    });
  }
});

// Servir la página principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
  console.log(`� Conectando con n8n Chat en: ${N8N_CHAT_URL}`);
});
