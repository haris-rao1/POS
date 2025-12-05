let currentFilter = "all";
let salesMap = {};
let allItems = [];
document
  .getElementById("generateReport")
  .addEventListener("click", async function () {
    const reportType = "purchase";
    const fromDate = document.getElementById("fromDate").value;
    const toDate = document.getElementById("toDate").value;
    const contact1 = document.getElementById("contact1").value;
    const supplierName = document.getElementById("supplierName").value;
    const productName = document.getElementById("productName").value;
    const encodedProductName = encodeURIComponent(productName);

    let apiUrl = `/rawMaterial/reports?type=${reportType}`;

    if (fromDate) apiUrl += `&fromDate=${fromDate}`;
    if (toDate) apiUrl += `&toDate=${toDate}`;
    if (contact1) apiUrl += `&contact1=${contact1}`;
    if (productName) apiUrl += `&productName=${encodedProductName}`;
    if (supplierName) apiUrl += `&supplierName=${encodeURIComponent(supplierName)}`;
    // Add isPaid filter only if it's not "all"
    if (currentFilter === "paid") apiUrl += `&isPaid=true`;
    if (currentFilter === "unpaid") apiUrl += `&isPaid=false`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();
      console.log(data)
      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (reportType === "purchase") {
        renderPurchaseTable(data.data);
      } else if (!productName) {
        renderSalesTable(data.data);
      } else {
        renderSalesTableforSpecficNameType(data.data);
        
      }
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  });

// Handle filter button clicks
document
  .getElementById("filterAll")
  .addEventListener("click", () => setActiveFilter("all"));
document
  .getElementById("filterPaid")
  .addEventListener("click", () => setActiveFilter("paid"));
document
  .getElementById("filterUnpaid")
  .addEventListener("click", () => setActiveFilter("unpaid"));

function setActiveFilter(filter) {
  currentFilter = filter;

  // Highlight the active button
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((button) => button.classList.remove("active-btn"));

  document
    .getElementById(`filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`)
    .classList.add("active-btn");

  // Auto-trigger report generation when the filter changes
  document.getElementById("generateReport").click();
}

