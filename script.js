// 1. State (Single source of truth using structured objects)
let trackerItems = [];
let currentUsdRate = 0;

// 2. Grab DOM elements
const priceList = document.querySelector("#price-list");
const addBtn = document.querySelector("#add-btn");
const priceInput = document.querySelector("#price-input");
const productInput = document.querySelector("#product-input");
const clearButton = document.querySelector("#clear-button");
const searchInput = document.querySelector("#search-input");
const totalCountElement = document.querySelector("#total-items");
const totalValueElement = document.querySelector("#total-value");
const rateCard = document.querySelector("#live-rate-card");

// 3. Currency Helper
function convertEtbToUsd(priceInEtb) {
  if (currentUsdRate === 0) return "0.00";
  return (priceInEtb * currentUsdRate).toFixed(2);
}

// 4. Update Summary Totals
function updateSummary(items = trackerItems) {
  totalCountElement.textContent = items.length;

  const totalValue = items.reduce((sum, item) => sum + item.price, 0);
  totalValueElement.textContent = totalValue.toLocaleString();
}

// 5. Render UI from State
function renderList(itemsToRender = trackerItems) {
  priceList.innerHTML = "";

  itemsToRender.forEach((item) => {
    const convertedUsd = convertEtbToUsd(item.price);
    const li = document.createElement("li");
    li.classList.add("market-item");

    li.innerHTML = `
      <span class="product-name">${item.name}</span>
      <span class="product-price">${item.price.toLocaleString()} ETB</span>
      <span class="usd-badge" style="color: #4a5664; font-size: 0.9em;">(≈ $${convertedUsd} USD)</span>
      <button class="delete-btn" data-id="${item.id}" style="margin-left: 8px;">✕</button>
    `;

    priceList.appendChild(li);
  });

  updateSummary(itemsToRender);
}

// 6. Save & Refresh Helper
function saveAndRender() {
  localStorage.setItem("allProducts", JSON.stringify(trackerItems));
  renderList();
}

// 7. Fetch Live Exchange Rate (Async / Await)
async function fetchLiveMarketData() {
  try {
    rateCard.textContent = "Fetching live market rates...";
    const response = await fetch("https://api.exchangerate-api.com/v4/latest/ETB");

    if (!response.ok) {
      throw new Error("Network response was not ok");
    }

    const data = await response.json();
    currentUsdRate = data.rates.USD;

    // 1 USD = (1 / ETB-to-USD rate) ETB
    const oneUsdInEtb = (1 / currentUsdRate).toFixed(2);
    rateCard.textContent = `Live Rate: 1 USD = ${oneUsdInEtb} ETB`;

    // Re-render list so existing items immediately update their USD badges
    renderList();
  } catch (error) {
    console.error("Error fetching market data:", error.message);
    rateCard.textContent = "Offline mode: Live exchange rate unavailable.";
  }
}

// 8. Event Listeners
addBtn.addEventListener("click", () => {
  const name = productInput.value.trim();
  const price = parseFloat(priceInput.value);

  if (name !== "" && !isNaN(price) && price > 0) {
    trackerItems.push({
      id: Date.now(), // Unique ID for deleting later
      name: name,
      price: price
    });

    saveAndRender();
    productInput.value = "";
    priceInput.value = "";
  } else {
    alert("Please enter a valid product name and positive price.");
  }
});

// Event Delegation for Deleting Single Items
priceList.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {
    const idToDelete = Number(event.target.dataset.id);
    trackerItems = trackerItems.filter((item) => item.id !== idToDelete);
    saveAndRender();
  }
});

clearButton.addEventListener("click", () => {
  trackerItems = [];
  localStorage.removeItem("allProducts");
  renderList();
});

searchInput.addEventListener("input", () => {
  const searchText = searchInput.value.toLowerCase();
  const filtered = trackerItems.filter((item) =>
    item.name.toLowerCase().includes(searchText)
  );
  renderList(filtered);
});

// 9. Initialize App on Page Load
const storedData = localStorage.getItem("allProducts");
if (storedData !== null) {
  // Filter out any old string-format items from before the upgrade
  const parsed = JSON.parse(storedData);
  trackerItems = parsed.filter((item) => typeof item === "object" && item !== null);
  renderList();
}

fetchLiveMarketData();