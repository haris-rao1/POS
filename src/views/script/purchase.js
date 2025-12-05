let itemIndex = 1;
let allItems = [];
const INITIAL_ROW_HTML = `
<tr>
<td>
    <input type="text" data-nav="true" name="items[0][barcode]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      oninput="filterSuggestions(event);" autocomplete="off" required>
  </td>

  <td>
    <input type="text" data-nav="true" name="items[0][productName]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      oninput="filterSuggestions(event);" autocomplete="off" required>
    <ul class="suggestions-list absolute z-10 bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden"></ul>
  </td>

   <td>
    <input type="number" data-nav="true" name="items[0][conversionRate]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" value="1" min="1" required>
  </td>

  <td>
    <input type="number" data-nav="true" name="items[0][quantity]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" value="1" min="1" required>
  </td>

  <td>
    <input type="number" data-nav="true" name="items[0][piece]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" value="0" min="0" required>
  </td>

  <td>
    <input type="number" data-nav="true" name="items[0][totalQuantityInPiece]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100"
      autocomplete="off" value="0" readonly>
  </td>

 
  <td>
    <input type="number" data-nav="true" name="items[0][itemAmount]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" min="0" required>
  </td>
  <td>
    <input type="number" data-nav="true" name="items[0][salePrice1SubUnit]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" min="0" required>
  </td>
   <td>
    <input type="number" data-nav="true" name="items[0][salePrice2SubUnit]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" min="0" required>
  </td>
  <td>
    <input type="number" data-nav="true" name="items[0][salePrice3SubUnit]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" min="0" required>
  </td>
  <td>
    <input type="number" data-nav="true" name="items[0][salePrice4SubUnit]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" min="0" required>
  </td>
  <td>
    <input type="number" data-nav="true" name="items[0][salePrice5SubUnit]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      autocomplete="off" min="0" required>
  </td>
  <td>
    <input type="number" data-nav="true" name="items[0][totalAmount]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
      readonly autocomplete="off" min="0" required>
  </td>
   <td>
    <input type="number" data-nav="true" name="items[0][expiryDate]"
      class="w-full px-4 py-2 border border-gray-300 rounded-md"
       autocomplete="off" min="0" >
  </td>
  <td>
    <button type="button" class="bg-red-500 text-white px-4 py-2 rounded-md" onclick="removeItem(this)">Remove</button>
  </td>
</tr>`;



// Fetch product list for autocomplete suggestions
// Product name suggestions 
window.onload = async function () {
  try {
    const response = await fetch(`/inventory/productNames`);
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to load product list");
    allItems = data.data.items;
  } catch (error) {
    console.error("Error loading products:", error);
  }
};

// Listen for barcode input on all barcode fields using event delegation
document.addEventListener("input", function (e) {
  // Check if the input is a barcode field
  if (e.target.matches('input[name*="[barcode]"]')) {
    const barcode = e.target.value.trim();
    const matchedItem = allItems.find(item => item.barcode === barcode);
    if (matchedItem) {
      // Find the productName input in the same row and apply suggestion
      const row = e.target.closest("tr");
      const productNameInput = row.querySelector('input[name*="[productName]"]');
      if (productNameInput) {
        applySuggestionToInput(productNameInput, matchedItem);
      }
    }
  }
});

// filter sug
function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();
  const suggestionsList =
    input.parentElement.querySelector(".suggestions-list");
  suggestionsList.innerHTML = "";
  // store original value to be able to restore on Escape
  suggestionsList.dataset.originalValue = input.value || "";
  suggestionsList.dataset.activeIndex = -1;
  suggestionsList.classList.add("hidden");
  if (query.length === 0) return;
  const filteredItems = allItems.filter((item) =>
    item.productName.toLowerCase().includes(query)
  );
  if (filteredItems.length > 0) {
    filteredItems.forEach((item, idx) => {
      const li = document.createElement("li");
      li.textContent = item.productName;
      li.dataset.name = item.productName || "";
      li.dataset.conversionRate = item.conversionRate || 1;
      li.dataset.itemAmount = item.costPriceSubUnit || 0;
      li.dataset.salePrice1SubUnit = item.salePrice1SubUnit || 0;
      li.dataset.salePrice2SubUnit = item.salePrice2SubUnit || 0;
      li.dataset.salePrice3SubUnit = item.salePrice3SubUnit || 0;
      li.dataset.salePrice4SubUnit = item.salePrice4SubUnit || 0;
      li.dataset.salePrice5SubUnit = item.salePrice5SubUnit || 0;
      li.dataset.index = idx;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");
      li.addEventListener("click", () => {
        applySuggestionToInput(input, li.dataset);
        suggestionsList.classList.add("hidden");
      });
      suggestionsList.appendChild(li);
    });
    suggestionsList.classList.remove("hidden");
  } 
}  

