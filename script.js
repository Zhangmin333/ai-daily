const DATA_FILE = 'data.json';
const CACHE_KEY = 'ai_daily_cache';
const CACHE_EXPIRY = 30 * 60 * 1000;

async function loadData() {
    const newsList = document.getElementById('newsList');
    const glossaryList = document.getElementById('glossaryList');
    const updateTimeEl = document.getElementById('updateTime');

    try {
        const cached = getCachedData();
        
        if (cached) {
            renderNews(cached.news, newsList);
            renderGlossary(cached.glossary, glossaryList);
            updateTimeEl.textContent = cached.updateTime;
        }

        const response = await fetch(DATA_FILE + '?t=' + Date.now());
        if (!response.ok) throw new Error('Network response was not ok');
        
        const data = await response.json();
        
        setCachedData(data);
        renderNews(data.news || [], newsList);
        renderGlossary(data.glossary || [], glossaryList);
        updateTimeEl.textContent = data.updateTime || new Date().toLocaleString('zh-CN');

    } catch (error) {
        console.error('Error loading data:', error);
        
        if (!getCachedData()) {
            newsList.innerHTML = '<div class="error">加载失败，请检查网络后刷新</div>';
            glossaryList.innerHTML = '<div class="error">加载失败，请检查网络后刷新</div>';
        }
    }
}

function renderNews(news, container) {
    if (!news || news.length === 0) {
        container.innerHTML = '<div class="loading">暂无动态</div>';
        return;
    }

    container.innerHTML = news.map(item => `
        <article class="news-item">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.summary)}</p>
            ${item.source ? `<span class="news-source">${escapeHtml(item.source)}</span>` : ''}
        </article>
    `).join('');
}

function renderGlossary(glossary, container) {
    if (!glossary || glossary.length === 0) {
        container.innerHTML = '<div class="loading">暂无词条</div>';
        return;
    }

    container.innerHTML = glossary.map(item => `
        <div class="glossary-item">
            <div class="glossary-term">${escapeHtml(item.term)}</div>
            ${item.english ? `<div class="glossary-english">${escapeHtml(item.english)}</div>` : ''}
            <div class="glossary-desc">${escapeHtml(item.desc)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getCachedData() {
    try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (!cached) return null;
        
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp > CACHE_EXPIRY) return null;
        
        return data;
    } catch {
        return null;
    }
}

function setCachedData(data) {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
    } catch {
        console.warn('Failed to cache data');
    }
}

document.addEventListener('DOMContentLoaded', loadData);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    });
}
