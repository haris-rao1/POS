let currentFilter = "all";
let salesMap = {};
document
  .getElementById("generateReport")
  .addEventListener("click", async function () {
    const reportType = document.getElementById("reportType").value;
    const fromDate = document.getElementById("fromDate").value;
    const toDate = document.getElementById("toDate").value;
    const contact1 = document.getElementById("contact1").value;
    const personName = document.getElementById("personName").value;
    const productName = document.getElementById("productName").value;
    const encodedProductName = encodeURIComponent(productName);

    let apiUrl = `/inventory/reports?type=${reportType}`;

    if (fromDate) apiUrl += `&fromDate=${fromDate}`;
    if (toDate) apiUrl += `&toDate=${toDate}`;
    if (contact1) apiUrl += `&contact1=${contact1}`;
    if (productName) apiUrl += `&productName=${encodedProductName}`;
    if (personName) apiUrl += `&personName=${encodeURIComponent(personName)}`;
    // Add isPaid filter only if it's not "all"
    if (currentFilter === "paid") apiUrl += `&isPaid=true`;
    if (currentFilter === "unpaid") apiUrl += `&isPaid=false`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();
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
        <td class="border px-4 py-2">${item.purchaseInvoiceNumber}</td>
        <td class="border px-4 py-2">${item.supplierName}</td>
        <td class="border px-4 py-2">${new Date(item.dateOfPurchase).toISOString().split("T")[0]}</td>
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

function renderSalesTable(data) {
  const viewTable = document.getElementById("viewTable");

  // Ensure the table has the correct structure
  viewTable.innerHTML = `
    <thead>
      <tr class="bg-gray-100">
        <th class="border px-4 py-2">Invoice Number</th>
        <th class="border px-4 py-2">Date</th>
        <th class="border px-4 py-2">Customer Name</th>
        <th class="border px-4 py-2">Contact No</th>
        <th class="border px-4 py-2">Fully Paid</th>
        <th class="border px-4 py-2">Sold Items</th>
        <th class="border px-4 py-2">Total Amount</th>
        <th class="border px-4 py-2">Paid Amount</th>
        <th class="border px-4 py-2">Remarks</th>
        <th class="border px-4 py-2">Edit</th>
        <th class="border px-4 py-2">Whatsapp</th>
        <th class="border px-4 py-2">Delete</th>
        <th class="border px-4 py-2">Print</th>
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
        <td colspan="9" class="text-center p-4">No data found</td>
      </tr>`;
    tableFooter.innerHTML = ""; // Clear footer if no data
    return;
  }

  let totalAmount = 0;
  let totalPaid = 0;

  data.forEach((item) => {
    salesMap[item.invoiceNumber] = item;
    totalAmount += item.totalAmount || 0;
    totalPaid += item.paidAmount || 0;
    const row = `
      <tr>
        <td class="border px-4 py-2">${item.invoiceNumber}</td>
        <td class="border px-4 py-2">${new Date(item.dateOfSale).toISOString().split("T")[0]}</td>
        <td class="border px-4 py-2">${item.customerName}</td>
        <td class="border px-4 py-2">${item.contact1}</td>
        <td class="border px-4 py-2">${item.isPaid ? "Yes" : "No"}</td>
        <td class="border px-4 py-2">${item.soldProducts.length}</td>
        <td class="border px-4 py-2">${item.totalAmount.toFixed(1)}</td>
        <td class="border px-4 py-2">${item.paidAmount.toFixed(1)}</td>
        <td class="border px-4 py-2">${item.remarks || ""}</td>
        <td class="border px-4 py-2">
          <img src="/edit.svg" class="cursor-pointer hover:opacity-75 transition" onclick="editSales('${item.invoiceNumber}')">
        </td>
        <td class="border px-4 py-2">
          <img src="/whatsapp.svg" class="cursor-pointer hover:opacity-75 transition" onclick="whatsappSales(${item.invoiceNumber})">
        </td>
        <td class="border px-4 py-2">
          <img src="/delete.svg" class="cursor-pointer hover:opacity-75 transition" onclick="deleteSale('${item.invoiceNumber}')">
        </td>
        <td class="border px-4 py-2">
          <img src="/print.svg" class="cursor-pointer hover:opacity-75 transition" onclick="printSales('${item.invoiceNumber}')">
        </td>
      </tr>`;

    tableBody.insertAdjacentHTML("beforeend", row);
  });

  const pendingAmount = totalAmount - totalPaid;

  const summaryRow = `
    <tr>
      <td colspan="6" class="border px-4 py-2 text-right">Total:</td>
      <td class="border px-4 py-2">${totalAmount.toFixed(1)}</td>
      <td class="border px-4 py-2">${totalPaid.toFixed(1)}</td>
      <td class="border px-4 py-2 text-left">Pending: ${pendingAmount.toFixed(1)}</td>
    </tr>`;

  tableFooter.innerHTML = summaryRow;
}

function renderSalesTableforSpecficNameType(data) {
  const viewTable = document.getElementById("viewTable");
  // Ensure the table has the correct structure
  viewTable.innerHTML = `
    <thead>
      <tr class="bg-gray-100">
      <th class="border px-4 py-2">Invoice Number</th>
      <th class="border px-4 py-2">Product Name</th>
        <th class="border px-4 py-2">Date</th>
        <th class="border px-4 py-2">Customer Name</th>
        <th class="border px-4 py-2">Contact No</th>
        <th class="border px-4 py-2">Unit Sale</th>
        <th class="border px-4 py-2">Total Price</th>
        <th class="border px-4 py-2">Discount Amount</th>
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
        <td colspan="9" class="text-center p-4">No data found</td>
      </tr>`;
    tableFooter.innerHTML = ""; // Clear footer if no data
    return;
  }

  let totalsolditems = 0;
  let totalSalePrice = 0;
  data.forEach((item) => {
    totalsolditems += item.totalSaleSubQuantity || 0;
    totalSalePrice += item.totalPrice || 0;
    conversionRate = item.conversionRate || 1;
    // Create a row for each item
    const row = `
      <tr>
        <td class="border px-4 py-2">${item.invoiceNumber}</td>
        <td class="border px-4 py-2">${item.productName}</td>
        <td class="border px-4 py-2">${new Date(item.dateOfSale).toISOString().split("T")[0]}</td>
        <td class="border px-4 py-2">${item.customerName}</td>
        <td class="border px-4 py-2">${item.contact1}</td>
        <td class="border px-4 py-2">${item.totalSaleSubQuantity / item.conversionRate || ""} ${item.primaryUnit || ""}</td>
        <td class="border px-4 py-2">${item.totalPrice}</td>
        <td class="border px-4 py-2">${(item.discountPerUnit / item.conversionRate) * item.totalSaleSubQuantity || 0}</td>
      </tr>`;
    tableBody.insertAdjacentHTML("beforeend", row);
  });
  // summaryRow
  const summaryRow = `
    <tr>
      <td colspan="5" class="border px-4 py-2 text-right">Total:</td>
      <td class="border px-4 py-2">${totalsolditems / data[0].conversionRate} ${data[0].primaryUnit}</td>
      <td class="border px-4 py-2">${totalSalePrice}</td>
      <td class="border px-4 py-2"></td>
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
 
function editSales(invoiceNumber) {
  window.location.href = `/editSales?purchaseInvoiceNumber=${encodeURIComponent(invoiceNumber)}`;
}

function deleteSale(invoiceNumber) {
  confirmation = confirm("Are you sure you want to delete this purchase?");
  if (!confirmation) return;
  fetch(`/inventory/deleteSale?invoiceNumber=${invoiceNumber}`, {
    method: "DELETE",
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to delete sale");
      }
      return response.json();
    })
    .then((data) => {
      alert(data.message || "Sale deleted successfully!");
      // Optionally refresh or remove the deleted row from the table
      location.reload();
    })
    .catch((error) => {
      console.error("❌ Error deleting sale:", error);
      alert("Error deleting sale. Please try again.");
    });
}


function deletePurchase(id) {
  confirmation = confirm("Are you sure you want to delete this purchase?");
  if (!confirmation) return;
  fetch(`/inventory/deletePurchase/${id}`, {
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

    
function printSales(invoiceNumber) {
  if (invoiceNumber) {
    fetch(`/inventory/getSale?invoiceNumber=${invoiceNumber}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          Swal.fire("Error", data.message || "Error", "error");
          return;
        } else {
          if (printStatus == "english") {
          printVoucher(data.data);
        }
        else{
          printUrduVoucher(data.data);
        }
      }
      })
      .catch((error) => {
        console.error("Error fetching sale data:", error);
        Swal.fire(
          "Error",
          "An error occurred while fetching sale data",
          "error"
        );
      });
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
          <p class="left">Total Bill: Rs ${data.totalAmount.toFixed(1)}</p>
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
          <p class="center">0311645235 - پاکپتن</p>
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
          <p class="right">کل بل: روپے ${data.totalAmount.toFixed(1)}</p>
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


