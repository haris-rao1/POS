let stockList = [];
let currentSuggestions = []; 
let productActiveIndex = -1;
const productInput = document.getElementById("productName");
const productSuggestionList = document.getElementById("suggestionsList");

document.addEventListener("DOMContentLoaded", fetchStockList);

async function fetchStockList() {
    try {
        const response = await fetch('/inventory/stock');
        if (!response.ok) throw new Error('Network response was not ok');

        const result = await response.json();
        stockList = result.data;
        setupInputListener();
    } catch (error) {
        console.error('Error fetching stock list:', error);
    }
}

function setupInputListener() {
    productInput.addEventListener("input", function () {
        const input = this.value.toLowerCase();

        if (input.trim() === "") {
            showSuggestions([]);
            return;
        }

        const suggestions = stockList.filter(item =>
            item.productName.toLowerCase().includes(input)
        );

        currentSuggestions = suggestions; // store for Enter key
        showSuggestions(suggestions);
    });
}

function showSuggestions(suggestions) {
    productSuggestionList.innerHTML = "";
    productActiveIndex = -1;

    suggestions.forEach((item, idx) => {
        const div = document.createElement("div");
        div.classList.add("suggestion-item", "p-2", "cursor-pointer", "hover:bg-gray-200");

        div.textContent = item.productName;
        div.dataset.index = idx;
        div.dataset.item = JSON.stringify(item);

        productSuggestionList.appendChild(div);
    });
}

productSuggestionList.addEventListener("click", function (e) {
    if (e.target.classList.contains("suggestion-item")) {
        const selectedItem = JSON.parse(e.target.dataset.item);
        fillProductFields(selectedItem);
        productSuggestionList.innerHTML = "";
    }
});

function fillProductFields(selectedItem) {
    productInput.value = selectedItem.productName;
}



productInput.addEventListener("keydown", (e) => {
    const items = productSuggestionList.querySelectorAll(".suggestion-item");
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
        e.preventDefault();
        productActiveIndex = (productActiveIndex + 1) % items.length;
        updateActiveSuggestion(items);
    } 
    else if (e.key === "ArrowUp") {
        e.preventDefault();
        productActiveIndex = (productActiveIndex - 1 + items.length) % items.length;
        updateActiveSuggestion(items);
    } 
    else if (e.key === "Enter") {
        e.preventDefault();
        if (productActiveIndex >= 0) {
            const selectedItem = currentSuggestions[productActiveIndex];
            fillProductFields(selectedItem);
            productSuggestionList.innerHTML = "";
        }
    }
});

function updateActiveSuggestion(items) {
    items.forEach((item, index) => {
        if (index === productActiveIndex) {
            item.classList.add("bg-blue-100");
            item.scrollIntoView({ block: "nearest" });
        } else {
            item.classList.remove("bg-blue-100");
        }
    });
}
