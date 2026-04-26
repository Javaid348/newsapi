const API_KEY = '3c859170ffe54cb499845c025976ccc3';
const NEWS_API_BASE_URL = 'https://newsapi.org/v2';

const newsContainer = document.getElementById('news-container');
const loadingIndicator = document.getElementById('loading');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');

/**
 * Fetches news from the API
 * @param {string} endpoint - The API endpoint (top-headlines or everything)
 * @param {object} params - Query parameters
 */
async function fetchNews(endpoint, params = {}) {
    showLoading(true);
    newsContainer.innerHTML = '';

    const queryString = new URLSearchParams({
        apiKey: API_KEY,
        ...params
    }).toString();

    const url = `${NEWS_API_BASE_URL}/${endpoint}?${queryString}`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }

        displayNews(data.articles);
    } catch (error) {
        console.error("Could not fetch the news:", error);
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

/**
 * Displays news articles in the container
 * @param {Array} articles 
 */
function displayNews(articles) {
    if (!articles || articles.length === 0) {
        newsContainer.innerHTML = `<p class="error-message">No news found for your request.</p>`;
        return;
    }

    const articlesHtml = articles
        .filter(article => article.title !== '[Removed]')
        .map(article => {
            const imageUrl = article.urlToImage || 'https://via.placeholder.com/400x200?text=No+Image+Available';
            const description = article.description || 'No description available for this article.';
            
            return `
                <div class="news-article">
                    <img src="${imageUrl}" alt="${article.title}" onerror="this.src='https://via.placeholder.com/400x200?text=Image+Not+Found'">
                    <div class="article-content">
                        <h2>${article.title}</h2>
                        <p>${description}</p>
                        <a href="${article.url}" target="_blank">Read Full Story &rarr;</a>
                    </div>
                </div>
            `;
        }).join('');

    newsContainer.innerHTML = articlesHtml;
}

/**
 * Handles category button clicks
 */
function handleCategoryClick(button, category) {
    // Update active UI state
    document.querySelectorAll('.categories button').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // Clear search input when switching categories
    searchInput.value = '';

    fetchNews('top-headlines', { country: 'us', category });
}

/**
 * Performs search
 */
function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
        // Deactivate category buttons
        document.querySelectorAll('.categories button').forEach(btn => btn.classList.remove('active'));
        fetchNews('everything', { q: query, sortBy: 'publishedAt', language: 'en' });
    }
}

function showLoading(isLoading) {
    loadingIndicator.style.display = isLoading ? 'block' : 'none';
}

function showError(message) {
    newsContainer.innerHTML = `
        <div class="error-message">
            <p>Oops! Something went wrong.</p>
            <small>${message}</small>
        </div>
    `;
}

// Event Listeners
searchButton.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSearch();
});

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    fetchNews('top-headlines', { country: 'us', category: 'general' });
});