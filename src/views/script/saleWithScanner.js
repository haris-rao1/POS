let soldProducts = [];
const input = document.getElementById("barcodeInput");
let totalAmount = 0;
let paidAmount = 0;
let totalAmountWithPreviousAmount = 0;
let previousRemainingBalance = 0;

updateDate();

input.addEventListener("keydown", async function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    const value = input.value.trim();
    if (value) {
      const result = await fetch(
        `/inventory/barcode/${encodeURIComponent(value)}`
      );
      let data = await result.json();
      if (data.error) {
        alert(data.error);
        input.value = "";
      } else {
        data = data.data;
        let existingProduct = soldProducts.find((p) => p.productName === data.productName);
        let primaryUnitSale=document.getElementById("primaryUnitSale").checked;
        if(primaryUnitSale){
          // primary Unit Sale
          if (existingProduct) {
            existingProduct.totalPrice += Number(data.sellingPriceSubUnit) * (data.conversionRate) || 0;
            existingProduct.totalSubQuantity +=  data.conversionRate;
          } else {
            soldProducts.push({
              productName: data.productName,
              discountPerUnit: 0,
              conversionRate: data.conversionRate,
              primaryUnit: data.primaryUnit || "",
              secondaryUnit: data.secondaryUnit || "",
              costSubUnit: data.costPriceSubUnit || 0,
              sellingPrice: data.sellingPriceSubUnit || 0,
              totalSubQuantity: data.conversionRate || 0,
              totalPrice: Number(data.sellingPriceSubUnit) * (data.conversionRate) || 0
            });
          }
        }

        else{
          // secondary unit sale
          if (existingProduct) {
            existingProduct.totalPrice += Number(data.sellingPriceSubUnit) * 1 || 0;
            existingProduct.totalSubQuantity +=  1;
          } else {
            soldProducts.push({
              productName: data.productName,
              discountPerUnit: 0,
              conversionRate: data.conversionRate,
              primaryUnit: data.primaryUnit || "",
              secondaryUnit: data.secondaryUnit || "",
              costSubUnit: data.costPriceSubUnit || 0,
              sellingPrice: data.sellingPriceSubUnit || 0,
              totalSubQuantity: 1 ,
              totalPrice: Number(data.sellingPriceSubUnit) * 1 || 0
            });
          } 
        }

        input.value = ""; // clear for next scan
        updateProductList();
        updateTotalAmount();
      }
    }
  }
});

