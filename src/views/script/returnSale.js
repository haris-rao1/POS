let selectedSale = null;
let returnItems = [];

// Search by Invoice Number
document.getElementById("searchByInvoiceBtn").addEventListener("click", async () => {
  const invoiceNumber = document.getElementById("searchInvoice").value.trim();
  
  if (!invoiceNumber) {
    Swal.fire("Error", "Please enter an invoice number", "error");
    return;
  }

  try {
    Swal.fire({
      title: "Searching...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch(`/inventory/sale-for-return/${invoiceNumber}`);
    const data = await response.json();

    Swal.close();

    if (response.ok && data.data) {
      displaySaleDetails(data.data);
      document.getElementById("customerSalesSection").classList.add("hidden");
    } else {
      Swal.fire("Not Found", data.message || "Sale not found", "warning");
    }
  } catch (error) {
    Swal.close();
    Swal.fire("Error", error.message || "Failed to search", "error");
  }
});

// Search by Customer Contact
document.getElementById("searchByContactBtn").addEventListener("click", async () => {
  const contact = document.getElementById("searchContact").value.trim();
  
  if (!contact) {
    Swal.fire("Error", "Please enter customer contact", "error");
    return;
  }

  try {
    Swal.fire({
      title: "Searching...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch(`/inventory/customer-unpaid-sales/${contact}`);
    const data = await response.json();

    Swal.close();

    if (response.ok && data.data && data.data.length > 0) {
      displayCustomerSales(data.data);
    } else {
      Swal.fire("No Sales", "No unpaid sales found for this customer", "info");
      document.getElementById("customerSalesSection").classList.add("hidden");
    }
  } catch (error) {
    Swal.close();
    Swal.fire("Error", error.message || "Failed to search", "error");
  }
});

// Display customer's unpaid sales list
function displayCustomerSales(sales) {
  const tbody = document.getElementById("customerSalesList");
  tbody.innerHTML = "";

  sales.forEach((sale) => {
    const balance = sale.totalAmount - sale.paidAmount - sale.discount;
    const dateStr = new Date(sale.dateOfSale).toLocaleDateString();

    const tr = document.createElement("tr");
    tr.classList.add("border-b", "hover:bg-gray-50");
    tr.innerHTML = `
      <td class="px-3 py-2">${sale.invoiceNumber}</td>
      <td class="px-3 py-2">${dateStr}</td>
      <td class="px-3 py-2">Rs ${sale.totalAmount.toFixed(0)}</td>
      <td class="px-3 py-2">Rs ${sale.paidAmount.toFixed(0)}</td>
      <td class="px-3 py-2 font-semibold text-red-600">Rs ${balance.toFixed(0)}</td>
      <td class="px-3 py-2 text-center">
        <button onclick="selectSale(${sale.invoiceNumber})" 
          class="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded text-sm">
          Select
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("customerSalesSection").classList.remove("hidden");
  document.getElementById("saleDetailsSection").classList.add("hidden");
}

// Select a sale to return items from
async function selectSale(invoiceNumber) {
  try {
    const response = await fetch(`/inventory/sale-for-return/${invoiceNumber}`);
    const data = await response.json();

    if (response.ok && data.data) {
      displaySaleDetails(data.data);
    } else {
      Swal.fire("Error", data.message || "Failed to load sale", "error");
    }
  } catch (error) {
    Swal.fire("Error", error.message || "Failed to load sale", "error");
  }
}

// Display sale details with return quantity inputs
function displaySaleDetails(sale) {
  selectedSale = sale;
  returnItems = [];

  document.getElementById("selectedInvoice").textContent = sale.invoiceNumber;
  document.getElementById("selectedCustomer").textContent = 
    `${sale.customerName || "Walk-in"} (${sale.contact1 || "N/A"})`;

  const productList = document.getElementById("saleProductsList");
  productList.innerHTML = "";

  sale.soldProducts.forEach((product, index) => {
    const li = document.createElement("li");
    li.classList.add("flex", "flex-wrap", "items-center", "bg-white", "p-2", "rounded", "shadow", "gap-2");

    const rate = (product.salePriceSubUnit * product.conversionRate).toFixed(0);
    const qtyDisplay = formatQuantity(
      product.totalSubQuantity,
      product.conversionRate,
      product.primaryUnit,
      product.secondaryUnit
    );

    li.innerHTML = `
      <span class="w-full sm:w-1/6 text-center font-medium">${product.productName}</span>
      <span class="w-full sm:w-1/6 text-center">${qtyDisplay}</span>
      <span class="w-full sm:w-1/6 text-center">Rs ${rate}</span>
      <span class="w-full sm:w-1/6 text-center font-bold text-orange-700">Rs ${product.totalPrice.toFixed(0)}</span>
      <span class="w-full sm:w-1/6 text-center">
        <input type="number" id="returnQty_${index}" min="0" max="${product.totalSubQuantity}" value="0"
          onchange="updateReturnAmount()"
          class="w-20 border border-gray-300 rounded px-2 py-1 text-center" />
        <span class="text-xs text-gray-500">${product.secondaryUnit}</span>
      </span>
      <span class="w-full sm:w-1/6 text-center">
        <input type="checkbox" id="selectProduct_${index}" onchange="toggleReturnItem(${index})"
          class="w-5 h-5 text-orange-600 rounded focus:ring-orange-500" />
      </span>
    `;
    productList.appendChild(li);
  });

  document.getElementById("saleDetailsSection").classList.remove("hidden");
  document.getElementById("totalReturnAmount").value = 0;
  document.getElementById("refundedAmount").value = 0;
}

// Format quantity display
function formatQuantity(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit) {
  totalSubQuantity = Number(totalSubQuantity);
  conversionRate = Number(conversionRate);

  if (totalSubQuantity < conversionRate) {
    return `${totalSubQuantity} ${secondaryUnit}`;
  }

  const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
  const remainingSubUnits = totalSubQuantity % conversionRate;

  let result = [];
  if (fullPrimaryUnits > 0) result.push(`${fullPrimaryUnits} ${primaryUnit}`);
  if (remainingSubUnits > 0) result.push(`${remainingSubUnits} ${secondaryUnit}`);

  return result.join(" & ");
}

// Toggle return item selection
function toggleReturnItem(index) {
  const checkbox = document.getElementById(`selectProduct_${index}`);
  const qtyInput = document.getElementById(`returnQty_${index}`);

  if (checkbox.checked) {
    // Set default return quantity to full quantity
    qtyInput.value = selectedSale.soldProducts[index].totalSubQuantity;
  } else {
    qtyInput.value = 0;
  }

  updateReturnAmount();
}

// Update total return amount
function updateReturnAmount() {
  if (!selectedSale) return;

  let totalReturn = 0;
  returnItems = [];

  selectedSale.soldProducts.forEach((product, index) => {
    const returnQty = parseInt(document.getElementById(`returnQty_${index}`).value) || 0;

    if (returnQty > 0) {
      const returnAmount = returnQty * product.salePriceSubUnit;
      totalReturn += returnAmount;

      returnItems.push({
        productName: product.productName,
        returnQuantity: returnQty,
        salePriceSubUnit: product.salePriceSubUnit,
        returnAmount: returnAmount,
      });

      // Auto-check the checkbox if quantity is entered
      document.getElementById(`selectProduct_${index}`).checked = true;
    }
  });

  document.getElementById("totalReturnAmount").value = totalReturn.toFixed(0);
}

// Submit return
document.getElementById("submitReturnBtn").addEventListener("click", async () => {
  if (!selectedSale) {
    Swal.fire("Error", "Please select a sale first", "error");
    return;
  }

  if (returnItems.length === 0) {
    Swal.fire("Error", "Please select items to return", "error");
    return;
  }

  const refundedAmount = parseInt(document.getElementById("refundedAmount").value) || 0;
  const bankName = document.getElementById("bankName").value || "";
  const remarks = document.getElementById("remarks").value || "";

  // Validate return quantities
  for (const item of returnItems) {
    const product = selectedSale.soldProducts.find(p => p.productName === item.productName);
    if (item.returnQuantity > product.totalSubQuantity) {
      Swal.fire("Error", `Return quantity for ${item.productName} exceeds sold quantity`, "error");
      return;
    }
  }

  const result = await Swal.fire({
    title: "Confirm Return",
    html: `
      <p>Total Return Amount: <strong>Rs ${document.getElementById("totalReturnAmount").value}</strong></p>
      <p>Refund Amount: <strong>Rs ${refundedAmount}</strong></p>
      <p>Items: <strong>${returnItems.length}</strong></p>
    `,
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#ea580c",
    confirmButtonText: "Yes, Process Return",
  });

  if (!result.isConfirmed) return;

  try {
    Swal.fire({
      title: "Processing...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch("/inventory/return-sale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoiceNumber: selectedSale.invoiceNumber,
        contact1: selectedSale.contact1,
        returnedProducts: returnItems,
        refundedAmount,
        bankName,
        remarks,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      Swal.fire({
        title: "Success",
        text: "Return processed successfully!",
        icon: "success",
        timer: 2000,
      });

      // Reset form
      resetForm();
    } else {
      throw new Error(data.message || "Failed to process return");
    }
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
});

// Cancel button
document.getElementById("cancelReturnBtn").addEventListener("click", () => {
  resetForm();
});

// Reset form
function resetForm() {
  selectedSale = null;
  returnItems = [];
  document.getElementById("searchInvoice").value = "";
  document.getElementById("searchContact").value = "";
  document.getElementById("saleDetailsSection").classList.add("hidden");
  document.getElementById("customerSalesSection").classList.add("hidden");
  document.getElementById("saleProductsList").innerHTML = "";
  document.getElementById("totalReturnAmount").value = "";
  document.getElementById("refundedAmount").value = "0";
  document.getElementById("bankName").value = "";
  document.getElementById("remarks").value = "";
}

// Focus on invoice search on load
document.getElementById("searchInvoice").focus();
