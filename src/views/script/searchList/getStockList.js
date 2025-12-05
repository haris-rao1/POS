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


document.getElementById("barcode").addEventListener("input", function () {
    const barcodeInput = this.value.trim();
    if (barcodeInput === "") return;    
    const matchedItem = stockList.find(item => item.barcode === barcodeInput);
    if (matchedItem) {
        fillProductFields(matchedItem);
        productSuggestionList.innerHTML = "";
    }
});



function fillProductFields(selectedItem) {
    productInput.value = selectedItem.productName;
    document.getElementById("barcode").value = selectedItem.barcode || '';
    document.getElementById("stockAvailable").textContent = selectedItem.readableStock || '\u00A0';
    document.getElementById("primaryUnitLabel").textContent = selectedItem.primaryUnit;
    document.getElementById("secondaryUnitLabel").textContent = selectedItem.secondaryUnit || "Secondary unit";
    document.getElementById("conversionRate").value = selectedItem.conversionRate;
    document.getElementById("costPriceSubUnit").value = Math.round(selectedItem.costPriceSubUnit);
    document.getElementById("primaryUnit").value = selectedItem.primaryUnit;
    document.getElementById("secondaryUnit").value = selectedItem.secondaryUnit;

    let group =document.getElementById("priceGroup").value;
    if(group==="group1"){
        document.getElementById("salePriceSubUnit").value = Math.ceil(selectedItem.salePrice1SubUnit * selectedItem.conversionRate);
    }
    else if(group==="group2"){
        document.getElementById("salePriceSubUnit").value = Math.ceil(selectedItem.salePrice2SubUnit* selectedItem.conversionRate);
    }
    else if(group==="group3"){
        document.getElementById("salePriceSubUnit").value = Math.ceil(selectedItem.salePrice3SubUnit* selectedItem.conversionRate);
    }
    else if(group==="group4"){
        document.getElementById("salePriceSubUnit").value = Math.ceil(selectedItem.salePrice4SubUnit* selectedItem.conversionRate);
    }
    else{
        document.getElementById("salePriceSubUnit").value = Math.ceil(selectedItem.salePrice5SubUnit* selectedItem.conversionRate);
    }

    // Update lastPrice from customer's purchase history
    const lastPriceEl = document.getElementById("lastPrice");
    if (lastPriceEl) {
        if (typeof lastPurchaseHistory !== 'undefined' && lastPurchaseHistory.length > 0) {
            const historyItem = lastPurchaseHistory.find(item => item.productName === selectedItem.productName);
            lastPriceEl.textContent = historyItem ? `Last: ${historyItem.lastPrice}` : '\u00A0';
        } else {
            lastPriceEl.textContent = '\u00A0';
        }
    }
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