function formatQuantity(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit) {
  totalSubQuantity = Number(totalSubQuantity);  // Ensure it's a number
  conversionRate = Number(conversionRate);

  // Edge case: totalSubQuantity is less than conversionRate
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


function formatSellingPrice(totalSubQuantity, conversionRate,sellingPrice) {
  totalSubQuantity = Number(totalSubQuantity);  // Ensure it's a number
  conversionRate = Number(conversionRate);

  // Edge case: totalSubQuantity is less than conversionRate
  if (totalSubQuantity < conversionRate) {
    return sellingPrice;
  }
  return sellingPrice*conversionRate;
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
      <span>${product.productName} </span>
      <span> ${formatQuantity(product.totalSubQuantity,product.conversionRate,product.primaryUnit,product.secondaryUnit)} </span>
       <span> ${(formatSellingPrice(product.totalSubQuantity,product.conversionRate,product.sellingPrice)).toFixed(1)}</span>
      <span> ${product.discountPerUnit}</span>
      <span class="font-bold text-red-700">Rs${(product.totalPrice).toFixed(1)}</span>
      <button onclick="confirmDelete(${index})" class="text-red-600 font-bold">
        <img src=/delete.svg></img>
      </button>
    `;
    productList.appendChild(li);
  });
}



function updateTotalAmount() {  
  totalAmount = soldProducts.reduce((sum, product) => sum + product.totalPrice, 0);
   totalAmountWithPreviousAmount = totalAmount + previousRemainingBalance;
  document.getElementById("totalSoldAmount").value = totalAmountWithPreviousAmount;
  document.getElementById("paidAmount").value = totalAmountWithPreviousAmount;
  paidAmount = document.getElementById("paidAmount").value;
  document.getElementById("remainingAmount").value = totalAmountWithPreviousAmount - paidAmount;
}

// update date
function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split("T")[0]; // Format as YYYY-MM-DD
  document.getElementById("dateOfSale").value = today;
}
// show and hide customer payment section
document
  .getElementById("showDetailsCheckbox")
  .addEventListener("change", function () {
    const section = document.getElementById("customerPaymentSection");
    section.classList.toggle("hidden", !this.checked);
  });

// Function to remove a product from the list
function removeProduct(index) {
  soldProducts.splice(index, 1); // Remove from array
  updateProductList(); // Refresh UI
}

// Function to confirm deletion with SweetAlert2
function confirmDelete(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning", // Default warning icon
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: '<i class="fas fa-trash"></i> Delete', // Add trash icon to button
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      removeProduct(index); // Call your delete function
    }
  });
}


document.getElementById("paidAmount").addEventListener("input", () => {
  paidAmount = parseInt(document.getElementById("paidAmount").value);
  if (!paidAmount) {
    paidAmount = 0;
  } else if (paidAmount > totalAmountWithPreviousAmount) {
    paidAmount = totalAmountWithPreviousAmount;
    document.getElementById("paidAmount").value = totalAmountWithPreviousAmount;
  }
  document.getElementById("remainingAmount").value =
    totalAmountWithPreviousAmount - paidAmount;
});


async function searchCustomer(event) {
  const contact1 = event.target.value;

  // Check if 11 digits are entered
  if (contact1.length === 12) {
    try {
      const response = await fetch(
        `/inventory/customer/${encodeURIComponent(contact1)}`
      );
      const data = await response.json();
      const statusDiv = document.getElementById("customerStatus");
      const nameInput = document.getElementById("customerName");

      if (response.ok) {
        previousRemainingBalance = data.data.balance;
        // If customer exists, show name and balance
        nameInput.value = data.data.customerName || "";
        statusDiv.innerHTML = `Regular Customer! Pending Balance: <strong>PKR ${data.data.balance}</strong>`;
        statusDiv.classList.remove("text-red-600");
        statusDiv.classList.add("text-green-600");
      } else {
        // If customer is not found, show message
        previousRemainingBalance = 0;
        nameInput.value = ""; // Clear name input
        statusDiv.innerHTML = "New customer. No pending balance.";
        statusDiv.classList.remove("text-green-600");
        statusDiv.classList.add("text-red-600");
      }
    } catch (error) {
      previousRemainingBalance = 0;
      console.error("Error fetching customer:", error);
    } finally {
      updateTotalAmount();
    }
  }
}

document.getElementById("submitSaleBtn").addEventListener("click", () => {
  addSaleData(false); // Only saves the sale
});

document.getElementById("printBtn").addEventListener("click", async () => {
  await addSaleData(true); // Saves and then prints
});

async function addSaleData(shouldPrint) {
  try {
    let customerName = document.getElementById("customerName").value || "";
    let contact1 = document.getElementById("contact1").value || "";
    let dateOfSale = document.getElementById("dateOfSale").value || Date.now();
    let saleData = {
      customerName,
      contact1,
      dateOfSale,
      totalAmount: Number(totalAmount),
      paidAmount: Number(paidAmount),
      previousRemainingBalance,
      soldProducts,
    };
    if (soldProducts.length <= 0) {
      Swal.fire("Error", "Please enter all required fields", "error");
    }
    showSubmittingModal();
    const response = await fetch("/inventory/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saleData),
    });

    const responseData = await response.json();

    if (response.ok) {
      voucherData = responseData.data;

      // Reset input fields
      document.getElementById("customerName").value = "";
      document.getElementById("contact1").value = "";
      document.getElementById("dateOfSale").value = "";
      document.getElementById("paidAmount").value = "";
      document.getElementById("totalSoldAmount").value = "";
      document.getElementById("remainingAmount").value = "";
      document.querySelector("#productList").innerHTML = "";
      document.getElementById("customerStatus").innerHTML = "";

      // Reset input field styles
      ["contact1", "customerName", "dateOfSale"].forEach((id) => {
        const element = document.getElementById(id);
        element.classList.remove("border-green-500");
        element.classList.add("border-gray-200");
      });

      soldProducts = [];
      updateDate();
      document.getElementById("showDetailsCheckbox").checked = false;
      const section = document.getElementById("customerPaymentSection");
      section.classList.toggle("hidden", !this.checked);
      if (shouldPrint) {
        printVoucher(voucherData);
      }
    } else {
      throw new Error(responseData.message || "Failed to save sale");
    }
  } catch (error) {
    console.error("Error:", error);
    Swal.fire("Error", error.message || JSON.stringify(error), "error");
  }
  finally {
    hideSubmittingModal();
    input.focus();
  }
} 


function printVoucher(data) {
  const printWindow = window.open("", "", "width=900,height=600");

  // Format date and time
  const date = new Date(data.dateOfSale);
  const formattedDate = date.toISOString().split("T")[0];
  const formattedTime = new Date(data.createdAt).toLocaleTimeString();

  // Format quantity for unit conversion
  function formatQuantity(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit) {
    const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
    const remainingSubUnits = totalSubQuantity % conversionRate;

    let result = [];
    if (fullPrimaryUnits > 0) result.push(`${fullPrimaryUnits} ${primaryUnit}(s)`);
    if (remainingSubUnits > 0) result.push(`${remainingSubUnits} ${secondaryUnit}(s)`);
    if (result.length === 0) return `0 ${secondaryUnit}(s)`;
    return result.join(" and ");
  }

  let youSaved = 0;

  // Generate table rows for sold products
  let itemsHtml = data.soldProducts
    .map((item) => {
      youSaved += Number(item.discountPerUnit / item.conversionRate) * Number(item.totalSubQuantity) || 0;
      return `
        <tr>
          <td>${item.productName}</td>
          <td class="left">${formatQuantity(item.totalSubQuantity, item.conversionRate, item.primaryUnit, item.secondaryUnit)}</td>
          <td class="left">${(item.sellingPriceSubUnit * item.conversionRate).toFixed(0)}</td>
          <td class="right">${(Number(item.discountPerUnit / item.conversionRate) * Number(item.totalSubQuantity)).toFixed(0) || "0"}</td>
          <td class="right">${item.totalPrice.toFixed(0)}</td>
        </tr>
      `;
    })
    .join("");

  // Print layout
  printWindow.document.write(`
    <html>
      <head>
        <title>Print Voucher</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          html, body {
            margin: 0;
            padding: 0;
            background: white;
            font-family: "Courier New", monospace;
            font-size: 14px;
            font-weight: bold;
            color: black;
            width: 100%;
          }
          body {
            display: flex;
            justify-content: center;
            align-items: flex-start;
          }
          .voucher {
            width: 80mm;
            box-sizing: border-box;
            padding: 3mm 2mm;
          }
          .center { text-align: center; }
          .right { text-align: right; }
          .left { text-align: left; }
          .line { border-top: 2px dashed black; margin: 4px 0; }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
          }
          td, th {
            padding: 2px 0;
          }
          th {
            border-bottom: 2px solid black;
          }
          h1 {
            font-size: 18px;
            margin: 0;
          }
          /* Remove extra space at bottom */
          @media print {
            body, html {
              margin: 0;
              padding: 0;
            }
            .voucher {
              margin: 0;
              padding-bottom: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="voucher">
          <h1 class="center">Super Bakery</h1>
          <p class="center">03331474235 | 2nd floor ishaq plaza welcome road renala khurd okara</p>
          <div class="line"></div>

          <p class="left">Invoice #: ${data.invoiceNumber}</p>
          <p class="left">Customer: ${data.customerName || "N/A"}</p>
          <p class="left">Phone: ${data.contact1 || "-"}</p>
          <p class="left">Date: ${formattedDate}   Time: ${formattedTime}</p>
          <div class="line"></div>

          <table>
            <thead>
              <tr>
                <th class="left">Item</th>
                <th class="left">Qty</th>
                <th class="left">Rate</th>
                <th class="left">Disc</th>
                <th class="left">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="line"></div>
          <p class="left">You Saved: Rs ${youSaved.toFixed(1)}</p>
          <p class="left">Total Amount: Rs ${data.totalAmount.toFixed(1)}</p>
          <p class="left">Pending: Rs ${data.previousRemainingBalance}</p>
          <p class="left">Total Bill: Rs ${(data.totalAmount + data.previousRemainingBalance).toFixed(1)}</p>
          <p class="left">Paid Amount: Rs ${data.paidAmount.toFixed(1)}</p>
          <div class="line"></div>

          <p class="center">Thank you for visiting Super Bakery!</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            window.close();
          };
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
}



function showSubmittingModal() {
    
  document.getElementById("submittingModal").classList.add("flex");
  document.getElementById("submittingModal").classList.remove("hidden");
}

function hideSubmittingModal() {
  document.getElementById("submittingModal").classList.add("hidden");
  document.getElementById("submittingModal").classList.remove("flex");
}