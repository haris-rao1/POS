// Get customer name from URL
const urlParams = new URLSearchParams(window.location.search);
const customerName = urlParams.get("name");

if (!customerName) {
  Swal.fire({
    title: "Error",
    text: "Customer name not provided",
    icon: "error",
  }).then(() => {
    window.location.href = "/addAndViewCustomers";
  });
}

// Set default date range (last 30 days)
const today = new Date();
const thirtyDaysAgo = new Date(today);
thirtyDaysAgo.setDate(today.getDate() - 30);

document.getElementById("fromDate").value = thirtyDaysAgo.toISOString().split("T")[0];
document.getElementById("toDate").value = today.toISOString().split("T")[0];

// Fetch statements on page load
fetchStatements();

async function fetchStatements() {
  const fromDate = document.getElementById("fromDate").value;
  const toDate = document.getElementById("toDate").value;

  let url = `/customers/statement/${encodeURIComponent(customerName)}`;
  if (fromDate && toDate) {
    url += `?from=${fromDate}&to=${toDate}`;
  }

  try {
    Swal.fire({
      title: "Loading",
      text: "Fetching statements...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch(url);
    const data = await response.json();

    Swal.close();

    if (!response.ok) {
      Swal.fire("Error", data.message || "Failed to fetch statements", "error");
      return;
    }

    const { statements, customer,totalSales } = data.data;

    // Update customer info
    document.getElementById("customerInfo").textContent = `Customer: ${customerName}`;
    if (customer) {
      document.getElementById("customerBalance").textContent = `Rs. ${customer.balance || 0}`;
    }

    // Display statements
    displayStatements(statements,totalSales);
  } catch (error) {
    Swal.close();
    console.error("Error fetching statements:", error);
    Swal.fire("Error", "Failed to fetch statements", "error");
  }
}

function displayStatements(statements,totalSales) {
  const tbody = document.getElementById("statementTableBody");
  const noDataDiv = document.getElementById("noData");
  const table = document.getElementById("statementTable");

  if (!statements || statements.length === 0) {
    tbody.innerHTML = "";
    table.classList.add("hidden");
    noDataDiv.classList.remove("hidden");
    updateSummary(0, 0, 0);
    return;
  }

  table.classList.remove("hidden");
  noDataDiv.classList.add("hidden");

  let totalDeposits = 0;
  tbody.innerHTML = statements
    .map((s) => {
      const date = new Date(s.date).toLocaleDateString("en-PK", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const isDeposit = s.transactionType === "deposit" || s.transactionType === "income";
      const typeClass = isDeposit ? "text-green-600" : "text-red-600";
      const typeLabel = formatTransactionType(s.transactionType);

      if (isDeposit) {
        totalDeposits += s.amount;
      }

      return `
        <tr class="border-t hover:bg-gray-50">
          <td class="p-3 border">${date}</td>
          <td class="p-3 border ${typeClass} font-medium">${typeLabel}</td>
          <td class="p-3 border font-semibold ${typeClass}">Rs. ${s.amount}</td>
          <td class="p-3 border">Rs. ${s.balanceAfterTransaction}</td>
          <td class="p-3 border">${s.bankName || "-"}</td>
        </tr>
      `;
    })
    .join("");

  updateSummary(totalDeposits, totalSales, statements.length);
}

function formatTransactionType(type) {
  const types = {
    deposit: "Payment Received",
    withdrawal: "Sale",
    income: "Payment Received",
    expense: "Sale",
    "transfer-in": "Transfer In",
    "transfer-out": "Transfer Out",
    purchaseRefund: "Purchase Refund",
    saleRefund: "Sale Refund",
  };
  return types[type] || type;
}

function updateSummary(deposits, totalSales, count) {
  document.getElementById("totalDeposits").textContent = `Rs. ${deposits}`;
  document.getElementById("totalSales").textContent = `Rs. ${totalSales}`;
  document.getElementById("totalTransactions").textContent = count;
}

// PDF Download
document.getElementById("downloadPDF").addEventListener("click", function () {
  const table = document.getElementById("statementTable");
  const tbody = table.querySelector("tbody");

  if (!tbody || tbody.rows.length === 0) {
    Swal.fire("Error", "No Data To Export", "error");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Add Title
  doc.setFontSize(16);
  doc.text(`Customer Statement - ${customerName}`, 14, 15);

  // Add date range
  const fromDate = document.getElementById("fromDate").value;
  const toDate = document.getElementById("toDate").value;
  doc.setFontSize(10);
  doc.text(`Period: ${fromDate} to ${toDate}`, 14, 22);

  // Add balance info
  const balance = document.getElementById("customerBalance").textContent;
  doc.text(`Current Balance: ${balance}`, 14, 28);

  // AutoTable
  doc.autoTable({
    html: "#statementTable",
    startY: 35,
    theme: "grid",
    headStyles: { fillColor: [22, 160, 133] },
    styles: { fontSize: 9 },
  });

  // Add summary at the bottom
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.text(`Total Received: ${document.getElementById("totalDeposits").textContent}`, 14, finalY);
  doc.text(`Total Sales: ${document.getElementById("totalWithdrawals").textContent}`, 14, finalY + 6);
  doc.text(`Total Transactions: ${document.getElementById("totalTransactions").textContent}`, 14, finalY + 12);

  // Save PDF
  doc.save(`Customer_Statement_${customerName}.pdf`);
});
