let editItemIndex = 0;
let allItems = [];

let id;

// Get query parameter from URL
function getQueryParam(param) {
  const searchParams = new URLSearchParams(window.location.search);
  return searchParams.get(param);
}

window.addEventListener("DOMContentLoaded", async () => {
  // Load product names for autocomplete
  await loadProductNames();
  
  id = getQueryParam("id");

  if (!id) return;

  try {
    const res = await fetch(
      `/inventory/specificPurchase/${encodeURIComponent(id)}`
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      return Swal.fire("Error", "Failed to load purchase data", "error");
    }

    const purchase = data.data;
    // Set main form values
    document.getElementById("dateOfPurchase").value =
      purchase.dateOfPurchase?.substring(0, 10);
    document.getElementById("supplierName").value = purchase.supplierName || "";
    document.getElementById("totalPurchaseAmount").value =
      purchase.totalPurchaseAmount || 0;
    document.getElementById("totalPaidAmount").value =
      purchase.totalPaidAmount || 0;
    document.getElementById("contact1").value = purchase.contact1;
    document.getElementById("purchaseInvoiceNumber").value = purchase.purchaseInvoiceNumber || "";

    // Clear existing rows if any
    document.getElementById("editItemsList").innerHTML = "";
    editItemIndex = 0;

    // Add all item rows
    purchase.items.forEach((item) => addEditItemRow(item));
  } catch (error) {
    console.error("Error loading purchase:", error);
    Swal.fire("Error", "Could not load purchase data", "error");
  }
});

function addEditItemRow(item = {}) {
  // Format expiry date for input field
  const expiryDateValue = item.expiryDate ? new Date(item.expiryDate).toISOString().substring(0, 10) : "";
  
  const row = document.createElement("tr");
  row.innerHTML = `
    <td class="relative">
      <input type="text" name="items[${editItemIndex}][productName]" class="product-name-input w-full px-4 py-2 border rounded-md" oninput="filterSuggestions(event)" value="${item.productName || ""}" autocomplete="off">
      <ul class="suggestions-list absolute w-full bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden"></ul>
      <input type="hidden" name="items[${editItemIndex}][primaryUnit]" value="${item.primaryUnit || ""}">
      <input type="hidden" name="items[${editItemIndex}][secondaryUnit]" value="${item.secondaryUnit || ""}">
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][quantity]" class="w-full px-4 py-2 border rounded-md" value="${item.quantity || 1}" min="1" required>
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][piece]" class="w-full px-4 py-2 border rounded-md" value="${item.piece || 0}" min="0" required>
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][conversionRate]" class="w-full px-4 py-2 border rounded-md" value="${item.conversionRate || 1}" min="1" required>
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][itemAmount]" class="w-full px-4 py-2 border rounded-md" value="${item.itemAmount || 0}" min="0" required>
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][salePrice1SubUnit]" class="w-full px-4 py-2 border rounded-md" value="${(item.salePrice1SubUnit || 0) * (item.conversionRate || 1)}" min="0">
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][salePrice2SubUnit]" class="w-full px-4 py-2 border rounded-md" value="${(item.salePrice2SubUnit || 0) * (item.conversionRate || 1)}" min="0">
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][salePrice3SubUnit]" class="w-full px-4 py-2 border rounded-md" value="${(item.salePrice3SubUnit || 0) * (item.conversionRate || 1)}" min="0">
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][salePrice4SubUnit]" class="w-full px-4 py-2 border rounded-md" value="${(item.salePrice4SubUnit || 0) * (item.conversionRate || 1)}" min="0">
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][salePrice5SubUnit]" class="w-full px-4 py-2 border rounded-md" value="${(item.salePrice5SubUnit || 0) * (item.conversionRate || 1)}" min="0">
    </td>
    <td>
      <input type="number" name="items[${editItemIndex}][totalAmount]" class="w-full px-4 py-2 border rounded-md" value="${item.totalAmount || 0}" min="0" readonly>
    </td>
    <td>
      <input type="date" name="items[${editItemIndex}][expiryDate]" class="w-full px-4 py-2 border rounded-md" value="${expiryDateValue}">
    </td>
    <td>
      <button type="button" onclick="this.closest('tr').remove(); calculateTotalPurchaseAmount()" class="bg-red-500 text-white px-4 py-2 rounded-md">Remove</button>
    </td>
  `;
  document.getElementById("editItemsList").appendChild(row);
  editItemIndex++;
}

// Update totalAmount for a row
document.getElementById("updatePurchase").addEventListener("input", function (e) {
  if (
    e.target.matches('input[name*="[quantity]"]') ||
    e.target.matches('input[name*="[piece]"]') ||
    e.target.matches('input[name*="[itemAmount]"]') ||
    e.target.matches('input[name*="[conversionRate]"]')
  ) {
    const row = e.target.closest("tr");
    const quantity = parseFloat(row.querySelector('input[name*="[quantity]"]').value) || 0;
    const piece = parseFloat(row.querySelector('input[name*="[piece]"]').value) || 0;
    const itemAmount = parseFloat(row.querySelector('input[name*="[itemAmount]"]').value) || 0;
    const conversionRate = parseFloat(row.querySelector('input[name*="[conversionRate]"]').value) || 1;
    // Total = (quantity * itemAmount) + (piece * itemAmount / conversionRate)
    const pieceAmount = piece * (itemAmount / conversionRate);
    const totalAmount = (quantity * itemAmount) + pieceAmount;
    row.querySelector('input[name*="[totalAmount]"]').value = totalAmount.toFixed(2);
    calculateTotalPurchaseAmount();
  }
});

