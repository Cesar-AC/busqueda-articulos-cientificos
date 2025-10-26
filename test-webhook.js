import fetch from "node-fetch";

const N8N_WEBHOOK = "http://localhost:5678/webhook/6444cce6-3faa-4fd8-be01-7b9273172b8b/chat";

async function testWebhook() {
  console.log("🧪 Probando webhook de n8n...\n");
  console.log("📡 URL:", N8N_WEBHOOK);
  console.log("📤 Enviando: { text: 'test' }\n");

  try {
    const response = await fetch(N8N_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "test" })
    });

    console.log("📊 Status:", response.status, response.statusText);
    console.log("📋 Headers:", Object.fromEntries(response.headers.entries()));
    
    const contentType = response.headers.get("content-type") || "";
    console.log("\n📄 Content-Type:", contentType);

    if (contentType.includes("application/json")) {
      const data = await response.json();
      console.log("\n✅ Respuesta JSON:");
      console.log(JSON.stringify(data, null, 2));
    } else {
      const text = await response.text();
      console.log("\n⚠️ Respuesta NO es JSON:");
      console.log(text);
    }

  } catch (error) {
    console.error("\n❌ Error:", error.message);
  }
}

testWebhook();