// Apply suggestion dataset values to the input's row
// Handles both raw item objects (from barcode scan) and dataset objects (from suggestions)
function applySuggestionToInput(input, data) {
  input.value = data.name || data.productName || "";
  const row = input.closest("tr");
  
  // Get conversion rate (works for both raw object and dataset)
  const conversionRate = parseFloat(data.conversionRate) || 1;
  
  const conversionRateField = row.querySelector('[name*="[conversionRate]"]');
  if (conversionRateField) conversionRateField.value = conversionRate;

  // Handle itemAmount - raw object has costPriceSubUnit, dataset has itemAmount
  const costPrice = parseFloat(data.itemAmount || data.costPriceSubUnit) || 0;
  const itemAmountField = row.querySelector('[name*="[itemAmount]"]'); 
  if (itemAmountField) itemAmountField.value = costPrice * conversionRate;

  const salePrice1SubUnit = row.querySelector('[name*="[salePrice1SubUnit]"]');
  if (salePrice1SubUnit) salePrice1SubUnit.value = (parseFloat(data.salePrice1SubUnit) || 0) * conversionRate;

  const salePrice2SubUnit = row.querySelector('[name*="[salePrice2SubUnit]"]');
  if (salePrice2SubUnit) salePrice2SubUnit.value = (parseFloat(data.salePrice2SubUnit) || 0) * conversionRate;

  const salePrice3SubUnit = row.querySelector('[name*="[salePrice3SubUnit]"]');
  if (salePrice3SubUnit) salePrice3SubUnit.value = (parseFloat(data.salePrice3SubUnit) || 0) * conversionRate;

  const salePrice4SubUnit = row.querySelector('[name*="[salePrice4SubUnit]"]');
  if (salePrice4SubUnit) salePrice4SubUnit.value = (parseFloat(data.salePrice4SubUnit) || 0) * conversionRate;

  const salePrice5SubUnit = row.querySelector('[name*="[salePrice5SubUnit]"]');
  if (salePrice5SubUnit) salePrice5SubUnit.value = (parseFloat(data.salePrice5SubUnit) || 0) * conversionRate;
  
  updateRowTotalAmount(input);
  calculateTotalPurchaseAmount();
}

// Keyboard navigation for suggestion lists (ArrowUp/Down, Enter, Escape)
document.addEventListener("keydown", (e) => {
  const active = document.activeElement;
  if (!active) return;
  const suggestionsList = active.parentElement?.querySelector?.(".suggestions-list");
  if (!suggestionsList || suggestionsList.classList.contains("hidden")) return;

  const items = Array.from(suggestionsList.querySelectorAll("li"));
  if (items.length === 0) return;

  let activeIndex = parseInt(suggestionsList.dataset.activeIndex || "-1", 10);

  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = Math.min(items.length - 1, activeIndex + 1);
    updateActiveSuggestion(items, suggestionsList, activeIndex, active);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = Math.max(0, activeIndex - 1);
    updateActiveSuggestion(items, suggestionsList, activeIndex, active);
  } else if (e.key === "Enter") {
    if (activeIndex >= 0) {
      e.preventDefault();
      const li = items[activeIndex];
      applySuggestionToInput(active, li.dataset);
      suggestionsList.classList.add("hidden");
    }
  } else if (e.key === "Escape") {
    suggestionsList.classList.add("hidden");
    if (suggestionsList.dataset.originalValue !== undefined) {
      active.value = suggestionsList.dataset.originalValue;
    }
  }
});

