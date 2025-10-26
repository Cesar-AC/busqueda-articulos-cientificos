# 🔧 Configuración EXACTA del nodo Chat en n8n

## ⚠️ PROBLEMA ACTUAL
Tu workflow está devolviendo `{"message": "Error in workflow"}` con código 500.

Esto significa que **hay un error en la configuración del workflow de n8n**.

---

## ✅ SOLUCIÓN: Configuración correcta

### **Opción 1: Usar el nodo "When chat message received"**

Si estás usando el nodo **"When chat message received"** (recomendado para chat con IA):

#### 1. **Configuración del nodo inicial:**

```
Nodo: "When chat message received"
├─ Chat URL: /webhook/6444cce6-3faa-4fd8-be01-7b9273172b8b/chat
├─ Public: ✅ Activado
├─ Mode: Embedded Chat
└─ Authentication: None
```

#### 2. **Campo de entrada que espera:**

El nodo automáticamente captura:
- `{{ $json.chatInput }}` → El mensaje del usuario
- `{{ $json.sessionId }}` → ID de sesión (si existe)

#### 3. **Conectar con el Agente de IA:**

```
When chat message received
    ↓
Agente de IA
    ├─ Chat Input: {{ $json.chatInput }}
    ├─ Session ID: {{ $json.sessionId }}
    └─ Tools: (tus herramientas configuradas)
```

#### 4. **El Agente de IA debe devolver:**

```json
{
  "output": "Respuesta del agente aquí",
  "sessionId": "{{ $json.sessionId }}"
}
```

**⚡ IMPORTANTE:** El último nodo del workflow (Agente de IA) automáticamente responde al webhook. NO necesitas agregar "Respond to Webhook".

---

### **Opción 2: Usar el nodo "Webhook" simple**

Si prefieres usar un webhook simple sin el nodo de chat:

#### 1. **Configuración del Webhook:**

```
Nodo: "Webhook"
├─ HTTP Method: POST
├─ Path: 6444cce6-3faa-4fd8-be01-7b9273172b8b/chat
├─ Response Mode: When Last Node Finishes
└─ Response Code: 200
```

#### 2. **Extraer el mensaje del usuario:**

Agregar un nodo **"Code"** o **"Set"** después del webhook:

**Opción A - Nodo Code:**
```javascript
// Extraer el mensaje del body
const body = $input.item.json.body;
let message = '';

if (body.chatInput) {
  message = body.chatInput;
} else if (body.message) {
  message = body.message;
} else if (body.text) {
  message = body.text;
}

return [{
  json: {
    chatInput: message,
    sessionId: body.sessionId || null
  }
}];
```

**Opción B - Nodo Set:**
```
Keep Only Set: ✅
Values:
  - chatInput: {{ $json.body.chatInput || $json.body.message || $json.body.text }}
  - sessionId: {{ $json.body.sessionId }}
```

#### 3. **Conectar con Agente de IA:**

```
Webhook → Code/Set → Agente de IA
```

#### 4. **Devolver respuesta:**

El Agente de IA automáticamente responde, o puedes agregar un nodo "Respond to Webhook":

```
Agente de IA → Respond to Webhook
              └─ Response Body: {{ $json }}
```

---

## 🧪 VERIFICAR CONFIGURACIÓN

### **Test 1: Verificar que el webhook recibe datos**

Agrega un nodo **"Code"** inmediatamente después del nodo inicial:

```javascript
console.log("📥 Datos recibidos:", JSON.stringify($input.item.json, null, 2));
return [$input.item];
```

Ejecuta el workflow y revisa los logs de n8n. Deberías ver algo como:

```json
{
  "body": {
    "chatInput": "test",
    "sessionId": null
  }
}
```

### **Test 2: Verificar que el Agente de IA funciona**

1. Click derecho en el nodo "Agente de IA"
2. **"Execute Node"** (Ejecutar nodo)
3. Proporciona datos de prueba:
```json
{
  "chatInput": "Hola",
  "sessionId": null
}
```

Si falla aquí, el problema está en la configuración del Agente de IA.

---

## 🚨 ERRORES COMUNES Y SOLUCIONES

### **Error: "Error in workflow"**

**Causa posible 1:** El Agente de IA no tiene configurado un modelo de lenguaje.

**Solución:**
1. Abre el nodo "Agente de IA"
2. En **"Model"**, selecciona un modelo (ej: OpenAI GPT-4)
3. Configura las credenciales del modelo
4. Guarda y activa el workflow

---

**Causa posible 2:** El campo `chatInput` está vacío o no llega al Agente.

**Solución:**
1. Agrega un nodo "Code" antes del Agente:
```javascript
if (!$json.chatInput) {
  throw new Error("chatInput está vacío");
}
return [$input.item];
```
2. Ejecuta y revisa el error específico

---

**Causa posible 3:** El Agente de IA tiene herramientas mal configuradas.

**Solución:**
1. Revisa cada "Tool" conectada al Agente
2. Verifica que todas tengan las credenciales necesarias
3. Desconecta temporalmente las herramientas para probar solo el Agente

---

**Causa posible 4:** Falta el nodo "Respond to Webhook".

**Solución:**
Si usas Webhook (opción 2), asegúrate de:
- Response Mode: "When Last Node Finishes" (el último nodo responde automáticamente)
- O agregar explícitamente un nodo "Respond to Webhook"

---

## 📸 CONFIGURACIÓN VISUAL ESPERADA

Tu workflow debería verse así:

```
┌────────────────────────────┐
│ When chat message received │
│  (o Webhook)               │
└────────────┬───────────────┘
             │
             ↓
┌────────────────────────────┐
│  Code/Set                  │
│  (extraer chatInput)       │
└────────────┬───────────────┘
             │
             ↓
┌────────────────────────────┐
│  Agente de IA              │
│  - Model: OpenAI GPT-4     │
│  - Input: {{ chatInput }}  │
│  - Tools: (opcionales)     │
└────────────┬───────────────┘
             │
             ↓
        [Responde automáticamente]
```

---

## 🎯 WORKFLOW MÍNIMO FUNCIONAL

Si todo falla, usa este workflow super simple para probar:

### **Nodos:**

1. **Webhook**
   - Path: `6444cce6-3faa-4fd8-be01-7b9273172b8b/chat`
   - Method: POST
   - Response Mode: When Last Node Finishes

2. **Set**
   - Keep Only Set: ✅
   - output: `Recibí tu mensaje: {{ $json.body.chatInput || $json.body.text }}`

Esto debería responder con:
```json
{
  "output": "Recibí tu mensaje: tu texto aquí"
}
```

Una vez que esto funcione, puedes ir agregando el Agente de IA paso a paso.

---

## 📞 NECESITAS AYUDA

Si sigues teniendo problemas:

1. **Exporta tu workflow de n8n** (Menu → Export)
2. **Comparte el JSON** del workflow
3. **Muestra los logs de ejecución** de n8n cuando falla

Con eso podremos identificar el problema exacto.
