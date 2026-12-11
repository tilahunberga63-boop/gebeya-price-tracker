// 1. Global Array (Holds our current market updates in memory)
let trackerItems = [];

// 2. Grab DOM elements
const priceList = document.querySelector("#price-list");
const addBtn = document.querySelector("#add-btn");
const priceInput = document.querySelector("#price-input");
const clearButton = document.querySelector("#clear-button");
const searchInput = document.querySelector("#search-input");
const productInput = document.querySelector("#product-input");
const totalCountElement = document.querySelector("#total-items");
const totalValueElement = document.querySelector("#total-value");

// 3. Update Summary Function (Uses .reduce())
function updateSummary() {
  totalCountElement.textContent = trackerItems.length;

  const totalValue = trackerItems.reduce((sum, item) => {
    // Extracts price number from string format like "teff - 15000 ETB"
    const pricePart = item.split("-")[1];
    const price = parseFloat(pricePart) || 0;
    return sum + price;
  }, 0);

  totalValueElement.textContent = totalValue.toLocaleString();
}

// 4. Helper Function: Redraws the UI from our array
function renderList(itemsToRender = trackerItems) {
  priceList.innerHTML = ""; // Clear existing list HTML

  itemsToRender.forEach(function (item) {
    priceList.innerHTML += `<li>${item}</li>`;
  });

  // Automatically update summary numbers whenever the list renders
  updateSummary();
}
 
// 5. PAGE LOAD: Restore array from localStorage
const storedListString = localStorage.getItem("allProducts");

if (storedListString !== null) {
  trackerItems = JSON.parse(storedListString);
  renderList();
}

// 6. CLICK EVENT: Add new product updates
addBtn.addEventListener("click", function () {
  const enteredPrice = priceInput.value;
  const enteredProduct = productInput.value.trim();

  // Validation
  if (enteredProduct !== "" && enteredPrice !== "" && !isNaN(Number(enteredPrice))) {
    const newItem = `${enteredProduct} - ${enteredPrice} ETB`;

    // A. Add new item to our array
    trackerItems.push(newItem);

    // B. Save updated array to localStorage
    localStorage.setItem("allProducts", JSON.stringify(trackerItems));

    // C. Redraw the screen clean from the updated array!
    renderList();

    // Clear inputs 
    priceInput.value = "";
    productInput.value = "";
  } else {
    alert("Please enter a valid product and price!");
  }
});
function addNewItem(product, priceInEbt) {
const convertedUsd =convertEtbToUsd(priceInEbt);  

const itemCard = document.createElement("div");
itemCard.classList.add("market-item");
itemCard.innerHTML = `
    <span class="product-name">${product}</span>
    <span class="product-price">${priceInEbt} ETB</span>
    <span class="usd-badge" style="color: #4a5664; font-size: 0.9em;">(≈ $${convertedUsd} USD)</span>
  `;

document.getElementById("items-container").appendChild(itemCard);


} 

// 7. CLICK EVENT: Clear all items
clearButton.addEventListener("click", function () {
  trackerItems = []; // Reset array to empty
  localStorage.removeItem("allProducts"); // Remove items from local storage
  renderList(); // Redraw list to show empty
});

// 8. INPUT EVENT: Real-time search filter
searchInput.addEventListener("input", function () {
  const searchText = searchInput.value.toLowerCase();
  
  const searchResults = trackerItems.filter(function (item) {
    return item.toLowerCase().includes(searchText);
  });

  renderList(searchResults);
});

let currentUsdRate=0;


async function fetchLiveMarketData() {
  try {
    // 1. Try block: Attempt the risky operation


  const RateCard = document.getElementById("live-rate-card");

  RateCard.textContent = "Fetching live market rates...";


    const response = await fetch("https://api.exchangerate-api.com/v4/latest/ETB");
    
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    
    const data = await response.json();
    const etbToUsdRate = data.rates.USD;
    currentUsdRate = etbToUsdRate;
    RateCard.textContent = `Live Exchange Rate: 1 USD = ${etbToUsdRate} ETB`;

    console.log("Successfully rendered live data on UI:", data);
    
  } catch (error) {
    // 2. Catch block: Handles any errors if the try block fails
    console.error("Something went wrong while fetching:", error.message);
    alert("Failed to fetch live market data. Please check your internet connection.");
    const RateCard = document.getElementById("Live-Rate-Data");
    RateCard.textContent = "Failed to load live market rates.";
  }
}



function convertEtbToUsd(priceInEbt) {


  if (currentUsdRate === 0) {
    return "0.00"; // Return 0 if the rate hasn't been fetched yet
  }
  return (priceInEbt * currentUsdRate).toFixed(2);    


}

// Call the function so it runs when the page loads!
fetchLiveMarketData();




