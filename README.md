# 🔬 Sistema de Búsqueda de Artículos Científicos

Sistema web para búsqueda y visualización de artículos científicos integrado con **n8n** y **AI Agent**. Permite realizar búsquedas avanzadas y visualizar los resultados con gráficos interactivos.

## ✨ Características

- 🔍 **Búsqueda inteligente** de artículos científicos mediante n8n AI Agent
- 📊 **Visualización gráfica** con Chart.js (distribución por año, fuentes, palabras clave, relevancia)
- 📝 **Tarjetas de artículos** con información detallada (título, DOI, autores, resumen, keywords)
- 📥 **Exportar resultados** a archivo de texto
- 🔄 **Ordenar por relevancia** (ascendente/descendente)
- 📋 **Copiar DOI** y compartir artículos
- 🎨 **Interfaz moderna** con diseño responsive

## 🛠️ Tecnologías

- **Backend**: Node.js + Express
- **Frontend**: HTML5, CSS3, JavaScript (ES6)
- **Gráficos**: Chart.js
- **Integración**: n8n workflow con AI Agent
- **APIs**: Fetch API, Web Share API, Clipboard API

## 📦 Instalación

1. **Clonar el repositorio:**
```bash
git clone https://github.com/Cesar-AC/busqueda-articulos-cientificos.git
cd busqueda-articulos-cientificos
```

2. **Instalar dependencias:**
```bash
npm install
```

3. **Configurar n8n:**
   - Asegúrate de tener n8n corriendo (puerto 5678)
   - Configura el webhook en tu workflow de n8n
   - Actualiza la URL del webhook en `server.js`:
     ```javascript
     const N8N_CHAT_URL = 'http://localhost:5678/webhook-test/TU_WEBHOOK_ID';
     ```

4. **Iniciar el servidor:**
```bash
npm start
```

5. **Abrir en el navegador:**
```
http://localhost:3000
```

## 🚀 Uso

1. **Escribe tu consulta** en el área de búsqueda
2. **Presiona "Buscar artículos"** o Enter
3. **Visualiza los resultados**:
   - Resumen de la búsqueda
   - 4 gráficos estadísticos
   - Lista de artículos con detalles completos
4. **Interactúa** con los resultados:
   - Ver artículo completo
   - Copiar DOI
   - Compartir
   - Exportar a archivo
   - Ordenar por relevancia

## 📂 Estructura del Proyecto

```
busqueda-articulos-cientificos/
├── server.js           # Servidor Express + proxy a n8n
├── package.json        # Dependencias y scripts
├── public/            
│   ├── index.html      # Interfaz de búsqueda
│   ├── styles.css      # Estilos visuales
│   └── script.js       # Lógica + Chart.js
├── test-n8n-chat.js    # Script de prueba para webhook
└── README.md           # Este archivo
```

## 🔧 Configuración de n8n

### Workflow recomendado:
```
Webhook (POST) → Code Node → AI Agent
```

### Configuración del Webhook:
- **Método**: POST
- **Path**: `/webhook-test/tu-id-unico`
- **Response Mode**: "When Last Node Finishes"
- ⚠️ **No uses** un nodo "Respond to Webhook" adicional

### Formato de respuesta esperado (JSON):
```json
{
  "mode": "SEARCH_BY_KEYWORDS",
  "query": "machine learning",
  "date_range": {
    "from": "2020-01-01",
    "to": "2025-10-25"
  },
  "results": [
    {
      "title": "Título del artículo",
      "url": "https://...",
      "doi": "10.1234/...",
      "source": "Nature",
      "published_date": "2024-05-15",
      "authors": ["Autor 1", "Autor 2"],
      "summary": "Resumen del artículo...",
      "keywords": ["AI", "ML", "Deep Learning"],
      "relevance_score": 95
    }
  ]
}
```

## 🎨 Capturas

*(Agrega aquí capturas de pantalla de tu sistema en funcionamiento)*

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.

## 👨‍💻 Autor

**Cesar-AC**
- GitHub: [@Cesar-AC](https://github.com/Cesar-AC)

## 🙏 Agradecimientos

- n8n por la plataforma de automatización
- Chart.js por las visualizaciones
- Comunidad open source

---

⭐ Si te gusta este proyecto, ¡dale una estrella en GitHub!
