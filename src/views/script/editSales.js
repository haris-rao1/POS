let soldProducts = [];
let totalAmount = 0;
let originalSaleData = null;

const urlParams = new URLSearchParams(window.location.search);
const invoiceNumber = urlParams.get("purchaseInvoiceNumber");

if (invoiceNumber) {
  fetch(`/inventory/getSale?invoiceNumber=${invoiceNumber}`)
    .then((response) => response.json())
    .then((data) => {
      if (data.error) {
        Swal.fire("Error", data.message || "Error", "error");
        return;
      }
      let sale = data.data;
      originalSaleData = sale;

      // Populate form fields
      document.getElementById("customerName").value = sale.customerName || "";
      const d = new Date(sale.dateOfSale);
      document.getElementById("dateOfSale").value = d.toISOString().split("T")[0];
      document.getElementById("contact1").value = sale.contact1 || "";
      document.getElementById("totalSoldAmount").value = sale.totalAmount || 0;
      document.getElementById("paidAmount").value = sale.paidAmount || 0;
      document.getElementById("discount").value = sale.discount || 0;
      document.getElementById("previousBalance").value = sale.previousBalance || 0;
      document.getElementById("remarks").value = sale.remarks || "";

      // Clear old items
      document.getElementById("productList").innerHTML = "";
      soldProducts = sale.soldProducts;
      updateProductList();
      updateTotalAmount();
      updateTotalBill();
      updateRemaining();
    })
    .catch((error) =>
      Swal.fire("Error", error || "Error fetching sale:", "error")
    );
} else {
  alert("Invoice number is missing in the URL.");
}

// Function to remove a product from the list
function removeProduct(index) {
  soldProducts.splice(index, 1);
  updateProductList();
  updateTotalAmount();
}

function confirmDelete(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: '<i class="fas fa-trash"></i> Delete',
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      removeProduct(index);
    }
  });
}

function formatQuantity(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit) {
  totalSubQuantity = Number(totalSubQuantity);
  conversionRate = Number(conversionRate);

  if (totalSubQuantity < conversionRate) {
    return `${totalSubQuantity} ${secondaryUnit}`;
  }

  const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
  const remainingSubUnits = totalSubQuantity % conversionRate;

  let result = [];
  if (fullPrimaryUnits > 0) {
    result.push(`${fullPrimaryUnits} ${primaryUnit}`);
  }
  if (remainingSubUnits > 0) {
    result.push(`${remainingSubUnits} ${secondaryUnit}`);
  }
  return result.join(" & ");
}

function formatSellingPrice(totalSubQuantity, conversionRate, salePriceSubUnit) {
  totalSubQuantity = Number(totalSubQuantity);
  conversionRate = Number(conversionRate);

  if (totalSubQuantity < conversionRate) {
    return salePriceSubUnit;
  }
  return salePriceSubUnit * conversionRate;
}

function updateProductList() {
  const productList = document.getElementById("productList");
  productList.innerHTML = "";

  soldProducts.forEach((product, index) => {
    const li = document.createElement("li");
    li.classList.add(
      "flex",
      "justify-between",
      "bg-white",
      "p-2",
      "rounded",
      "shadow"
    );

    li.innerHTML = `
      <span class="w-1/5 text-center">${product.productName} </span>
      <span class="w-1/5 text-center"> ${formatQuantity(product.totalSubQuantity, product.conversionRate, product.primaryUnit, product.secondaryUnit)} </span>
      <span class="w-1/5 text-center"> ${formatSellingPrice(product.totalSubQuantity, product.conversionRate, product.salePriceSubUnit).toFixed(1)}</span>
      <span class="w-1/5 text-center font-bold text-red-700">Rs${product.totalPrice.toFixed(1)}</span>
      <span class="w-1/5 flex justify-center items-center gap-2 font-bold">
        <img class="cursor-pointer" onclick="increaseQty(${index})" src=/plus.svg></img>
        <img class="cursor-pointer" onclick="decreaseQty(${index})" src=/subtract.svg></img>
        <img class="cursor-pointer" onclick="confirmDelete(${index})" src=/delete.svg></img>
      </span>
    `;
    productList.appendChild(li);
  });

  // Clear form fields
  document.getElementById("productName").value = "";
  document.getElementById("salePriceSubUnit").value = "";
  document.getElementById("conversionRate").value = "";
  document.getElementById("primaryUnit").value = "";
  document.getElementById("secondaryUnit").value = "";
  document.getElementById("primaryUnitValue").value = 1;
  document.getElementById("secondaryUnitValue").value = 0;
  document.getElementById("stockAvailable").textContent = "";
  document.getElementById("lastPrice").textContent = "";
  document.getElementById("barcode").value = "";
}

// Increase the quantity of a product
function increaseQty(index) {
  let product = soldProducts[index];
  product.totalSubQuantity += 1;
  product.totalPrice = product.totalSubQuantity * product.salePriceSubUnit;
  updateTotalAmount();
  updateProductList();
}

// Decrease the quantity of a product
function decreaseQty(index) {
  let product = soldProducts[index];
  if (product.totalSubQuantity <= 1) return;
  product.totalSubQuantity -= 1;
  product.totalPrice = product.totalSubQuantity * product.salePriceSubUnit;
  updateTotalAmount();
  updateProductList();
}