function updateActiveSuggestion(items, suggestionsList, index, input) {
  items.forEach((it) => it.classList.remove("bg-blue-100", "font-semibold"));
  const target = items[index];
  if (!target) return;
  target.classList.add("bg-blue-100", "font-semibold");
  suggestionsList.dataset.activeIndex = index;
  // update input value to show preview of highlighted item
  input.value = target.dataset.name || target.textContent || "";
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  // Get all suggestion lists
  const allSuggestionLists = document.querySelectorAll(".suggestions-list");

  allSuggestionLists.forEach((list) => {
    // find the input associated with this list (more robust than previousElementSibling)
    const inputBox = list.parentElement?.querySelector('input[type="text"]');
    // If clicked outside both input and its suggestions list
    if (event.target !== inputBox && !list.contains(event.target)) {
      list.classList.add("hidden");
    }
  });
});

// Add a new item row
function addItem() {
  const newRow = document.createElement("tr");
  newRow.innerHTML = `
    <td>
      <input type="text" data-nav="true" name="items[${itemIndex}][barcode]"
        class="product-name-input w-full px-4 py-2 border border-gray-300 rounded-md"
        autocomplete="off" >
    </td>
    <td>
      <input type="text" data-nav="true" name="items[${itemIndex}][productName]"
        class="product-name-input w-full px-4 py-2 border border-gray-300 rounded-md"
        oninput="filterSuggestions(event)" autocomplete="off" required>
      <ul class="suggestions-list absolute z-10  bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden"></ul>
    </td>

    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][conversionRate]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][quantity]" class="w-full px-4 py-2 border border-gray-300 rounded-md" value="1" min="1" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][piece]" class="w-full px-4 py-2 border border-gray-300 rounded-md" value="0" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][totalQuantityInPiece]" class="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100" value="0" readonly autocomplete="off">
    </td>
    
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][itemAmount]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][salePrice1SubUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][salePrice2SubUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][salePrice3SubUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][salePrice4SubUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][salePrice5SubUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" data-nav="true" name="items[${itemIndex}][totalAmount]" class="w-full px-4 py-2 border border-gray-300 rounded-md" readonly min="0" required autocomplete="off">
    </td>
    <td>
      <input type="date" data-nav="true" name="items[${itemIndex}][expiryDate]" class="w-full px-4 py-2 border border-gray-300 rounded-md" autocomplete="off">
    </td>
    <td>
      <button type="button" class="bg-red-500 text-white px-4 py-2 rounded-md" onclick="removeItem(this)">Remove</button>
    </td>
  `;
  document.getElementById("itemsList").appendChild(newRow);
  itemIndex++;
}

// Remove an item row
function removeItem(button) {
  const row = button.closest("tr");
  row.remove();
  calculateTotalPurchaseAmount();
}

// Calculate totalAmount for each row and grand total
document.getElementById("purchaseForm").addEventListener("input", function (e) {
  if (
    e.target.matches('input[name*="[quantity]"]') ||
    e.target.matches('input[name*="[piece]"]') ||
    e.target.matches('input[name*="[conversionRate]"]') ||
    e.target.matches('input[name*="[itemAmount]"]')
  ) {
    updateRowTotalAmount(e.target);
  }
});

// Update totalAmount for a row
function updateRowTotalAmount(input) {
  const row = input.closest("tr");
  const quantity =
    parseFloat(row.querySelector('input[name*="[quantity]"]').value) || 0;
  const piece =
    parseFloat(row.querySelector('input[name*="[piece]"]').value) || 0;
  const itemAmount =
    parseFloat(row.querySelector('input[name*="[itemAmount]"]').value) || 0;
  const conversionRate =
    parseFloat(row.querySelector('input[name*="[conversionRate]"]').value) || 1;
  
  // Calculate total quantity in pieces (frontend display only)
  const totalQuantityInPiece = (quantity * conversionRate) + piece;
  const totalQtyField = row.querySelector('input[name*="[totalQuantityInPiece]"]');
  if (totalQtyField) totalQtyField.value = totalQuantityInPiece;
  
  // Total = (quantity * itemAmount) + (piece * itemAmount / conversionRate)
  const pieceAmount = piece * (itemAmount / conversionRate);
  const totalAmount = (quantity * itemAmount) + pieceAmount;
  row.querySelector('input[name*="[totalAmount]"]').value =
    totalAmount.toFixed(2);
  calculateTotalPurchaseAmount();
}