function calculateTotalPurchaseAmount() {
  let total = 0;
  document
    .querySelectorAll('#editItemsList input[name*="[totalAmount]"]')
    .forEach((input) => {
      total += parseFloat(input.value) || 0;
    });
  document.getElementById("totalPurchaseAmount").value = total.toFixed(2);
}

document
  .getElementById("updatePurchase")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const formJSON = { items: [] };

    formData.forEach((value, key) => {
      const keys = key.match(/[^\[\]]+/g);
      if (keys[0] === "items") {
        const index = parseInt(keys[1]);
        if (!formJSON.items[index]) formJSON.items[index] = {};
        formJSON.items[index][keys[2]] = value;
      } else {
        formJSON[keys[0]] = value;
      }
    });

    Swal.fire({
      title: 'Submitting...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const res = await fetch(`/inventory/editPurchase/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formJSON),
      });
      const result = await res.json();
      if (result.success) {
        Swal.fire("Success", "Updated Successfully!", "success");
      } else {
        Swal.fire("Error", result.message || "Failed to update.", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong!", "error");
    }
  });



// --- Product name suggestions ---
async function loadProductNames() {
  try {
    const response = await fetch(`/inventory/productNames`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to load product list");
    allItems = data.data.items;
  } catch (error) {
    console.error("Error loading products:", error);
  }
}

function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();
  const suggestionsList = input.parentElement.querySelector(".suggestions-list");
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");
  if (query.length === 0) return;
  const filteredItems = allItems.filter(item => item.productName.toLowerCase().includes(query));
  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item.productName;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");
      li.addEventListener("click", () => {
        input.value = item.productName;
        suggestionsList.classList.add("hidden");
        
        // Find the row (tr) that this input belongs to
        const row = input.closest("tr");
        
        // Update hidden primaryUnit field
        const primaryUnitField = row.querySelector('[name*="[primaryUnit]"]');
        if (primaryUnitField) primaryUnitField.value = item.primaryUnit || "";

        // Update hidden secondaryUnit field
        const secondaryUnitField = row.querySelector('[name*="[secondaryUnit]"]');
        if (secondaryUnitField) secondaryUnitField.value = item.secondaryUnit || "";

        // Update conversionRate field
        const conversionRateField = row.querySelector('[name*="[conversionRate]"]');
        if (conversionRateField) conversionRateField.value = item.conversionRate || 1;

        // Update itemAmount (cost price * conversion rate)
        const itemAmountField = row.querySelector('[name*="[itemAmount]"]');
        if (itemAmountField) itemAmountField.value = (item.costPriceSubUnit || 0) * (item.conversionRate || 1);

        // Update sale prices (multiply by conversion rate)
        const salePrice1Field = row.querySelector('[name*="[salePrice1SubUnit]"]');
        if (salePrice1Field) salePrice1Field.value = (item.salePrice1SubUnit || 0) * (item.conversionRate || 1);

        const salePrice2Field = row.querySelector('[name*="[salePrice2SubUnit]"]');
        if (salePrice2Field) salePrice2Field.value = (item.salePrice2SubUnit || 0) * (item.conversionRate || 1);

        const salePrice3Field = row.querySelector('[name*="[salePrice3SubUnit]"]');
        if (salePrice3Field) salePrice3Field.value = (item.salePrice3SubUnit || 0) * (item.conversionRate || 1);

        const salePrice4Field = row.querySelector('[name*="[salePrice4SubUnit]"]');
        if (salePrice4Field) salePrice4Field.value = (item.salePrice4SubUnit || 0) * (item.conversionRate || 1);

        const salePrice5Field = row.querySelector('[name*="[salePrice5SubUnit]"]');
        if (salePrice5Field) salePrice5Field.value = (item.salePrice5SubUnit || 0) * (item.conversionRate || 1);

        // Recalculate total amount for this row (including piece)
        const quantityField = row.querySelector('[name*="[quantity]"]');
        const pieceField = row.querySelector('[name*="[piece]"]');
        const totalAmountField = row.querySelector('[name*="[totalAmount]"]');
        if (quantityField && itemAmountField && totalAmountField) {
          const quantity = parseFloat(quantityField.value) || 0;
          const piece = parseFloat(pieceField?.value) || 0;
          const itemAmount = parseFloat(itemAmountField.value) || 0;
          const conversionRate = item.conversionRate || 1;
          // Total = (quantity * itemAmount) + (piece * itemAmount / conversionRate)
          const pieceAmount = piece * (itemAmount / conversionRate);
          totalAmountField.value = ((quantity * itemAmount) + pieceAmount).toFixed(2);
        }
        
        calculateTotalPurchaseAmount();
      });

      suggestionsList.appendChild(li);
    });
    suggestionsList.classList.remove("hidden");
  }
}