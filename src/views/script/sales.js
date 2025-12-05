let soldProducts = [];
let totalAmount = 0;
let totalItemsQuantity=0;
let totalItems=0;
document.addEventListener("DOMContentLoaded", updateDate);





function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split("T")[0]; // Format as YYYY-MM-DD
  document.getElementById("dateOfSale").value = today;
}

// Function to remove a product from the list
function removeProduct(index) {
  soldProducts.splice(index, 1); // Remove from array
  updateProductList(); // Refresh UI
}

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
      removeProduct(index);
    }
  });
}

function formatQuantity(
  totalSubQuantity,
  conversionRate,
  primaryUnit,
  secondaryUnit
) {
  totalSubQuantity = Number(totalSubQuantity); // Ensure it's a number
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

function formatSellingPrice(
  totalSubQuantity,
  conversionRate,
  salePriceSubUnit
) {
  totalSubQuantity = Number(totalSubQuantity); // Ensure it's a number
  conversionRate = Number(conversionRate);

  // Edge case: totalSubQuantity is less than conversionRate (selling by piece)
  if (totalSubQuantity < conversionRate) {
    return salePriceSubUnit;
  }
  // Otherwise return price per primary unit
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
totalItems=soldProducts.length;
totalItemsQuantity= soldProducts.reduce((sum, product) => sum + product.totalSubQuantity, 0);
    li.innerHTML = `
      <span class="w-1/5 text-center">${product.productName} </span>
      <span class="w-1/5 text-center"> ${formatQuantity(product.totalSubQuantity, product.conversionRate, product.primaryUnit, product.secondaryUnit)} </span>
      <span class="w-1/5 text-center"> ${formatSellingPrice(product.totalSubQuantity, product.conversionRate, product.salePriceSubUnit).toFixed(1)}</span>
      <span class="w-1/5 text-center font-bold text-red-700">Rs${product.totalPrice.toFixed(1)}</span>
      <span class="w-1/5 flex justify-center items-center gap-2 font-bold">
        <img class="cursor-pointer"  onclick="increaseQty(${index})"  src=/plus.svg></img>
        <img class="cursor-pointer" onclick="decreaseQty(${index})" src=/subtract.svg></img>
      <img class="cursor-pointer" onclick="confirmDelete(${index})" src=/delete.svg></img>
      </span>
    `;
    productList.appendChild(li);
  });
  document.getElementById("totalItems").innerText = `Total Items: ${totalItems}`;
  document.getElementById("totalItemsQuantity").innerText = `Total Quantity: ${totalItemsQuantity}`;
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

// increaes the quantity of a product
function increaseQty(index) {
  let product = soldProducts[index];

  // Increase quantity by 1 subUnit
  product.totalSubQuantity += 1;

  // Update product total price
  product.totalPrice = product.totalSubQuantity * product.salePriceSubUnit;

  updateTotalAmount();
  updateProductList();
}

// decrease the quantity of a product

function decreaseQty(index) {
  let product = soldProducts[index];

  // Prevent negative quantity
  if (product.totalSubQuantity <= 1) return;

  product.totalSubQuantity -= 1;

  // Update product total price
  product.totalPrice = product.totalSubQuantity * product.salePriceSubUnit;

  updateTotalAmount();
  updateProductList();
}

