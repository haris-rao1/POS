let stockData = []; // Global variable to store stock data

document.addEventListener('DOMContentLoaded', async () => {
  await loadStockData(); // Load stock on page load
});

async function loadStockData() {
  try {
    const response = await fetch("/inventory/stock");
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

document.getElementById("category").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault(); // Prevent form submission or page reload
    filterStock(); // Call the filter function
  }
});

document.getElementById("manufacturer").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault(); // Prevent form submission or page reload
    filterStock(); // Call the filter function
  }
});

function filterStock() {
  const productNameFilter = document.getElementById("productName").value.trim().toLowerCase();
  const categoryFilter = document.getElementById("category").value.trim().toLowerCase();
  const manufacturerFilter = document.getElementById("manufacturer").value.trim().toLowerCase();
  let filteredStock = stockData; // Use the stored stock data

  if (productNameFilter || categoryFilter || manufacturerFilter) {
    filteredStock = stockData.filter(item => {
      const matchName =
        !productNameFilter ||
        item.productName?.toLowerCase().includes(productNameFilter);

      const matchCategory =
        !categoryFilter ||
        item.category?.toLowerCase().includes(categoryFilter);

      const matchManufacturer =
        !manufacturerFilter ||
        item.manufacturer?.toLowerCase().includes(manufacturerFilter);

      return matchName && matchCategory && matchManufacturer;
    });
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
  console.log(filteredStock)
  const stockTableBody = document.getElementById('stock-table-body');
  stockTableBody.innerHTML = ''; // Clear previous entries

  if (filteredStock.length === 0) {
    stockTableBody.innerHTML = `<tr><td colspan="11" class="py-2 px-4 text-center">No records found</td></tr>`;
    return;
  }

  filteredStock.forEach((item, index) => {
    // Calculate units and pieces separately
    const total = item.totalSubQuantity || 0;
    const conv = item.conversionRate || 1;
    const fullUnits = Math.floor(total / conv);
    const pieces = total % conv;
    
    // Calculate total cost and profit
    const costPerUnit = parseFloat(item.costPriceSubUnit) * item.conversionRate || 0;
    const totalCost = costPerUnit * (item.totalSubQuantity / item.conversionRate || 0);
 
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="py-2 text-center px-4">${index + 1}</td>
      <td class="py-2 text-center px-4">${item.productName || '-'}</td>
      <td class="py-2 text-center px-4 font-semibold text-blue-600">${fullUnits} ${item.primaryUnit || ''}</td>
      <td class="py-2 text-center px-4 font-semibold text-green-600">${pieces} ${item.secondaryUnit || 'pcs'}</td>
      <td class="py-2 text-center px-4 text-gray-600">${total}</td>
      <td class="py-2 text-center px-4">Rs${costPerUnit}</td>
      <td class="py-2 text-center px-4">Rs${Math.round(totalCost)}</td> 
      <td class="py-2 text-center px-4">${item.primaryUnit || '-'}</td>
      <td class="py-2 text-center px-4">${item.secondaryUnit || '-'}</td>
      <td class="py-2 text-center px-4 print:hidden">
        <div class="flex items-center justify-center space-x-2">
          <button onclick="adjustStock('${item.productName}', -1, ${conv})" 
            class="bg-red-500 hover:bg-red-600 text-white font-bold w-8 h-8 rounded-full shadow transition" title="Remove 1 piece">-</button>
          <button onclick="adjustStock('${item.productName}', 1, ${conv})" 
            class="bg-green-500 hover:bg-green-600 text-white font-bold w-8 h-8 rounded-full shadow transition" title="Add 1 piece">+</button>
          <button onclick="adjustStockUnit('${item.productName}', -1, ${conv})" 
            class="bg-red-700 hover:bg-red-800 text-white text-xs font-bold px-2 h-8 rounded-xl shadow transition" title="Remove 1 unit">-${item.primaryUnit || 'U'}</button>
          <button onclick="adjustStockUnit('${item.productName}', 1, ${conv})" 
            class="bg-green-700 hover:bg-green-800 text-white text-xs font-bold px-2 h-8 rounded-xl shadow transition" title="Add 1 unit">+${item.primaryUnit || 'U'}</button>
        </div>
      </td>
      <td class="py-4 px-4">
        <div class="flex space-x-2 justify-center">
          <button onclick="expireStock('${item.productName}')" class="bg-amber-400 hover:bg-amber-500 p-2 rounded-2xl text-xs">Expire Stock</button>
        </div>
      </td>
      <td class="py-4 px-4 print:hidden">
        <div class="flex space-x-2 justify-center">
          <img src="/edit.svg" class="hidden cursor-pointer hover:opacity-75 transition" onclick="editItem('${item.productName}')">
          <img src="/delete.svg" class="cursor-pointer hover:opacity-75 transition" onclick="deleteItem('${item.productName}')">
        </div>
      </td>
    `;
    stockTableBody.appendChild(row);
  });
}

// Redirect to editStock with item name in query parameters
function editItem(productName) {
  window.location.href = `/editStock?item=${encodeURIComponent(productName)}`;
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
      fetch(`/inventory/stock/${encodeURIComponent(productName)}`, { method: 'DELETE' })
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

// Adjust stock by pieces (+1 or -1 piece)
async function adjustStock(productName, change, conversionRate) {
  try {
    // Find current stock in local data
    const item = stockData.find(s => s.productName === productName);
    if (!item) return;
    
    const newQuantity = item.totalSubQuantity + change;
    if (newQuantity < 0) {
      Swal.fire('Error', 'Stock cannot be negative!', 'error');
      return;
    }
    
    const response = await fetch(`/inventory/stock/${encodeURIComponent(productName)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totalSubQuantity: newQuantity })
    });
    
    if (response.ok) {
      // Update local data and refresh display
      item.totalSubQuantity = newQuantity;
      filterStock(); // Re-render with current filters
    } else {
      Swal.fire('Error', 'Failed to update stock.', 'error');
    }
  } catch (error) {
    console.error('Error adjusting stock:', error);
    Swal.fire('Error', 'An error occurred while updating stock.', 'error');
  }
}

