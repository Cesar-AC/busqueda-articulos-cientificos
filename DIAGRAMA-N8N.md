# 📊 DIAGRAMA VISUAL - CÓMO CONFIGURAR N8N

## 🎯 OBJETIVO
Hacer que tu Agente de IA responda correctamente a través del webhook

---

## 📋 PASO A PASO EN N8N

### ✅ PASO 1: Configurar el Webhook

En n8n, abre el nodo **"Webhook"** y configura:

```
┌─────────────────────────────────────────┐
│          NODO: WEBHOOK                  │
├─────────────────────────────────────────┤
│ HTTP Method:  POST                      │
│ Path: 6444cce6-3faa-4fd8-be01-7b9273... │
│ Authentication: None                    │
│ Respond: When Last Node Finishes ⭐⭐⭐  │
└─────────────────────────────────────────┘
```

**⚠️ IMPORTANTE:** El campo "Respond" DEBE estar en **"When Last Node Finishes"**

---

### ✅ PASO 2: Agregar nodo CODE

Click en el **+** después del Webhook → Busca "Code" → Agrega este código:

```javascript
// Extraer datos del webhook
const body = $input.item.json.body;
const text = body.text || body.message || '';
const sessionId = body.sessionId || null;

console.log("📥 Datos recibidos:", { text, sessionId });

// Preparar para el siguiente nodo
return [{
  json: {
    chatInput: text,
    sessionId: sessionId
  }
}];
```

**Lo que hace:** Extrae el campo `text` del body y lo prepara como `chatInput` para tu Agente.

---

### ✅ PASO 3: Conectar con tu Agente de IA

Conecta el nodo Code con tu **"Agente de IA"**.

En el Agente de IA, verifica:

```
┌─────────────────────────────────────────┐
│       NODO: AGENTE DE IA                │
├─────────────────────────────────────────┤
│ Chat Input: {{ $json.chatInput }}      │
│ Session ID: {{ $json.sessionId }}      │
│ Model: OpenAI GPT-4 (o el que tengas)  │
│ Tools: (tus herramientas)               │
└─────────────────────────────────────────┘
```

---

### ✅ PASO 4: Preparar la respuesta (Nodo SET)

Después del Agente de IA, agrega un nodo **"Set"**:

```
┌─────────────────────────────────────────┐
│           NODO: SET                     │
├─────────────────────────────────────────┤
│ Keep Only Set: ✅ ACTIVADO              │
│                                         │
│ Values to Set:                          │
│  1. output (String)                     │
│     Value: {{ $json.output }}           │
│                                         │
│  2. sessionId (String)                  │
│     Value: {{ $json.sessionId }}        │
└─────────────────────────────────────────┘
```

**Opcional - Si quieres devolver artículos:**

Agrega más campos en el Set:
```
3. results (Array)
   Value: {{ $json.results }}

4. mode (String)
   Value: {{ $json.mode }}

5. query (String)
   Value: {{ $json.chatInput }}
```

---

## 🔄 FLUJO COMPLETO

```
USUARIO WEB
    │
    │ Escribe: "Dame artículos sobre IoT"
    ↓
┌─────────────────────────────┐
│  Sistema Web (localhost:3000)│
│  Envía: { text: "..." }     │
└──────────┬──────────────────┘
           │ POST
           ↓
┌─────────────────────────────┐
│  N8N - Nodo 1: WEBHOOK      │
│  Recibe en body.text        │
└──────────┬──────────────────┘
           │
           ↓
┌─────────────────────────────┐
│  N8N - Nodo 2: CODE         │
│  Extrae y prepara:          │
│  { chatInput, sessionId }   │
└──────────┬──────────────────┘
           │
           ↓
┌─────────────────────────────┐
│  N8N - Nodo 3: AGENTE IA    │
│  Procesa con GPT-4          │
│  Busca artículos (tools)    │
│  Genera output              │
└──────────┬──────────────────┘
           │
           ↓
┌─────────────────────────────┐
│  N8N - Nodo 4: SET          │
│  Formatea respuesta final:  │
│  { output, sessionId }      │
└──────────┬──────────────────┘
           │
           │ Webhook responde automáticamente
           ↓
┌─────────────────────────────┐
│  Sistema Web                │
│  Recibe JSON                │
│  Muestra en el chat         │
└─────────────────────────────┘
```