document
  .getElementById("sales-form")
  .addEventListener("submit", function (event) {
    event.preventDefault();
    let productName = document.getElementById("productName").value.trim();
    let conversionRate =
      parseInt(document.getElementById("conversionRate").value) || 1;
    let primaryUnit = document.getElementById("primaryUnit").value;
    let secondaryUnit = document.getElementById("secondaryUnit").value;
    let salePriceSubUnit = Number(
      Number(document.getElementById("salePriceSubUnit").value) / conversionRate
    );
    let primaryUnitValue =
      parseInt(document.getElementById("primaryUnitValue").value) || 0;
    let secondaryUnitValue =
      parseInt(document.getElementById("secondaryUnitValue").value) || 0;
    let costPriceSubUnit =
      Number(document.getElementById("costPriceSubUnit").value) || 0;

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

    let existingProduct = soldProducts.find(
      (p) =>
        p.productName === productName
    );
    if (existingProduct) {
      existingProduct.totalSubQuantity +=
        primaryUnitValue * conversionRate + secondaryUnitValue;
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
    updateProductList(); // Refresh UI
    updateTotalAmount();
  });

function updateTotalAmount() {
  totalAmount = soldProducts.reduce(
    (sum, product) => sum + product.totalPrice,
    0
  );
  document.getElementById("totalSoldAmount").value = totalAmount;
  updateTotalBill();
}

function updateTotalBill() {
  const discount = parseInt(document.getElementById("discount").value) || 0;
  const previousBalance = parseInt(document.getElementById("previousBalance").value) || 0;
  const totalBill = totalAmount - discount + previousBalance;
  document.getElementById("totalBill").value = totalBill;
}

document.getElementById("submitSaleBtn").addEventListener("click", () => {
  addSaleData(true);
});

async function addSaleData(shouldPrint) {
  try {
    let customerName = document.getElementById("customerName").value || "";
    let contact1 = document.getElementById("contact1").value || "";
    let dateOfSale = document.getElementById("dateOfSale").value || Date.now();
    let address = document.getElementById("address").value || "";
    let discount = parseInt(document.getElementById("discount").value) || 0;
    let paidAmount = parseInt(document.getElementById("paidAmount").value) || 0;
    let remarks = document.getElementById("remarks").value || "";
    let bankName = document.getElementById("bankName").value || "";
    let cashPayment= Number(document.getElementById("cashPayment").value) || 0
    let saleData = {
      customerName,
      contact1,
      address,
      dateOfSale,
      totalAmount: Number(totalAmount),
      paidAmount: Number(paidAmount),
      cashPayment: cashPayment,
      discount,
      remarks,
      bankName,
      soldProducts,
    };

    if (soldProducts.length <= 0) {
      Swal.fire("Error", "Please add products before submitting", "error");
      return;
    }
    Swal.fire({
      title: "Submitting...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });
    const response = await fetch("/inventory/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saleData),
    });

    const responseData = await response.json();

    if (response.ok) {
      let voucherData = responseData.data;

      // Reset input fields
      document.getElementById("customerName").value = "";
      document.getElementById("contact1").value = "";
      document.getElementById("dateOfSale").value = "";
      document.getElementById("paidAmount").value = "";
      document.getElementById("totalSoldAmount").value = "";
      document.querySelector("#productList").innerHTML = "";
      document.getElementById("lastBillingDate").textContent = "";
      document.getElementById("previousBalance").value = "";
      document.getElementById("totalBill").value = "";
      document.getElementById("discount").value = "";
      document.getElementById("totalItems").innerText = `Total Items: 0`;
      document.getElementById("totalItemsQuantity").innerText = `Total Quantity: 0`;
      soldProducts = [];
      updateDate();
      loadCustomers();
      fetchStockList();
      // If the print button was clicked, print the voucher after saving
      if (shouldPrint) {
        if(printState==='english'){ 
        printVoucher(voucherData);
        document.getElementById("customerName").focus();
        }
        else{
          printUrduVoucher(voucherData);
          document.getElementById("customerName").focus();
        }
      }
      fetchStockList();
      Swal.fire({
        title: "Success",
        text: "Sale saved successfully",
        icon: "success",
        timer: 100,
        showConfirmButton: false,
      });
    } else {
      console.error("Backend Error:", responseData);
      throw new Error(responseData.message || "Failed to save sale");
    }
  } catch (error) {
    console.error("Error:", error);
    Swal.fire("Error", error.message || JSON.stringify(error), "error");
  }
}

let printState ;
fetchSettings();
async function fetchSettings() {
      try {
        const res = await fetch('/api/company-settings', { headers: { 'Accept': 'application/json' } });
        if (!res.ok) return; // No settings yet
        const data = await res.json();
        printState=data.printLanguage || 'english';
      } catch (e) {
        console.warn('Failed to load settings', e);
      }
    }

function printVoucher(data) {
  const printWindow = window.open("", "", "width=900,height=600");

  // Format date and time
  const date = new Date(data.dateOfSale);
  const formattedDate = date.toISOString().split("T")[0];
  const formattedTime = new Date(data.createdAt).toLocaleTimeString();

  // Format quantity for unit conversion
  function formatQuantity(
    totalSubQuantity,
    conversionRate,
    primaryUnit,
    secondaryUnit
  ) {
    const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
    const remainingSubUnits = totalSubQuantity % conversionRate;

    let result = [];
    if (fullPrimaryUnits > 0)
      result.push(`${fullPrimaryUnits} ${primaryUnit}(s)`);
    if (remainingSubUnits > 0)
      result.push(`${remainingSubUnits} ${secondaryUnit}(s)`);
    if (result.length === 0) return `0 ${secondaryUnit}(s)`;
    return result.join(" and ");
  }


  // Generate table rows for sold products
  let itemsHtml = data.soldProducts
    .map((item) => {
      return `
        <tr>
          <td>${item.productName}</td>
          <td class="left">${formatQuantity(item.totalSubQuantity, item.conversionRate, item.primaryUnit, item.secondaryUnit)}</td>
          <td class="left">${(item.salePriceSubUnit * item.conversionRate).toFixed(0)}</td>
          <td class="left">${item.totalPrice.toFixed(0)}</td>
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
          <p class="center">0311645235 || Pakpattan</p>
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
                <th class="left">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="line"></div>
          <p class="left">You Saved: Rs ${data.discount.toFixed(1)}</p>
          <p class="left">Purchase Amount: Rs ${data.totalAmount.toFixed(1)}</p>
          <p class="left">Previous Balance: Rs ${(data.previousBalance || 0).toFixed(1)}</p>
          <p class="left">Total Bill: Rs ${(data.totalAmount - data.discount + (data.previousBalance || 0)).toFixed(1)}</p>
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

function printUrduVoucher(data) {
  const printWindow = window.open("", "", "width=900,height=600");

  // Format date and time
  const date = new Date(data.dateOfSale);
  const formattedDate = date.toISOString().split("T")[0];
  const formattedTime = new Date(data.createdAt).toLocaleTimeString("ur-PK");

  // Format quantity for unit conversion
  function formatQuantity(
    totalSubQuantity,
    conversionRate,
    primaryUnit,
    secondaryUnit
  ) {
    const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
    const remainingSubUnits = totalSubQuantity % conversionRate;

    let result = [];
    if (fullPrimaryUnits > 0)
      result.push(`${fullPrimaryUnits} ${primaryUnit}`);
    if (remainingSubUnits > 0)
      result.push(`${remainingSubUnits} ${secondaryUnit}`);
    if (result.length === 0) return `0 ${secondaryUnit}`;
    return result.join(" + ");
  }

  // Rows for sold items
  let itemsHtml = data.soldProducts
    .map((item) => {
      return `
        <tr>
          <td>${item.productName}</td>
          <td class="left">${formatQuantity(item.totalSubQuantity, item.conversionRate, item.primaryUnit, item.secondaryUnit)}</td>
          <td class="left">${(item.salePriceSubUnit * item.conversionRate).toFixed(0)}</td>
          <td class="left">${item.totalPrice.toFixed(0)}</td>
        </tr>
      `;
    })
    .join("");

  // Voucher design
  printWindow.document.write(`
    <html lang="ur" dir="rtl">
      <head>
        <title>پرنٹ ووچر</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          html, body {
            margin: 0;
            padding: 0;
            background: white;
            font-family: "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", serif;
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
            direction: rtl;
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
        </style>
      </head>

      <body>
        <div class="voucher">

          <h1 class="center">سپر بیکری</h1>
          <p class="center">0311645235 ۔ پاکپتن</p>
          <div class="line"></div>

          <p class="right">انوائس نمبر: ${data.invoiceNumber}</p>
          <p class="right">گاہک: ${data.customerName || "نامعلوم"}</p>
          <p class="right">فون نمبر: ${data.contact1 || "-"}</p>
          <p class="right">تاریخ: ${formattedDate}   وقت: ${formattedTime}</p>

          <div class="line"></div>

          <table>
            <thead>
              <tr>
                <th class="right">آئٹم</th>
                <th class="left">مقدار</th>
                <th class="left">ریٹ</th>
                <th class="left">کل</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="line"></div>

          <p class="right">آپ نے بچائے: روپے ${data.discount.toFixed(1)}</p>
          <p class="right">خریداری کی رقم: روپے ${data.totalAmount.toFixed(1)}</p>
          <p class="right">پچھلا بیلنس: روپے ${(data.previousBalance || 0).toFixed(1)}</p>
          <p class="right">کل بل: روپے ${(data.totalAmount - data.discount + (data.previousBalance || 0)).toFixed(1)}</p>
          <p class="right">ادا شدہ رقم: روپے ${data.paidAmount.toFixed(1)}</p>

          <div class="line"></div>

          <p class="center">ہماری بیکری وزٹ کرنے کا شکریہ!</p>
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

document.getElementById("customerName").focus();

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


document.getElementById("paidAmount").addEventListener("input", updateRemaining);
document.getElementById("discount").addEventListener("input", updateRemaining);
document.getElementById("cashPayment").addEventListener("input", updateRemaining);

function updateRemaining() {
    const total = Number(document.getElementById("totalBill").value) || 0;
    const paid = Number(document.getElementById("paidAmount").value) || 0;
    const cashPayment = Number(document.getElementById("cashPayment").value) || 0;
    const discount = Number(document.getElementById("discount").value) || 0;

    const remaining = total - paid - cashPayment - discount;

    document.getElementById("remaining").value = remaining;
}