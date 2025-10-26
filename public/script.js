// Elementos del DOM
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const searchSummary = document.getElementById('searchSummary');
const statsSection = document.getElementById('statsSection');
const resultsSection = document.getElementById('resultsSection');
const articlesList = document.getElementById('articlesList');
const errorState = document.getElementById('errorState');
const exportBtn = document.getElementById('exportBtn');
const sortBtn = document.getElementById('sortBtn');

// ID único del cliente
const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Variables globales para gráficos
let charts = {
    year: null,
    source: null,
    relevance: null
};

let currentData = null;

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSearch();
    }
});

exportBtn.addEventListener('click', exportResults);
sortBtn.addEventListener('click', toggleSort);

// Función para usar ejemplos
function useExample(text) {
    searchInput.value = text;
    searchInput.focus();
}

// Función principal de búsqueda
async function handleSearch() {
    const query = searchInput.value.trim();
    
    if (!query) {
        alert('Por favor, escribe una consulta');
        return;
    }
    
    // Mostrar estado de carga
    showLoading();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: query, clientId })
        });
        
        const data = await response.json();
        console.log('📥 Respuesta:', data);
        
        if (data.error) {
            showError(data.error);
        } else {
            currentData = data;
            displayResults(data);
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
        showError('No se pudo conectar con el servidor. Verifica que esté corriendo.');
    }
}

// Mostrar estado de carga
function showLoading() {
    emptyState.style.display = 'none';
    loadingState.style.display = 'block';
    searchSummary.style.display = 'none';
    statsSection.style.display = 'none';
    resultsSection.style.display = 'none';
    errorState.style.display = 'none';
}

// Mostrar error
function showError(message) {
    emptyState.style.display = 'none';
    loadingState.style.display = 'none';
    searchSummary.style.display = 'none';
    statsSection.style.display = 'none';
    resultsSection.style.display = 'none';
    errorState.style.display = 'block';
    
    errorState.innerHTML = `
        <div class="error-icon">❌</div>
        <h3>Error en la búsqueda</h3>
        <p>${escapeHtml(message)}</p>
    `;
}

// Mostrar resultados
function displayResults(data) {
    loadingState.style.display = 'none';
    
    if (!data.results || data.results.length === 0) {
        showError('No se encontraron artículos que coincidan con tu búsqueda.');
        return;
    }
    
    // Mostrar resumen
    displaySearchSummary(data);
    
    // Mostrar estadísticas y gráficos
    displayStats(data);
    
    // Mostrar lista de artículos
    displayArticles(data.results);
    
    // Hacer visible todo
    searchSummary.style.display = 'block';
    statsSection.style.display = 'block';
    resultsSection.style.display = 'block';
}

// Mostrar resumen de búsqueda
function displaySearchSummary(data) {
    const mode = getModeLabel(data.mode);
    const dateRange = data.date_range ? 
        `${data.date_range.from} → ${data.date_range.to}` : 
        'No especificado';
    
    searchSummary.innerHTML = `
        <h3>📊 Resumen de la Búsqueda</h3>
        <div class="summary-info">
            <div class="summary-item">
                <span class="summary-label">Modo:</span>
                <span class="summary-value">${mode}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Consulta:</span>
                <span class="summary-value">"${escapeHtml(data.query)}"</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Rango temporal:</span>
                <span class="summary-value">${dateRange}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Resultados encontrados:</span>
                <span class="summary-value">${data.results.length}</span>
            </div>
        </div>
    `;
}

// Obtener etiqueta del modo
function getModeLabel(mode) {
    const labels = {
        'SUMMARIZE_BY_DOI': '📄 Resumen por DOI',
        'SEARCH_BY_TOPIC': '🔍 Búsqueda por Tema',
        'SEARCH_BY_KEYWORDS': '🔑 Búsqueda por Palabras Clave'
    };
    return labels[mode] || mode;
}

// Mostrar estadísticas y gráficos
function displayStats(data) {
    const results = data.results;
    
    // Destruir gráficos anteriores
    Object.values(charts).forEach(chart => {
        if (chart) chart.destroy();
    });
    
    // 1. Gráfico de distribución por año
    createYearChart(results);
    
    // 2. Gráfico de fuentes
    createSourceChart(results);
    
    // 3. Nube de palabras clave
    createKeywordsCloud(results);
    
    // 4. Gráfico de relevancia
    createRelevanceChart(results);
}

// Gráfico de distribución por año
function createYearChart(results) {
    const yearCounts = {};
    results.forEach(r => {
        if (r.published_date) {
            const year = r.published_date.substring(0, 4);
            yearCounts[year] = (yearCounts[year] || 0) + 1;
        }
    });
    
    const ctx = document.getElementById('yearChart').getContext('2d');
    charts.year = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(yearCounts).sort(),
            datasets: [{
                label: 'Artículos publicados',
                data: Object.values(yearCounts),
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } }
            }
        }
    });
}

