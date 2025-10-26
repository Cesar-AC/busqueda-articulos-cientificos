# 🎯 RESUMEN: Sistema de Chat con n8n

## ✅ Lo que se ha creado

### 1. **Sistema web completo**
- ✅ Servidor Node.js (`server.js`)
- ✅ Interfaz de chat web (`public/index.html`)
- ✅ Estilos profesionales (`public/styles.css`)
- ✅ Lógica del frontend (`public/script.js`)

### 2. **Integración con n8n**
- ✅ Conexión con el chat de n8n (Agente de IA)
- ✅ Manejo de sesiones de chat
- ✅ Soporte para múltiples usuarios simultáneos
- ✅ Formato adaptativo de respuestas

### 3. **Herramientas de diagnóstico**
- ✅ Script de prueba (`test-n8n-chat.js`)
- ✅ Guía de configuración (`CONFIGURACION-N8N-CHAT.md`)
- ✅ Solución de problemas (`SOLUCION-ERROR-N8N.md`)

---

## 🔄 Cómo funciona el sistema

```
┌─────────────────┐
│  Usuario Web    │
│  (navegador)    │
└────────┬────────┘
         │ Escribe mensaje
         ↓
┌─────────────────────────────┐
│  Frontend (script.js)       │
│  - Genera clientId único    │
│  - Envía { text, clientId } │
└────────┬────────────────────┘
         │ POST /api/chat
         ↓
┌─────────────────────────────────────────┐
│  Backend (server.js)                    │
│  - Mantiene mapa clientId → sessionId   │
│  - Transforma a formato n8n:            │
│    { chatInput, sessionId }             │
└────────┬────────────────────────────────┘
         │ POST al webhook
         ↓
┌─────────────────────────────────────────┐
│  n8n (Workflow con Agente de IA)        │
│  - Recibe chatInput                     │
│  - Procesa con Agente de IA             │
│  - Busca artículos (si aplica)          │
│  - Devuelve { output, sessionId }       │
└────────┬────────────────────────────────┘
         │ JSON response
         ↓
┌─────────────────────────────┐
│  Backend                    │
│  - Guarda sessionId         │
│  - Reenvía respuesta        │
└────────┬────────────────────┘
         │
         ↓
┌─────────────────────────────┐
│  Frontend                   │
│  - Detecta formato          │
│  - Muestra bonito:          │
│    • Texto con formato      │
│    • Artículos listados     │
│    • Keywords como tags     │
└─────────────────────────────┘
```

---

## 🚨 PROBLEMA ACTUAL

**Estado:** ❌ El webhook de n8n devuelve error 500

**Mensaje:** `{"message": "Error in workflow"}`

**Causa:** El workflow en n8n tiene un error de configuración interno.

---

## ✅ SOLUCIÓN (Paso a paso)

### **Paso 1: Revisar tu workflow en n8n**

Abre n8n → Ve a tu workflow → Busca estos problemas:

#### ⚠️ Problema común 1: Agente de IA sin modelo
- **Síntoma:** Nodo "Agente de IA" tiene ícono de advertencia (⚠️)
- **Solución:** 
  1. Click en el nodo "Agente de IA"
  2. En "Model", selecciona un modelo (ej: OpenAI GPT-4)
  3. Configura las credenciales API
  4. Guarda

#### ⚠️ Problema común 2: Campo chatInput no llega
- **Síntoma:** Error "chatInput is undefined"
- **Solución:**
  1. Agrega un nodo "Set" o "Code" después del webhook
  2. Extrae el campo correcto del body:
  ```javascript
  return [{
    json: {
      chatInput: $json.body.chatInput || $json.body.text || $json.body.message
    }
  }];
  ```

#### ⚠️ Problema común 3: Herramientas mal configuradas
- **Síntoma:** Error en ejecución de herramientas
- **Solución:**
  1. Desconecta temporalmente todas las herramientas
  2. Prueba solo el Agente de IA
  3. Reconecta herramientas una por una

### **Paso 2: Probar con workflow mínimo**

Crea un workflow simple para probar:

```
Webhook (POST)
    ↓
Set Node:
  - output: "Recibí: {{ $json.body.chatInput }}"
```

Si esto funciona, el problema está en el Agente de IA.

### **Paso 3: Importar workflow funcional**

He creado un workflow básico en: `n8n-workflow-basico.json`

Importalo en n8n:
1. Menu → Import from File
2. Selecciona `n8n-workflow-basico.json`
3. Activa el workflow
4. Prueba

---

## 🧪 VERIFICAR QUE FUNCIONE

### **Test 1: Probar el webhook directamente**

```powershell
node test-n8n-chat.js
```

**✅ Respuesta correcta:**
```json
{
  "sessionId": "abc123...",
  "output": "Recibí tu mensaje: Hola"
}
```

**❌ Error (actual):**
```json
{
  "message": "Error in workflow"
}
```

### **Test 2: Probar el sistema web**

1. Inicia el servidor:
```powershell
npm start
```

2. Abre: `http://localhost:3000`

3. Escribe: "Hola"

4. Deberías ver la respuesta del Agente de IA

---

## 📋 CHECKLIST DE CONFIGURACIÓN

### En n8n:
- [ ] Workflow está activo (toggle verde)
- [ ] Nodo de chat/webhook configurado correctamente
- [ ] Agente de IA tiene modelo configurado (OpenAI, etc.)
- [ ] Agente de IA tiene credenciales válidas
- [ ] El campo de entrada es `{{ $json.chatInput }}`
- [ ] No hay íconos de advertencia (⚠️) en ningún nodo
- [ ] Al ejecutar manualmente, funciona correctamente

### En el sistema:
- [ ] `npm install` ejecutado
- [ ] Servidor iniciado con `npm start`
- [ ] Test `node test-n8n-chat.js` exitoso
- [ ] Interfaz web abre en `http://localhost:3000`

---

## 🎯 PRÓXIMOS PASOS

### Una vez que funcione:

1. **Personalizar respuestas del Agente:**
   - Configura el prompt del Agente de IA en n8n
   - Define cómo debe responder a consultas de artículos
   - Configura las herramientas que puede usar

2. **Mejorar la interfaz:**
   - Personaliza colores en `public/styles.css`
   - Agrega más ejemplos en la UI
   - Mejora el formato de resultados

3. **Agregar funcionalidades:**
   - Historial de chat persistente
   - Exportar resultados
   - Filtros avanzados
   - Autenticación de usuarios

---

## 📞 ¿NECESITAS AYUDA?

### Para solucionar el error actual:

1. **Lee:** `SOLUCION-ERROR-N8N.md` (guía detallada)
2. **Ejecuta logs en n8n:**
   - Click en "Executions" en n8n
   - Ve la última ejecución fallida
   - Revisa el error específico
3. **Comparte:** El error específico que ves en n8n

### Archivos de ayuda:
- 📘 `README.md` - Documentación general
- 🔧 `SOLUCION-ERROR-N8N.md` - Solución detallada de errores
- ⚙️ `CONFIGURACION-N8N-CHAT.md` - Guía de configuración

---

## 🎉 RESULTADO FINAL ESPERADO

Cuando todo funcione correctamente:

1. Usuario escribe en el chat web
2. El mensaje llega al Agente de IA en n8n
3. El Agente procesa y busca artículos
4. La respuesta se muestra formateada en la web
5. La conversación mantiene contexto (gracias a sessionId)

**¡Un chat científico completo funcionando!** 🚀
