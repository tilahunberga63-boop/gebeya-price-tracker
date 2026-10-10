// 1. Grab DOM elements
const priceList = document.querySelector("#price-list");
const addBtn = document.querySelector("#add-btn");
const priceInput = document.querySelector("#price-input");
const productInput = document.querySelector("#product-input");
const clearButton =document.querySelector("#clear-button");


// 2. Global Array (Holds our current market updates in memory)
let trackerItems = [];

// 3. Helper Function: Redraws the UI from our array
function renderList() {
  // Clear the existing list HTML so we don't get duplicates!
  priceList.innerHTML = "";

  // Loop through the array and append each item to the screen
  trackerItems.forEach(function (item) {
    priceList.innerHTML += `<li>${item}</li>`;
  });
}

// 4. PAGE LOAD: Restore array from localStorage
const storedListString = localStorage.getItem("allProducts");

if (storedListString !== null) {
  // Parse JSON string back into a real JS array
  trackerItems = JSON.parse(storedListString);
  
  // Render stored items on screen
  renderList();
}

// 5. CLICK EVENT: Add new product updates
addBtn.addEventListener("click", function () {
  const enteredPrice = priceInput.value;
  const enteredProduct = productInput.value;

  // Validation
  if (enteredProduct !== "" && enteredPrice !== "" && !isNaN(enteredPrice)) {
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

clearButton.addEventListener("click",function(){

trackerItems =[];//reset the array to empty
localStorage.removeItem("allProducts");//remove the item from local storage
renderList();//redraw the list to show empty

})