// Gráfico de fuentes
function createSourceChart(results) {
    const sourceCounts = {};
    results.forEach(r => {
        const source = r.source || 'Desconocido';
        sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });
    
    // Top 5 fuentes
    const sorted = Object.entries(sourceCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    const ctx = document.getElementById('sourceChart').getContext('2d');
    charts.source = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: sorted.map(s => s[0]),
            datasets: [{
                data: sorted.map(s => s[1]),
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(118, 75, 162, 0.8)',
                    'rgba(237, 100, 166, 0.8)',
                    'rgba(255, 154, 73, 0.8)',
                    'rgba(52, 211, 153, 0.8)'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// Nube de palabras clave
function createKeywordsCloud(results) {
    const keywordCounts = {};
    results.forEach(r => {
        if (r.keywords && Array.isArray(r.keywords)) {
            r.keywords.forEach(kw => {
                keywordCounts[kw] = (keywordCounts[kw] || 0) + 1;
            });
        }
    });
    
    // Top 15 keywords
    const sorted = Object.entries(keywordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15);
    
    const cloud = document.getElementById('keywordsCloud');
    cloud.innerHTML = sorted.map(([kw, count]) => `
        <div class="keyword-bubble" style="font-size: ${0.8 + Math.min(count * 0.2, 0.6)}rem;">
            ${escapeHtml(kw)}
            <span style="opacity: 0.7;">(${count})</span>
        </div>
    `).join('');
}

// Gráfico de relevancia
function createRelevanceChart(results) {
    const ctx = document.getElementById('relevanceChart').getContext('2d');
    charts.relevance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: results.map((r, i) => `#${i+1}`),
            datasets: [{
                label: 'Puntuación de relevancia',
                data: results.map(r => r.relevance_score || 0),
                fill: true,
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });
}

// Mostrar lista de artículos
function displayArticles(results) {
    articlesList.innerHTML = results.map((article, index) => `
        <div class="article-card" data-index="${index}">
            <div class="article-header">
                <div class="article-number">#${index + 1}</div>
                <div class="article-title">
                    <h3>
                        <a href="${escapeHtml(article.url)}" target="_blank" rel="noopener">
                            ${escapeHtml(article.title)}
                        </a>
                    </h3>
                </div>
                <div class="relevance-badge">
                    ${article.relevance_score}%
                </div>
            </div>
            
            <div class="article-meta">
                ${article.published_date ? `
                    <div class="meta-item">
                        <span>📅</span>
                        <strong>Publicado:</strong> ${escapeHtml(article.published_date)}
                    </div>
                ` : ''}
                ${article.source ? `
                    <div class="meta-item">
                        <span>📚</span>
                        <strong>Fuente:</strong> ${escapeHtml(article.source)}
                    </div>
                ` : ''}
                ${article.doi ? `
                    <div class="meta-item">
                        <span>🔗</span>
                        <strong>DOI:</strong> 
                        <a href="https://doi.org/${cleanDOI(article.doi)}" target="_blank">${escapeHtml(cleanDOI(article.doi))}</a>
                    </div>
                ` : ''}
            </div>
            
            ${article.authors && article.authors.length > 0 ? `
                <div class="article-authors">
                    <strong>👥 Autores:</strong>
                    <span class="authors-list">${article.authors.map(escapeHtml).join(', ')}</span>
                </div>
            ` : ''}
            
            ${article.summary ? `
                <div class="article-summary">
                    <strong>📝 Resumen:</strong><br>
                    ${escapeHtml(article.summary)}
                </div>
            ` : ''}
            
            ${article.keywords && article.keywords.length > 0 ? `
                <div class="article-keywords">
                    ${article.keywords.map(kw => `<span class="keyword-tag">${escapeHtml(kw)}</span>`).join('')}
                </div>
            ` : ''}
            
            <div class="article-actions">
                <a href="${escapeHtml(article.url)}" target="_blank" class="article-btn">
                    🔗 Ver artículo completo
                </a>
                ${article.doi ? `
                    <button class="article-btn" onclick="copyDOI('${escapeHtml(cleanDOI(article.doi))}')">
                        📋 Copiar DOI
                    </button>
                ` : ''}
                <button class="article-btn" onclick="shareArticle(${index})">
                    🔗 Compartir
                </button>
            </div>
        </div>
    `).join('');
}

// Limpiar DOI (quitar URLs redundantes)
function cleanDOI(doi) {
    return doi.replace(/https?:\/\/(doi\.org\/)+/g, '').replace(/["']/g, '').trim();
}

// Copiar DOI al portapapeles
function copyDOI(doi) {
    navigator.clipboard.writeText(doi).then(() => {
        alert('DOI copiado al portapapeles: ' + doi);
    });
}

// Compartir artículo
function shareArticle(index) {
    const article = currentData.results[index];
    const text = `${article.title}\nDOI: ${cleanDOI(article.doi || '')}\n${article.url}`;
    
    if (navigator.share) {
        navigator.share({ title: article.title, text: text, url: article.url });
    } else {
        navigator.clipboard.writeText(text).then(() => {
            alert('Información del artículo copiada al portapapeles');
        });
    }
}

// Exportar resultados
function exportResults() {
    if (!currentData) return;
    
    const text = currentData.results.map((r, i) => `
${i + 1}. ${r.title}
   DOI: ${cleanDOI(r.doi || 'N/A')}
   URL: ${r.url}
   Fecha: ${r.published_date || 'N/A'}
   Fuente: ${r.source || 'N/A'}
   Autores: ${(r.authors || []).join(', ')}
   Resumen: ${r.summary || 'N/A'}
   Palabras clave: ${(r.keywords || []).join(', ')}
   Relevancia: ${r.relevance_score}%
`).join('\n' + '-'.repeat(80) + '\n');
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resultados_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// Toggle ordenamiento
let sortAsc = false;
function toggleSort() {
    if (!currentData) return;
    
    sortAsc = !sortAsc;
    currentData.results.sort((a, b) => {
        return sortAsc ? 
            a.relevance_score - b.relevance_score : 
            b.relevance_score - a.relevance_score;
    });
    
    displayArticles(currentData.results);
    sortBtn.textContent = sortAsc ? '⬆️ Relevancia ↑' : '⬇️ Relevancia ↓';
}

// Escapar HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