function renderPurchaseTable(data) {
  const viewTable = document.getElementById("viewTable");

  // Ensure the table has the correct structure
  viewTable.innerHTML = `
    <thead>
      <tr class="bg-gray-100">
      <th class="border px-4 py-2">Invoice Number</th>
      <th class="border px-4 py-2">Supplier Name</th>
        <th class="border px-4 py-2">Date</th>
        <th class="border px-4 py-2">Total Amount</th>
        <th class="border px-4 py-2">Paid Amount</th>
        <th class="border px-4 py-2">Fully Paid</th>
        <th class="border px-4 py-2">Number</th>
        <th class="border px-4 py-2">View</th>        
        <th class="border px-4 py-2">Delete</th>        
        <th class="border px-4 py-2">Edit</th>
      </tr>
    </thead>
    <tbody id="reportTableBody" class="bg-white"></tbody>
    <tfoot id="reportTableFooter" class="bg-gray-50 font-bold"></tfoot>
  `;

  const tableBody = document.getElementById("reportTableBody");
  const tableFooter = document.getElementById("reportTableFooter");
  tableBody.innerHTML = "";

  if (data.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="11" class="text-center p-4">No data found</td>
      </tr>`;
    return;
  }

  let totalAmount = 0;
  let totalPaid = 0;

  data.forEach((item) => {
    totalAmount += item.totalPurchaseAmount || 0;
    totalPaid += item.totalPaidAmount || 0;
    const row = `
      <tr>
        <td class="border px-4 py-2">${item.rawItemPurchaseInvoiceNumber}</td>
        <td class="border px-4 py-2">${item.supplierName}</td>
        <td class="border px-4 py-2">${item.dateOfrawItemPurchase?new Date(item.dateOfrawItemPurchase).toISOString().split("T")[0]:""}</td> 
        <td class="border px-4 py-2">${item.totalAmount || item.totalPurchaseAmount}</td>
        <td class="border px-4 py-2">${item.paidAmount || item.totalPaidAmount}</td>
        <td class="border px-4 py-2">${item.isPaid ? "Yes" : "No"}</td>
        <td class="border px-4 py-2">${item.contact1}</td>
        <td class="border px-4 py-2">
  <img 
    src="/view.svg" 
    class="cursor-pointer hover:opacity-75 transition"
    onclick='viewDetails(${JSON.stringify(item)})'>
</td>

<td class="border px-4 py-2">
  <img 
    src="/delete.svg" 
    class="cursor-pointer hover:opacity-75 transition"
    onclick="deletePurchase('${item._id}')">
</td>

        <td class="border px-4 py-2">
          <img src="/edit.svg" class="cursor-pointer hover:opacity-75 transition" onclick="editPurchase('${item._id}')">
        </td>
      </tr>`;

    tableBody.insertAdjacentHTML("beforeend", row);
  });

  const pendingAmount = totalAmount - totalPaid;

  const summaryRow = `
    <tr>
      <td colspan="4" class="border px-4 py-2 text-right">Total:</td>
      <td class="border px-4 py-2">${totalAmount}</td>
      <td class="border px-4 py-2">${totalPaid}</td>
      <td colspan="5" class="border px-4 py-2 text-left">Pending Amount: ${pendingAmount}</td>
    </tr>`;

  tableFooter.innerHTML = summaryRow;
}


document.getElementById("downloadExcel").addEventListener("click", function () {
  let table = document.getElementById("viewTable"); // Get the table element
  let tbody = table.querySelector("tbody"); // Get tbody element

  if (!tbody || tbody.rows.length === 0) {
    Swal.fire("Error", "No Data To Export", "error");
    return;
  }

  let ws = XLSX.utils.table_to_sheet(table); // Convert table to worksheet
  let wb = XLSX.utils.book_new(); // Create a new workbook
  XLSX.utils.book_append_sheet(wb, ws, "Sales Report"); // Append worksheet to workbook

  // Trigger the download
  XLSX.writeFile(wb, "Sales_Report.xlsx");
});

function editPurchase(id) {
  window.location.href = `/editPurchase?id=${encodeURIComponent(id)}`;
}
 
function deletePurchase(id) {
  confirmation = confirm("Are you sure you want to delete this purchase?");
  if (!confirmation) return;
  fetch(`/rawMaterial/deletePurchase/${id}`, {
    method: "DELETE",
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to delete purchase");
      }
      return response.json();
    })
    .then((data) => {
      alert(data.message || "Purchase deleted successfully!");
      // Optionally refresh or remove the deleted row from the table
      location.reload();
    })
    .catch((error) => {
      console.error("❌ Error deleting purchase:", error);
      alert("Error deleting purchase. Please try again.");
    });
}

function formatQuantity(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit) {
    console.log(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit)
    const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
    const remainingSubUnits = totalSubQuantity % conversionRate;

    let result = [];
    if (fullPrimaryUnits > 0) result.push(`${fullPrimaryUnits} ${primaryUnit}`);
    if (remainingSubUnits > 0) result.push(`${remainingSubUnits} ${secondaryUnit}`);
    if (result.length === 0) return `0 ${secondaryUnit}`;
    return result.join(" and ");
  }


function viewDetails(item) {
  // Parse if passed as string
  if (typeof item === "string") {
    try {
      item = JSON.parse(item);
    } catch (e) {
      console.error("Invalid item data", e);
      return;
    }
  }

  const container = document.getElementById("detailsContainer");
  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-blue-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-file-invoice text-blue-400 mr-2"></i>Invoice #</p>
        <p class="text-lg font-semibold text-gray-800">${item.rawItemPurchaseInvoiceNumber}</p>
      </div>
      
      <div class="bg-blue-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-calendar text-blue-400 mr-2"></i>Date of Purchase</p>
        <p class="text-lg font-semibold text-gray-800">${new Date(item.dateOfrawItemPurchase).toLocaleDateString()}</p>
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-gray-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-truck-loading text-gray-500 mr-2"></i>Supplier</p>
        <p class="text-lg font-semibold text-gray-800">${item.supplierName || "N/A"}</p>
      </div>
      
      <div class="bg-gray-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-check-circle ${item.isPaid ? "text-green-500" : "text-red-500"} mr-2"></i>Status</p>
        <p class="text-lg font-semibold ${item.isPaid ? "text-green-600" : "text-red-600"}">${item.isPaid ? "Paid" : "Not Paid"}</p>
      </div>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-green-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-money-bill-wave text-green-500 mr-2"></i>Total Amount</p>
        <p class="text-lg font-semibold text-gray-800">${item.totalPurchaseAmount}</p>
      </div>
      
      <div class="bg-green-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-money-check text-green-500 mr-2"></i>Total Paid</p>
        <p class="text-lg font-semibold text-gray-800">${item.totalPaidAmount}</p>
      </div>
    </div>
    
    <h3 class="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
      <i class="fas fa-boxes text-blue-500 mr-2"></i>Items
    </h3>
    
    <div class="overflow-hidden rounded-lg shadow-md border border-gray-200">
      <table class="w-full">
        <thead class="bg-gray-100">
          <tr>
            <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">Product</th>
            <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">Quantity</th>
            <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          ${item.items
            .map(
              (it, index) => `
          <tr class="${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50 transition-colors">
            <td class="py-3 px-4 text-sm font-medium text-gray-800">${it.productName}</td>
            <td class="py-3 px-4 text-sm text-gray-700">${it.quantity}</td>
            <td class="py-3 px-4 text-sm text-gray-700">${it.itemAmount}</td>
          </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  // Show the overlay
  const overlay = document.getElementById("detailsOverlay");
  overlay.classList.remove("hidden");

  // Trigger animation
  setTimeout(() => {
    const modal = overlay.querySelector(".bg-white");
    modal.classList.remove("scale-95", "opacity-0");
    modal.classList.add("scale-100", "opacity-100");
  }, 10);
}

function closeDetails() {
  const overlay = document.getElementById("detailsOverlay");
  const modal = overlay.querySelector(".bg-white");

  // Trigger fade out animation
  modal.classList.remove("scale-100", "opacity-100");
  modal.classList.add("scale-95", "opacity-0");

  // Hide after animation completes
  setTimeout(() => {
    overlay.classList.add("hidden");
  }, 300);
}


// --- Product name suggestions ---
window.onload = async function () {
  try {
    const response = await fetch(`/rawMaterial/productNames`);
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to load product list");
    allItems = data.data.items;
    console.log(allItems)
  } catch (error) {
    console.error("Error loading products:", error);
  }
};

function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();
  console.log(query)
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