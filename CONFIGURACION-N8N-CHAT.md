# Configuración de n8n Chat para el Sistema

## 🎯 Objetivo
Conectar el sistema web con el chat de n8n que ya tienes funcionando con el Agente de IA.

---

## 📋 Configuración en n8n (Chat Mode)

### 1️⃣ **En el nodo "Cuando se recibe el mensaje de chat":**

- **Chat URL**: `http://localhost:5678/webhook/6444cce6-3faa-4fd8-be01-7b9273172b8b/chat`
- **Hacer que el chat esté disponible públicamente**: ✅ Activado
- **Modo**: `Embedded Chat` (ya lo tienes así)
- **Autenticación**: `None`

### 2️⃣ **Formato de la petición que recibirá n8n:**

```json
{
  "action": "sendMessage",
  "sessionId": "opcional-id-de-sesion",
  "message": "texto del usuario"
}
```

### 3️⃣ **Formato de respuesta esperada de n8n:**

```json
{
  "sessionId": "id-unico-de-sesion",
  "output": "Respuesta del agente de IA o resultado de la búsqueda"
}
```

---

## 🔄 Cómo funciona ahora

### **Flujo de comunicación:**

```
Usuario escribe mensaje
    ↓
Frontend (script.js) → envía { text, clientId }
    ↓
Backend (server.js) → transforma a { action: "sendMessage", message, sessionId }
    ↓
n8n Chat → procesa con Agente de IA
    ↓
Backend recibe respuesta
    ↓
Frontend muestra resultado
```

### **Manejo de sesiones:**

- Cada usuario web tiene un `clientId` único
- El servidor mantiene un mapa de `clientId` → `sessionId` de n8n
- Esto permite que el Agente de IA mantenga contexto entre mensajes

---

## 🧪 Probar la configuración

### **Opción 1: Probar directamente el chat de n8n**

```powershell
node test-n8n-chat.js
```

**Respuesta esperada:**
```json
{
  "sessionId": "abc123...",
  "output": "¡Hola! ¿En qué puedo ayudarte?"
}
```

### **Opción 2: Probar el sistema completo**

1. Reinicia el servidor:
```powershell
# Detener el actual (Ctrl+C en la terminal)
npm start
```

2. Abre el navegador en: `http://localhost:3000`

3. Escribe un mensaje como:
   - "Hola"
   - "Dame artículos sobre IoT"
   - "https://doi.org/10.32932/rpia.2022.12.093"

---

## ⚠️ Solución de problemas comunes

### **Error: "Error in workflow"**

**Causa**: El workflow de n8n tiene un error interno.

**Solución**:
1. Ve a n8n y revisa el workflow
2. Busca nodos con icono de advertencia (⚠️)
3. Verifica que el "Agente de IA" esté correctamente configurado
4. Asegúrate de que todos los nodos conectados funcionen

### **Error: "sessionId undefined"**

**Causa**: n8n no está devolviendo un `sessionId`.

**Solución**:
1. En n8n, verifica que el modo sea "Embedded Chat"
2. El nodo de chat debe devolver `sessionId` en su respuesta
3. Si usas un nodo "Respond to Webhook", asegúrate de incluir `sessionId`

### **Error: respuesta vacía o null**

**Causa**: El Agente de IA no está generando output.

**Solución**:
1. Revisa la configuración del "Agente de IA" en n8n
2. Verifica que tenga conectado un modelo de lenguaje (OpenAI, etc.)
3. Revisa los logs de ejecución en n8n

---

## 🎨 Personalización

### **Cambiar el endpoint del chat:**

Edita en `server.js` línea 8:
```javascript
const N8N_CHAT_URL = "http://localhost:5678/webhook/TU-NUEVO-PATH/chat";
```

### **Agregar más información en la respuesta:**

Si tu Agente de IA devuelve información estructurada (como la lista de artículos), 
puedes personalizar `formatChatOutput()` en `public/script.js` para mostrarla mejor.

---

## 📊 Estructura de respuesta recomendada del Agente

Para que el sistema muestre bien los resultados, el Agente de IA en n8n debería 
devolver el `output` en uno de estos formatos:

### **Formato 1: Texto simple**
```json
{
  "sessionId": "abc123",
  "output": "Encontré 3 artículos sobre IoT:\n\n1. Artículo A...\n2. Artículo B..."
}
```

### **Formato 2: JSON estructurado (recomendado para artículos)**
```json
{
  "sessionId": "abc123",
  "output": {
    "mode": "SEARCH_BY_KEYWORDS",
    "query": "IoT",
    "results": [
      {
        "title": "IoT Security Survey",
        "authors": ["John Doe"],
        "doi": "10.1234/example",
        "summary": "...",
        "keywords": ["IoT", "security"]
      }
    ]
  }
}
```

El frontend detectará automáticamente el formato y lo mostrará adecuadamente.

---

## ✅ Checklist final

- [ ] Chat de n8n está activo (workflow ejecutándose)
- [ ] "Hacer que el chat esté disponible públicamente" está activado
- [ ] Agente de IA está configurado correctamente
- [ ] Servidor web iniciado (`npm start`)
- [ ] Prueba con `node test-n8n-chat.js` exitosa
- [ ] Interfaz web responde correctamente en `http://localhost:3000`

---

## 🚀 Próximos pasos

Una vez funcionando:

1. **Mejorar el formato de respuesta** del Agente de IA para que muestre artículos estructurados
2. **Agregar historial de chat** persistente
3. **Implementar autenticación** si es necesario
4. **Desplegar en producción** (servidor remoto)
