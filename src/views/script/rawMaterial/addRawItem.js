let itemIndex = 1;
let allItems = [];
// Add a new item row
function addItem() {
  const newRow = document.createElement("tr");
  newRow.innerHTML = `
    <td >
      <input type="text" name="items[${itemIndex}][productName]"
        class="product-name-input w-full px-4 py-2 border border-gray-300 rounded-md"
        oninput="filterSuggestions(event)" autocomplete="off" required>
      <ul class="suggestions-list z-10 absolute w-1/5 bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden"></ul>
    </td>
    <td>
      <select name="items[${itemIndex}][primaryUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md">
        <option value="bag">Bag</option>
        <option value="role">Role</option>
        <option value="carton">Carton</option>
  <option value="jar">Jar</option>
        <option value="tray">Tray</option>
        <option value="pack">Pack</option>
        <option value="row">Row</option>
        <option value="litre">Litre</option>
        <option value="can">Can</option>
        <option value="box">Box</option>
        <option value="bundle">Bundle</option>
        <option value="kilogram">Kilogram</option>
        <option value="pet">Pet</option>
        <option value="bottle">Bottle</option>
        <option value="piece">Piece</option>
        <option value="gram">Gram</option>
        <option value="packet">Packet</option>
      </select>
    </td>
    <td>
      <select name="items[${itemIndex}][secondaryUnit]" class="w-full px-4 py-2 border border-gray-300 rounded-md">
        <option value="">None</option>
        <option value="bag">Bag</option>
        <option value="role">Role</option>
        <option value="carton">Carton</option>
  <option value="jar">Jar</option>
        <option value="tray">Tray</option>
        <option value="pack">Pack</option>
        <option value="row">Row</option>
        <option value="litre">Litre</option>
        <option value="can">Can</option>
        <option value="box">Box</option>
        <option value="bundle">Bundle</option>
        <option value="kilogram">Kilogram</option>
        <option value="pet">Pet</option>
        <option value="bottle">Bottle</option>
        <option value="piece">Piece</option>
        <option value="gram">Gram</option>
        <option value="packet">Packet</option>
      </select>
    </td>
    <td>
      <input type="number" name="items[${itemIndex}][conversionRate]" class="w-full px-4 py-2 border border-gray-300 rounded-md" value="1" min="1" required autocomplete="off">
    </td>
    <td>
      <input type="number" name="items[${itemIndex}][quantity]" class="w-full px-4 py-2 border border-gray-300 rounded-md" value="1" step="any" required autocomplete="off">
    </td>
    <td>
      <input type="number" name="items[${itemIndex}][itemAmount]" class="w-full px-4 py-2 border border-gray-300 rounded-md" min="0" required autocomplete="off">
    </td>
    <td>
      <input type="number" name="items[${itemIndex}][totalAmount]" class="w-full px-4 py-2 border border-gray-300 rounded-md" readonly min="0" required autocomplete="off">
    </td> 
    <td>
      <input type="number" name="items[${itemIndex}][reorderLevel]" class="w-full px-4 py-2 border border-gray-300 rounded-md"  min="0"  autocomplete="off">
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
    e.target.matches('input[name*="[itemAmount]"]') ||
    e.target.matches('input[name*="[conversionRate]"]')
  ) {
    updateRowTotalAmount(e.target);
  }
});

// Update totalAmount for a row
function updateRowTotalAmount(input) {
  const row = input.closest("tr");
  const quantity =
    parseFloat(row.querySelector('input[name*="[quantity]"]').value) || 0;
  const itemAmount =
    parseFloat(row.querySelector('input[name*="[itemAmount]"]').value) || 0;
  const totalAmount = quantity * itemAmount;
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
  document.getElementById("dateOfrawItemPurchase").value = today;
}

// --- Product name suggestions ---
window.onload = async function () {
  try {
    const response = await fetch(`/rawMaterial/productNames`);
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to load product list");
    allItems = data.data.items;
  } catch (error) {
    console.error("Error loading products:", error);
  }
};

function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();
  const suggestionsList =
    input.parentElement.querySelector(".suggestions-list");
  suggestionsList.innerHTML = "";
  suggestionsList.dataset.activeIndex = -1; // Reset active index
  suggestionsList.classList.add("hidden");
  if (query.length === 0) return;
  const filteredItems = allItems.filter((item) =>
    item.productName.toLowerCase().includes(query)
  );
  if (filteredItems.length > 0) {
    filteredItems.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item.productName;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");
      li.addEventListener("click", () => {
        input.value = item.productName;
        suggestionsList.classList.add("hidden");
        // 🔹 Find the row (tr) that this input belongs to
        const row = input.closest("tr");
        // 🔹 Update primaryUnit dropdown if it exists
        const primaryUnitField = row.querySelector(
          '[name*="[primaryUnit]"], [name*="[unitType]"]'
        );
        if (primaryUnitField) primaryUnitField.value = item.primaryUnit;

        // 🔹 Update secondaryUnit if you add a field for it
        const secondaryUnitField = row.querySelector(
          '[name*="[secondaryUnit]"]'
        );
        if (secondaryUnitField)
          secondaryUnitField.value = item.secondaryUnit || "";

        // 🔹 Update conversionRate if you add a field for it
        const conversionRateField = row.querySelector(
          '[name*="[conversionRate]"]'
        );
        if (conversionRateField)
          conversionRateField.value = item.conversionRate || 1;
      });

      suggestionsList.appendChild(li);
    });
    suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  // Get all suggestion lists
  const allSuggestionLists = document.querySelectorAll(".suggestions-list");

  allSuggestionLists.forEach((list) => {
    const inputBox = list.previousElementSibling; // input just before <ul>

    // If clicked outside both input and its suggestions list
    if (event.target !== inputBox && !list.contains(event.target)) {
      list.classList.add("hidden");
    }
  });
});

// --- Form Submission ---
document
  .getElementById("purchaseForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    Swal.fire({
      title: "Submitting...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const form = e.target;

     const rows = document.querySelectorAll("#itemsList tr");
     const items = [];
     rows.forEach((row, index) => {
    const obj = {
      productName: row.querySelector(`[name="items[${index}][productName]"]`).value,
      primaryUnit: row.querySelector(`[name="items[${index}][primaryUnit]"]`).value,
      secondaryUnit: row.querySelector(`[name="items[${index}][secondaryUnit]"]`).value,
      conversionRate: row.querySelector(`[name="items[${index}][conversionRate]"]`).value,
      quantity: row.querySelector(`[name="items[${index}][quantity]"]`).value,
      itemAmount: row.querySelector(`[name="items[${index}][itemAmount]"]`).value,
      totalAmount: row.querySelector(`[name="items[${index}][totalAmount]"]`).value,
        reorderLevel: row.querySelector(`[name="items[${index}][reorderLevel]"]`).value,
    };
    items.push(obj);
  });

   const payload = {
    supplierName: document.getElementById("supplierName").value,
    contact1: document.getElementById("contact1").value,
    dateOfrawItemPurchase: document.getElementById("dateOfrawItemPurchase").value,
    totalPurchaseAmount: document.getElementById("totalPurchaseAmount").value,
    totalPaidAmount: document.getElementById("totalPaidAmount").value,
    items: items
  };

    // NOTE: Do NOT convert to JSON manually when sending files/images!
    // Send the FormData object directly in fetch.

    fetch("/rawMaterial/purchase", {
      method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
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
          itemIndex = 1;
          updateDate();
          document.getElementById("itemsList").innerHTML = "";
          calculateTotalPurchaseAmount();
        } else {
          throw new Error(response.message || "Error");
        }
      })
      .catch((error) => {
        Swal.fire("Error", error.message || JSON.stringify(error), "error");
      });
  });




// Keyboard navigation for suggestion lists (ArrowUp/Down, Enter, Escape)
document.addEventListener("keydown", (e) => {
  const active = document.activeElement;
  if (!active || !active.matches('.product-name-input')) return;
  
  const suggestionsList = active.parentElement?.querySelector(".suggestions-list");
  if (!suggestionsList || suggestionsList.classList.contains("hidden")) return;

  const items = Array.from(suggestionsList.querySelectorAll("li"));
  if (items.length === 0) return;

  let activeIndex = parseInt(suggestionsList.dataset.activeIndex || "-1", 10);

  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = (activeIndex + 1) % items.length;
    updateActiveSuggestion(items, suggestionsList, activeIndex);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = (activeIndex - 1 + items.length) % items.length;
    updateActiveSuggestion(items, suggestionsList, activeIndex);
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (activeIndex >= 0 && items[activeIndex]) {
      items[activeIndex].click(); // Trigger the click handler which fills the fields
    }
  } else if (e.key === "Escape") {
    suggestionsList.classList.add("hidden");
  }
});

function updateActiveSuggestion(items, suggestionsList, index) {
  items.forEach((it) => it.classList.remove("bg-blue-100", "font-semibold"));
  const target = items[index];
  if (!target) return;
  target.classList.add("bg-blue-100", "font-semibold");
  suggestionsList.dataset.activeIndex = index;
  // Scroll into view if needed
  target.scrollIntoView({ block: "nearest" });
}