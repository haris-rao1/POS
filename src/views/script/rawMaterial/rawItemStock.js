let stockData = []; // Global variable to store stock data

document.addEventListener('DOMContentLoaded', async () => {
  await loadStockData(); // Load stock on page load
});

async function loadStockData() {
  try {
    const response = await fetch("/rawMaterial/stock");
    const stockItems = await response.json();
    stockData = stockItems.data || [];
    fetchStock(stockData); 
  } catch (error) {
    console.error("Error loading stock records:", error.message);
  }
}

document.querySelector("#filter").addEventListener("click", filterStock);

document.getElementById("productName").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault(); // Prevent form submission or page reload
    filterStock(); // Call the filter function
  }
});

function filterStock() {
  const nameFilter = document.getElementById("productName").value.trim().toLowerCase();
  let filteredStock = stockData; // Use the stored stock data
  if (nameFilter) {
    filteredStock = stockData.filter(item =>
      item.productName?.toLowerCase().includes(nameFilter)
    );
  } 
  fetchStock(filteredStock); // Update table with filtered data
}

// Helper: Format stock quantity as "X [primaryUnit] & Y [secondaryUnit]" if conversionRate > 1
function formatStock(item) {
  const total = item.totalSubQuantity || 0;
  const conv = item.conversionRate || 1;
  const primary = item.primaryUnit || '';
  const secondary = item.secondaryUnit || '';
  if (conv > 1 && secondary) {
    const fullUnits = Math.floor(total / conv);
    const subUnits = total % conv;
    let str = `${fullUnits} ${primary}`;
    if (subUnits > 0) str += ` & ${subUnits} ${secondary}`;
    return str;
  } else {
    return `${total} ${primary || 'unit'}`;
  }
}

function fetchStock(filteredStock) {
  const stockTableBody = document.getElementById('rawItemStock-table-body');
  stockTableBody.innerHTML = ''; // Clear previous entries

  if (filteredStock.length === 0) {
    stockTableBody.innerHTML = `<tr><td colspan="9" class="py-2 px-4 text-center">No records found</td></tr>`;
    return;
  }

  filteredStock.forEach((item, index) => {
    const formattedStock = formatStock(item);
    // Calculate total cost and profit
    const costPerUnit = parseFloat(item.costPriceSubUnit)*item.conversionRate || 0;
    const sellingPerUnit = parseFloat(item.sellingPriceSubUnit)*item.conversionRate || 0;
    const totalCost = costPerUnit * (item.totalSubQuantity/item.conversionRate || 0);

    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="py-2 text-center  px-4">${index + 1}</td>
      <td class="py-2 text-center  px-4">${item.productName || '-'}</td>
      <td class="py-2 text-center  px-4">${formattedStock}</td>
      <td class="py-2 text-center  px-4">Rs${costPerUnit.toFixed(1)}</td>
      <td class="py-2 text-center  px-4">Rs${totalCost.toFixed(1)}</td> 
      <td class="py-2 text-center  px-4">${item.primaryUnit || '-'}</td>
      <td class="py-2  text-center px-4 flex justify-center">
        <img src="/edit.svg" class="cursor-pointer hover:opacity-75 transition" onclick="editItem('${item.productName}')">
        <img src="/delete.svg" class="cursor-pointer hover:opacity-75 transition" onclick="deleteItem('${item.productName}')">
      </td>
    `;
    stockTableBody.appendChild(row);
  });
}

// Redirect to editStock with item name in query parameters
function editItem(productName) {
  window.location.href = `rawMaterial/editStock?item=${encodeURIComponent(productName)}`;
}

function deleteItem(productName) {
  Swal.fire({
    title: 'Are you sure?',
    text: `You won't be able to revert this!`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, delete it!'
  }).then((result) => {
    if (result.isConfirmed) {
      fetch(`/rawMaterial/stock/${encodeURIComponent(productName)}`, { method: 'DELETE' })
        .then(response => {
          if (response.ok) {
            Swal.fire('Deleted!', 'The item has been deleted.', 'success');
            loadStockData(); // Refresh the stock display
          } else {
            Swal.fire('Error', 'Failed to delete the item.', 'error');
            console.error("Error deleting stock item:", response.statusText);
          }
        })
        .catch(error => {
          Swal.fire('Error', 'An error occurred while deleting.', 'error');
          console.error("Error deleting stock item:", error.message);
        });
    }
  });
}