document.getElementById("sales-form").addEventListener("submit", function (event) {
  event.preventDefault();
  
  let productName = document.getElementById("productName").value.trim();
  let conversionRate = parseInt(document.getElementById("conversionRate").value) || 1;
  let primaryUnit = document.getElementById("primaryUnit").value;
  let secondaryUnit = document.getElementById("secondaryUnit").value;
  let salePriceSubUnit = Number(
    Number(document.getElementById("salePriceSubUnit").value) / conversionRate
  );
  let primaryUnitValue = parseInt(document.getElementById("primaryUnitValue").value) || 0;
  let secondaryUnitValue = parseInt(document.getElementById("secondaryUnitValue").value) || 0;
  let costPriceSubUnit = Number(document.getElementById("costPriceSubUnit").value) || 0;

  let totalPrice = 0;
  let totalSubQuantity = 0;

  if (
    isNaN(salePriceSubUnit) ||
    salePriceSubUnit <= 0 ||
    isNaN(primaryUnitValue) ||
    primaryUnitValue < 0 ||
    isNaN(secondaryUnitValue) ||
    secondaryUnitValue < 0
  ) {
    Swal.fire("Error", "Please enter valid details", "error");
    return;
  }

  // Calculate total quantity and price
  totalSubQuantity = primaryUnitValue * conversionRate + secondaryUnitValue;

  // Validate that at least some quantity is being sold
  if (totalSubQuantity <= 0) {
    Swal.fire("Error", "Please enter a valid quantity", "error");
    return;
  }

  totalPrice =
    Number(salePriceSubUnit * (primaryUnitValue * conversionRate)) +
    Number(salePriceSubUnit * secondaryUnitValue);

  if (productName === "") {
    Swal.fire("Error", "Please enter valid details", "error");
    return;
  }

  let existingProduct = soldProducts.find((p) => p.productName === productName);
  
  if (existingProduct) {
    existingProduct.totalSubQuantity += primaryUnitValue * conversionRate + secondaryUnitValue;
    existingProduct.salePriceSubUnit = salePriceSubUnit;
    existingProduct.totalPrice = existingProduct.totalSubQuantity * existingProduct.salePriceSubUnit;
  } else {
    soldProducts.push({
      productName: productName,
      conversionRate: conversionRate,
      primaryUnit: primaryUnit || "",
      secondaryUnit: secondaryUnit || "",
      costPriceSubUnit: costPriceSubUnit || 0,
      salePriceSubUnit: salePriceSubUnit || 0,
      totalSubQuantity: totalSubQuantity || 0,
      totalPrice: Number(totalPrice) || 0,
    });
  }

  document.getElementById("productName").focus();
  updateProductList();
  updateTotalAmount();
});

function updateTotalAmount() {
  totalAmount = soldProducts.reduce((sum, product) => sum + product.totalPrice, 0);
  document.getElementById("totalSoldAmount").value = totalAmount;
  updateTotalBill();
}

function updateTotalBill() {
  const discount = parseInt(document.getElementById("discount").value) || 0;
  const previousBalance = parseInt(document.getElementById("previousBalance").value) || 0;
  const totalBill = totalAmount - discount + previousBalance;
  document.getElementById("totalBill").value = totalBill;
  updateRemaining();
}

function updateRemaining() {
  const total = Number(document.getElementById("totalBill").value) || 0;
  const paid = Number(document.getElementById("paidAmount").value) || 0;
  const remaining = total - paid;
  document.getElementById("remaining").value = remaining;
}

// Event listeners for updating remaining
document.getElementById("paidAmount").addEventListener("input", updateRemaining);
document.getElementById("discount").addEventListener("input", () => {
  updateTotalBill();
  updateRemaining();
});

// Keyboard navigation for inputs with data-nav attribute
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

document.getElementById("editSaleBtn").addEventListener("click", () => {
  updateSaleData();
});

async function updateSaleData() {
  try {
    let customerName = document.getElementById("customerName").value || "";
    let contact1 = document.getElementById("contact1").value || "";
    let dateOfSale = document.getElementById("dateOfSale").value || Date.now();
    let discount = parseInt(document.getElementById("discount").value) || 0;
    let paidAmount = parseInt(document.getElementById("paidAmount").value) || 0;
    let remarks = document.getElementById("remarks").value || "";

    let saleData = {
      invoiceNumber,
      customerName,
      contact1,
      dateOfSale,
      totalAmount: Number(totalAmount),
      paidAmount: Number(paidAmount),
      discount,
      remarks,
      soldProducts,
    };

    if (soldProducts.length <= 0) {
      Swal.fire("Error", "Please add products before updating", "error");
      return;
    }

    Swal.fire({
      title: "Updating...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch("/inventory/updateSale", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saleData),
    });

    const responseData = await response.json();

    if (response.ok) {
      Swal.fire({
        title: "Updated",
        text: "Sale updated successfully",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      }).then(() => {
        window.history.back();
      });
    } else {
      console.error("Backend Error:", responseData);
      throw new Error(responseData.message || "Failed to update sale");
    }
  } catch (error) {
    console.error("Error:", error);
    Swal.fire("Error", error.message || JSON.stringify(error), "error");
  }
}

// Focus on first navigable input on load
document.addEventListener("DOMContentLoaded", () => {
  const firstNavInput = document.querySelector('input[data-nav="true"]');
  if (firstNavInput) {
    firstNavInput.focus();
  }
});
