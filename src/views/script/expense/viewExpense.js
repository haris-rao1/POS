document.getElementById('generateReport').addEventListener('click', async () => {
    const expenseCategory = document.getElementById('expenseCategory').value.trim();
    const subCategory = document.getElementById('subCategory').value.trim();
    const fromDate = document.getElementById('fromDate').value;
    const toDate   = document.getElementById('toDate').value;
  
    let apiUrl = '/expenses/show';
    const params = new URLSearchParams();
    if (expenseCategory) params.append('expenseCategory', expenseCategory);
    if (subCategory) params.append('subCategory', subCategory);
    if (fromDate)        params.append('fromDate', fromDate);
    if (toDate)          params.append('toDate', toDate);
    if (params.toString()) apiUrl += `?${params}`;
  
    try {
      const res  = await fetch(apiUrl);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Something went wrong');
      renderExpenseTable(json.data.expenses);
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
    }
  });
  
  // --- Render Table ---
  function renderExpenseTable(expenses) {
    const tbody            = document.getElementById('expenseTableData');
    const totalEl          = document.getElementById('totalExpenses');
    if (!tbody || !totalEl) return;
  
    if (expenses.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center p-4">No records found</td>
        </tr>`;
      totalEl.textContent = 'Rs 0';
      return;
    }
  
    let total = 0;
    let sr=1;
    const rowsHtml = expenses.map(exp => {
      const id       = exp._id || exp.id;
      const date     = new Date(exp.date).toLocaleDateString();
      const category = exp.expenseCategory || '-';
      const subCategory =exp.subCategory || "-";
      const amount   = parseFloat(exp.amount) || 0;
      const desc     = exp.description || '-';
  
      total += amount;
      return `
        <tr id="row-${id}">
          <td class="border p-2">${sr++}</td>
          <td class="border p-2">${date}</td>
          <td class="border p-2">${category}</td>
          <td class="border p-2">${subCategory}</td>
          <td class="border p-2">${amount}</td>
          <td class="border p-2">${desc}</td>
          <td class="border print:hidden px-4 py-2">
            <img
              src="/delete.svg"
              alt="Delete"
              class="cursor-pointer hover:opacity-75 transition"
              onclick="deleteExpense('${id}')"
            />
          </td>
        </tr>`;
    }).join('');
  
    tbody.innerHTML = rowsHtml;
    totalEl.textContent = `Rs ${total}`;
  }
  
  // --- Delete Function ---
  async function deleteExpense(id) {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text:  'This action cannot be undone!',
      icon:  'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor:  '#3085d6',
      confirmButtonText:  'Yes, delete it!'
    });
  
    if (!result.isConfirmed) return;
  
    try {
      const res  = await fetch('/expenses/delete', {
        method:  'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ id })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Delete failed');
  
      Swal.fire('Deleted!', json.message, 'success');
  
      const row = document.getElementById(`row-${id}`);
      if (row) row.remove();
  
      recalculateTotal();
    } catch (err) {
      Swal.fire('Error!', err.message, 'error');
    }
  }
  
  // --- Recalculate Total After Deletion ---
  function recalculateTotal() {
    const rows = document.querySelectorAll('#expenseTableData tr');
    let total = 0;
  
    rows.forEach(row => {
      const amountCell = row.children[2]; // 0=date,1=category,2=amount
      if (amountCell) {
        total += parseFloat(amountCell.textContent) || 0;
      }
    });
  
    document.getElementById('totalExpenses').textContent = `Rs ${total.toFixed(2)}`;
  }

  // excel download button
document.getElementById("downloadExcel").addEventListener("click", function () {
  let table = document.getElementById("expenseTable"); // Get the table element
  let tbody = table.querySelector("tbody"); // Get tbody element
  
  if (!tbody || tbody.rows.length === 0) {
    Swal.fire('Error','No Data To Export', 'error');
    return;
  } 

  let ws = XLSX.utils.table_to_sheet(table); // Convert table to worksheet
  let wb = XLSX.utils.book_new(); // Create a new workbook
  XLSX.utils.book_append_sheet(wb, ws, "Expense Report"); // Append worksheet to workbook

  // Trigger the download
  XLSX.writeFile(wb, "Expense Report.xlsx");
});

document.getElementById("printButton").addEventListener("click", () => {
  let tableHTML = document.getElementById("tableHtml").innerHTML;
  const printWindow = window.open("", "", "width=900,height=600");
  printWindow.document.write(`
    <html>
      <head>
        <title>Expense Report</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { font-family: sans-serif; padding: 20px; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: center; }
          th { background-color: #f0f4f8; }
        </style>
      </head>
      <body>
        <div >
          <img id="printLogo" src="/futureschoollogo.png?cb=${Date.now()}" alt="logo" style="width: 220px; height: 100px;">
          </div>
          <h2 style="text-align:center; margin-bottom: 20px;">Expense Report ${new Date(Date.now()).toLocaleDateString()}</h2>
        ${tableHTML}
        <script>
          document.getElementById('printLogo').onload = function() {
            window.print();
            window.close();
          };
        <\/script>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
});



document.addEventListener("DOMContentLoaded", updateDate)
function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); 
  let today = now.toISOString().split("T")[0];
  document.getElementById("fromDate").value = today;
  document.getElementById("toDate").value = today; 
}; 