function whatsappSales(invoiceNumber) {
  const invoice = salesMap[invoiceNumber];
  console.log(invoice)
  if (!invoice || !invoice.contact1) {
    alert("No contact number found for this invoice");
    return;
  }

  
  const rawPhone = String(invoice.contact1).replace(/[^0-9]/g, "");
  const phone = rawPhone.startsWith("0") ? "+92" + rawPhone.slice(1) : rawPhone;

  const message = `
Hello ${invoice.customerName || "Customer"},

🧾 *Invoice Details*
-------------------------
📌 Invoice No: ${invoice.invoiceNumber}
📅 Date: ${invoice.dateOfSale ? new Date(invoice.dateOfSale).toLocaleDateString() : ""}
items:
${invoice.soldProducts
  .map((item => `- ${formatQuantity(item.totalSubQuantity, item.conversionRate, item.primaryUnit, item.secondaryUnit)} x ${(item.salePriceSubUnit * item.conversionRate).toFixed(0)} per ${item.primaryUnit} = ${item.totalPrice.toFixed(0)}`))
  .join("\n")}
-------------------------
💰 Total Amount: ${invoice.totalAmount}
💵 Paid Amount: ${invoice.paidAmount}
💸 Discount: ${invoice.discount}
✅ Status: ${invoice.isPaid ? "Paid" : "Unpaid"}
-------------------------
Thank you for your purchase!
Powered by Softlogic Lab 03226462257.
`;

  const encodedMessage = encodeURIComponent(message);
  const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodedMessage}`;
  window.open(url, "_blank");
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
    <h2 class="text-2xl font-bold mb-6 text-gray-800 border-b pb-3 flex items-center">
      <i class="fas fa-receipt text-blue-500 mr-3"></i>Purchase Details
    </h2>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-blue-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-file-invoice text-blue-400 mr-2"></i>Invoice #</p>
        <p class="text-lg font-semibold text-gray-800">${item.purchaseInvoiceNumber}</p>
      </div>
      
      <div class="bg-blue-50 p-4 rounded-lg">
        <p class="text-sm font-medium text-gray-500 mb-1 flex items-center"><i class="fas fa-calendar text-blue-400 mr-2"></i>Date of Purchase</p>
        <p class="text-lg font-semibold text-gray-800">${new Date(item.dateOfPurchase).toLocaleDateString()}</p>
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
            <td class="py-3 px-4 text-sm text-gray-700">${it.quantity} </td>
            <td class="py-3 px-4 text-sm text-gray-700">${it.itemAmount}</td>
          </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
     <h3 class="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
      <i class="fas fa-boxes text-blue-500 mr-2"></i>Payment History
    </h3>
    <div class="overflow-hidden rounded-lg shadow-md border border-gray-200">
      <table class="w-full">
        <thead class="bg-gray-100">
          <tr>
            <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">Bank Name</th>
            <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">Date</th>
            <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          ${item.paymentMethod
            .map(
              (it, index) => `
          <tr class="${index % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50 transition-colors">
            <td class="py-3 px-4 text-sm font-medium text-gray-800">${it.bankName}</td>
            <td class="py-3 px-4 text-sm text-gray-700">${new Date(it.date).toLocaleDateString()}</td>
            <td class="py-3 px-4 text-sm text-gray-700">${it.totalAmount}</td>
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
    overlay
      .querySelector(".bg-white")
      .classList.remove("scale-95", "opacity-0");
    overlay
      .querySelector(".bg-white")
      .classList.add("scale-100", "opacity-100");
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