import fetch from "node-fetch";

// Usar el TEST URL que n8n tiene activo
const N8N_WEBHOOK = "http://localhost:5678/webhook-test/1132f90f-83e0-4ba6-9de5-edf10d09739d";

async function testN8nChat() {
  console.log("🧪 Probando n8n Webhook...\n");
  console.log("💬 URL:", N8N_WEBHOOK);
  
  // Primera prueba: mensaje simple
  console.log("\n📤 Test 1: Enviando mensaje simple");
  const payload1 = {
    text: "Hola, ¿puedes ayudarme?"
  };
  console.log("Enviando:", JSON.stringify(payload1, null, 2));

  try {
    const response1 = await fetch(N8N_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload1)
    });

    console.log("\n📊 Status:", response1.status, response1.statusText);
    
    const contentType = response1.headers.get("content-type") || "";
    console.log("📄 Content-Type:", contentType);

    if (contentType.includes("application/json")) {
      const data1 = await response1.json();
      console.log("\n✅ Respuesta JSON:");
      console.log(JSON.stringify(data1, null, 2));
      
      // Si obtuvimos un sessionId, hacer una segunda prueba
      if (data1.sessionId) {
        console.log("\n" + "=".repeat(60));
        console.log("\n📤 Test 2: Continuando conversación con sessionId");
        
        const payload2 = {
          text: "Dame artículos sobre IoT",
          sessionId: data1.sessionId
        };
        console.log("Enviando:", JSON.stringify(payload2, null, 2));
        
        const response2 = await fetch(N8N_WEBHOOK, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload2)
        });
        
        console.log("\n📊 Status:", response2.status, response2.statusText);
        
        const data2 = await response2.json();
        console.log("\n✅ Respuesta JSON:");
        console.log(JSON.stringify(data2, null, 2));
      }
      
    } else {
      const text = await response1.text();
      console.log("\n⚠️ Respuesta NO es JSON:");
      console.log(text);
    }

  } catch (error) {
    console.error("\n❌ Error:", error.message);
  }
}

testN8nChat();