---

## 📤 EJEMPLO DE DATOS EN CADA NODO

### Nodo 1 (Webhook) - OUTPUT:
```json
{
  "headers": {...},
  "params": {},
  "query": {},
  "body": {
    "text": "Dame artículos sobre IoT",
    "sessionId": null
  }
}
```

### Nodo 2 (Code) - OUTPUT:
```json
{
  "chatInput": "Dame artículos sobre IoT",
  "sessionId": null
}
```

### Nodo 3 (Agente IA) - OUTPUT:
```json
{
  "output": "Encontré 3 artículos sobre IoT...",
  "sessionId": "abc123-def456",
  "results": [
    {
      "title": "IoT Security Survey",
      "doi": "10.1234/example",
      ...
    }
  ],
  "mode": "SEARCH_BY_KEYWORDS"
}
```

### Nodo 4 (Set) - OUTPUT (Lo que se devuelve al sistema web):
```json
{
  "output": "Encontré 3 artículos sobre IoT...",
  "sessionId": "abc123-def456"
}
```

**O con más información:**
```json
{
  "output": "Encontré 3 artículos sobre IoT...",
  "sessionId": "abc123-def456",
  "results": [...],
  "mode": "SEARCH_BY_KEYWORDS"
}
```

---

## ⚙️ CONFIGURACIONES CRÍTICAS

### ❌ ERROR COMÚN 1: Respond = "Immediately"
```
Webhook → Respond: Immediately
└─ ❌ Responde antes de que el Agente procese
```

### ✅ CORRECTO: Respond = "When Last Node Finishes"
```
Webhook → Respond: When Last Node Finishes
└─ ✅ Espera a que todo el workflow termine
```

---

### ❌ ERROR COMÚN 2: No extraer body.text
```
Agente IA → Chat Input: {{ $json.text }}
└─ ❌ El texto está en $json.body.text, no en $json.text
```

### ✅ CORRECTO: Usar nodo Code
```
Code → Extrae body.text → chatInput
Agente IA → Chat Input: {{ $json.chatInput }}
└─ ✅ Funciona correctamente
```

---

### ❌ ERROR COMÚN 3: Agente sin modelo
```
Agente IA → Model: (no configurado)
└─ ❌ Da error "Error in workflow"
```

### ✅ CORRECTO: Modelo configurado
```
Agente IA → Model: OpenAI GPT-4
           Credentials: (API Key configurada)
└─ ✅ Funciona correctamente
```

---

## 🧪 CÓMO PROBAR

### En n8n:

1. Click en **"Execute Workflow"** (arriba a la derecha)
2. El workflow quedará escuchando
3. En tu terminal:
```powershell
node test-n8n-chat.js
```

### Deberías ver en n8n:
- ✅ Webhook recibe datos
- ✅ Code procesa
- ✅ Agente IA genera respuesta
- ✅ Set formatea
- ✅ Webhook responde al sistema

### En tu terminal deberías ver:
```
✅ Respuesta JSON:
{
  "output": "Respuesta del agente...",
  "sessionId": "abc123..."
}
```

---

## 📝 RESUMEN

1. **Webhook en POST** con "When Last Node Finishes"
2. **Code** extrae `body.text` → `chatInput`
3. **Agente IA** procesa con `{{ $json.chatInput }}`
4. **Set** formatea la respuesta final
5. El webhook **responde automáticamente** con el output del último nodo

---

## 🆘 SI SIGUE FALLANDO

Revisa en n8n:
1. **Executions** (panel izquierdo)
2. Busca la ejecución fallida
3. Click para ver el error específico
4. Identifica en qué nodo falla
5. Revisa la configuración de ese nodo

**Los errores más comunes:**
- ❌ Agente sin modelo configurado
- ❌ Credenciales API expiradas
- ❌ Campo chatInput vacío
- ❌ Herramientas mal configuradas
