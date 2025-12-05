let statementData = [];

async function loadStatements() {
  const urlParams = new URLSearchParams(window.location.search);
  const bankName = urlParams.get("bankName");

  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;
  const type = document.getElementById("transactionType").value;

  const query = new URLSearchParams({
    bankName,
    from,
    to,
    type,
  });

  try {
    const res = await fetch(`/inventory/bankstatement?${query.toString()}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load bank statement");
    statementData = data.data || [];
    renderStatements(statementData);
  } catch (error) {
    console.error(error);
    Swal.fire("Error", error.message, "error");
  }
}

function renderStatements(statements) {
  const tbody = document.getElementById("statementBody");
  tbody.innerHTML = "";

  if (statements.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center p-4 text-gray-500">No records found</td></tr>`;
    return;
  }

  statements.forEach((s) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="p-2 border">${new Date(s.date).toLocaleDateString()}</td>
      <td class="p-2 border">${s.bankName}</td>
      <td class="p-2 border capitalize">${s.transactionType}</td>
      <td class="p-2 border">${s.amount}</td>
      <td class="p-2 border">${s.balanceAfterTransaction}</td>
      <td class="p-2 border">${s.referenceModel || "-"} - ${s.toBank || s.name || " "}</td>
    `;
    tbody.appendChild(row);
  });
}  

async function downloadPDF() {
  if (statementData.length === 0) {
    Swal.fire("No Data", "Please load statements first.", "info");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Bank Statement Report", 14, 15);

  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;
  if (from || to) doc.text(`Period: ${from || "N/A"} to ${to || "N/A"}`, 14, 25);

  doc.autoTable({
    startY: 35,
    head: [["Date", "Bank Name", "Type", "Amount", "Balance", "Reference"]],
    body: statementData.map((s) => [
      new Date(s.date).toLocaleDateString(),
      s.bankName,
      s.transactionType,
      s.amount,
      s.balanceAfterTransaction,
      s.referenceModel || "-",
    ]),
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [41, 128, 185] },
  });

  doc.save(`BankStatement_${new Date().toISOString().split("T")[0]}.pdf`);
}

window.addEventListener("load", loadStatements);