// Adjust stock by full units (+1 or -1 unit = +/- conversionRate pieces)
async function adjustStockUnit(productName, change, conversionRate) {
  try {
    // Find current stock in local data
    const item = stockData.find(s => s.productName === productName);
    if (!item) return;
    
    const pieceChange = change * conversionRate;
    const newQuantity = item.totalSubQuantity + pieceChange;
    if (newQuantity < 0) {
      Swal.fire('Error', 'Stock cannot be negative!', 'error');
      return;
    }
    
    const response = await fetch(`/inventory/stock/${encodeURIComponent(productName)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totalSubQuantity: newQuantity })
    });
    
    if (response.ok) {
      // Update local data and refresh display
      item.totalSubQuantity = newQuantity;
      filterStock(); // Re-render with current filters
    } else {
      Swal.fire('Error', 'Failed to update stock.', 'error');
    }
  } catch (error) {
    console.error('Error adjusting stock:', error);
    Swal.fire('Error', 'An error occurred while updating stock.', 'error');
  }
}

document.getElementById("print").addEventListener("click", () => {
  const printContents = document.getElementById("stock-table").outerHTML;
  const originalContents = document.body.innerHTML;
  document.body.innerHTML = `
    <html>
      <head>
        <title>Print Stock</title>
        <style>

          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <h1 style="text-align: center; color: black; font-weight: bold; font-size: 24px;">Stock Inventory</h1>
        ${printContents}
      </body>
    </html>`;
  window.print();
  document.body.innerHTML = originalContents;
  location.reload(); // Reload to restore event listeners
});



// function to show expire stock
async function expireStock(productName) {
  try {
    const expiredStock = await fetch(`/inventory/expireStock/${encodeURIComponent(productName)}`);

    if (!expiredStock.ok) {
      Swal.fire('Error', 'Failed to fetch expired stock.', 'error');
      return;
    }

    const data = await expiredStock.json();

    if (!data.data.length) {
      Swal.fire('No Expired Stock', 'There are no expired items for this product.', 'info');
      return;
    }

    // Create HTML Table
    let tableHTML = `
      <div style="max-height: 400px; overflow-y: auto;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #f1f1f1;">
              <th style="padding: 8px; border: 1px solid #ddd;">Product Name</th>
              <th style="padding: 8px; border: 1px solid #ddd;">Remaining Qty</th>
              <th style="padding: 8px; border: 1px solid #ddd;">Expiry Date</th>
            </tr>
          </thead>
          <tbody>
    `;

    data.data.forEach(item => {
      tableHTML += `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.productName}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.remainingQuantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.expiryDate || 'N/A'}</td>
        </tr>
      `;
    });

    tableHTML += `
          </tbody>
        </table>
      </div>
    `;

    // Show Swal
    Swal.fire({
      title: 'Expired Stock Details',
      html: tableHTML,
      width: '800px',        // Bigger popup box
      heightAuto: true,
      confirmButtonText: 'OK',
    });

  } catch (error) {
    console.error('Error expiring stock:', error);
    Swal.fire('Error', 'An error occurred while expiring stock.', 'error');
  }
}