// Calculate grand total
function calculateTotalPurchaseAmount() {
  let grandTotal = 0;
  document.querySelectorAll('input[name*="[totalAmount]"]').forEach((input) => {
    grandTotal += parseFloat(input.value) || 0;
  });
  document.getElementById("totalPurchaseAmount").value = grandTotal.toFixed(2);
}

// Set today's date by default
document.addEventListener("DOMContentLoaded", updateDate);
function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split("T")[0];
  document.getElementById("dateOfPurchase").value = today;
  document.getElementById("supplierName").focus();
}

// Form Submission
document
  .getElementById("purchaseForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const form = e.target;

     const rows = document.querySelectorAll("#itemsList tr");
     const items = [];
     rows.forEach((row, index) => {
    const obj = {
      productName: row.querySelector(`[name="items[${index}][productName]"]`).value,
      quantity: row.querySelector(`[name="items[${index}][quantity]"]`).value,
      piece: row.querySelector(`[name="items[${index}][piece]"]`).value,
      conversionRate: row.querySelector(`[name="items[${index}][conversionRate]"]`).value,
      itemAmount: row.querySelector(`[name="items[${index}][itemAmount]"]`).value,
      salePrice1SubUnit: row.querySelector(`[name="items[${index}][salePrice1SubUnit]"]`).value,
      salePrice2SubUnit: row.querySelector(`[name="items[${index}][salePrice2SubUnit]"]`).value,
      salePrice3SubUnit: row.querySelector(`[name="items[${index}][salePrice3SubUnit]"]`).value,
      salePrice4SubUnit: row.querySelector(`[name="items[${index}][salePrice4SubUnit]"]`).value,
      salePrice5SubUnit: row.querySelector(`[name="items[${index}][salePrice5SubUnit]"]`).value,
      totalAmount: row.querySelector(`[name="items[${index}][totalAmount]"]`).value,
      expiryDate: row.querySelector(`[name="items[${index}][expiryDate]"]`).value,
    };
    items.push(obj);
  });

   const payload = {
    purchaseInvoiceNumber: document.getElementById("purchaseInvoiceNumber").value,
    supplierName: document.getElementById("supplierName").value,  
    contact1: document.getElementById("contact1").value,
    dateOfPurchase: document.getElementById("dateOfPurchase").value,
    totalPurchaseAmount: document.getElementById("totalPurchaseAmount").value,
    bankName: document.getElementById("bankName").value,
    totalPaidAmount: document.getElementById("totalPaidAmount").value,
    items: items
  };
    Swal.fire({
      title: "Submitting...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    fetch("/inventory/purchase", {
      method: "POST",
      headers: {
      "Content-Type": "application/json"
    },
      body: JSON.stringify(payload)
    })
      .then((res) => res.json())
      .then((response) => {
        if (response.success) {
          Swal.fire({
            icon: "success",
            title: "Success",
            text: "Added Successfully!",
            timer: 1200,
            showConfirmButton: false,
          });
          form.reset();
          // Reset items list back to single initial row so user can add new purchases
          itemIndex = 1;
          updateDate();
          const itemsList = document.getElementById("itemsList");
          itemsList.innerHTML = INITIAL_ROW_HTML;
          calculateTotalPurchaseAmount();
        } else {
          throw new Error(response.message || "Error");
        }
      })
      .catch((error) => {
        Swal.fire("Error", error.message || JSON.stringify(error), "error");
      });
  });





  const navInputs = document.querySelectorAll('input[data-nav="true"]');
navInputs.forEach((input, index) => {
  input.addEventListener("keydown", (e) => {
    let targetIndex;
    switch (e.key) {
      case "ArrowRight":
        targetIndex = index + 1;
        break;
      case "ArrowLeft":
        targetIndex = index - 1;
        break;
    }

    if (targetIndex >= 0 && targetIndex < navInputs.length) {
      navInputs[targetIndex].focus();
      e.preventDefault();
    }
  });
});
