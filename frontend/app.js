
const coinGrid = document.getElementById('coinGrid');
const searchInput = document.getElementById('coinSearch');
const currencySelect = document.getElementById('currencySelect');
const loader = document.getElementById('loader');
const overlay = document.getElementById('overlay');

let currentCurrency = 'usd'; 
let allCoins = [];           

/**
 * 3. UI UTILITIES
 * Shows/hides the loading spinner and background overlay
 */
function toggleLoading(isLoading) {
    loader.style.display = isLoading ? 'block' : 'none';
    overlay.style.display = isLoading ? 'block' : 'none';
}


function formatPrice(price, currency) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency.toUpperCase(),
    }).format(price);
}

async function getCryptoData() {
    toggleLoading(true);
    try {
        const response = await fetch(`/api/crypto-prices?vs_currency=${currentCurrency}`);
        allCoins = await response.json();
        displayCoins(allCoins);
    } catch (error) {
        console.error("Fetch Error:", error);
        coinGrid.innerHTML = `<div class="error">Error loading market data.</div>`;
    } finally {
        toggleLoading(false); //
    }
}


function displayCoins(coins) {
    coinGrid.innerHTML = ''; // Clear previous content

    if (!coins || coins.length === 0) {
        coinGrid.innerHTML = '<div class="error">No coins found.</div>';
        return;
    }

    coins.forEach(coin => {
        const card = document.createElement('div');
        card.className = 'card';
        
        // Color logic for price movement
        const priceChangeClass = coin.price_change_percentage_24h >= 0 ? 'up' : 'down';
        
        card.innerHTML = `
            <div class="card-header">
                <img src="${coin.image}" alt="${coin.name}">
                <h3>${coin.name} <span>(${coin.symbol.toUpperCase()})</span></h3>
            </div>
            <div class="price">${formatPrice(coin.current_price, currentCurrency)}</div>
            <div class="change ${priceChangeClass}">
                ${coin.price_change_percentage_24h?.toFixed(2) || '0.00'}% (24h)
            </div>
        `;
        coinGrid.appendChild(card);
    });
}

searchInput.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
        const query = e.target.value.toLowerCase().trim();
        if (!query) {
            getCryptoData();
            return;
        }

        toggleLoading(true);
        try {

            const searchRes = await fetch(`/api/search?q=${query}`);
            const searchData = await searchRes.json();

            if (searchData.length > 0) {
                const coinId = searchData[0].id;
                const marketRes = await fetch(`/api/crypto-prices?vs_currency=${currentCurrency}&ids=${coinId}`);
                const marketData = await marketRes.json();
                displayCoins(marketData);
            } else {
                coinGrid.innerHTML = `<div class="error">No coin found for "${query}"</div>`;
            }
        } catch (error) {
            console.error("Search errr:", error);
        } finally {
            toggleLoading(false);
        }
    }
});

currencySelect.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    getCryptoData(); 
});

setInterval(getCryptoData, 60000);
getCryptoData();