document.addEventListener("DOMContentLoaded",()=>{
    const params=new URLSearchParams(window.location.search)
    const empId=params.get("id")  
    if(empId) loadEmployeeDataIfReady(empId)
})
async function loadEmployeeDataIfReady(empId) {
  if (!empId) {
    return;
  }

  try {
    const res = await fetch(`/employee/update/get-EmployeeById/${empId}`);
    if (!res.ok) throw new Error("Employee not found");

    const result = await res.json();
    const data = result.data;
    renderIncrementHistory(data.incrementHistory || []);
    renderAdvanceHistory(data.advanceHistory || []);
    renderPaymentHistory(data.payments || []);
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message || "Failed to fetch employee data",
    });
  }
}


function renderIncrementHistory(history) {
    const container = document.getElementById("incrementHistory");
  
    if (!history.length) {
      container.innerHTML = `<h3 class="text-lg font-semibold mt-4 text-gray-800">Increment History</h3><p class="text-sm text-gray-600">No increments yet.</p>`;
      return;
    }
  
    const rows = history.map((item, index) => `
      <tr class="text-center text-sm border-b">
        <td class="py-1 px-2">${index + 1}</td>
        <td class="py-1 px-2">Rs. ${item.incrementAmount}</td>
        <td class="py-1 px-2">${new Date(item.incrementDate).toLocaleDateString()}</td>
      </tr>
    `).join("");
  
    container.innerHTML = `
      <h3 class="text-lg font-semibold mt-4 text-gray-800">Increment History</h3>
      <table class="w-full mt-2 bg-white border rounded shadow-sm">
        <thead class="bg-blue-100">
          <tr class="text-sm">
            <th class="py-1 px-2">#</th>
            <th class="py-1 px-2">Amount</th>
            <th class="py-1 px-2">Date</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  
  function renderAdvanceHistory(history) {
    const container = document.getElementById("advanceHistory");
  
    if (!history.length) {
      container.innerHTML = `<h3 class="text-lg font-semibold mt-4 text-gray-800">Advance History</h3><p class="text-sm text-gray-600">No advance taken yet.</p>`;
      return;
    }
  
    const rows = history.map((item, index) => `
      <tr class="text-center text-sm border-b">
        <td class="py-1 px-2">${index + 1}</td>
        <td class="py-1 px-2">Rs. ${item.advanceAmount}</td>
        <td class="py-1 px-2">${new Date(item.date).toLocaleDateString()}</td>
      </tr>
    `).join("");
  
    container.innerHTML = `
      <h3 class="text-lg font-semibold mt-4 text-gray-800">Advance History</h3>
      <table class="w-full mt-2 bg-white border rounded shadow-sm">
        <thead class="bg-yellow-100">
          <tr class="text-sm">
            <th class="py-1 px-2">#</th>
            <th class="py-1 px-2">Amount</th>
            <th class="py-1 px-2">Date</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function renderPaymentHistory(payments) {
    const container = document.getElementById("paymentHistory");
  
    if (!payments.length) {
      container.innerHTML = `<h3 class="text-lg font-semibold mt-4 text-gray-800">Payment History</h3><p class="text-sm text-gray-600">No payments yet.</p>`;
      return;
    }
  
    const rows = payments.map((item, index) => `
      <tr class="text-center text-sm border-b">
        <td class="py-1 px-2">${index + 1}</td>
        <td class="py-1 px-2">${item.month}</td>
        <td class="py-1 px-2">Rs. ${item.amount}</td>
        <td class="py-1 px-2">${item.deductionAmount || 0}</td>
        <td class="py-1 px-2">${item.paymentDate ? new Date(item.paymentDate).toLocaleDateString() : "-"}</td>
      </tr>
    `).join("");
  
    container.innerHTML = `
      <h3 class="text-lg font-semibold mt-4 text-gray-800">Payment History</h3>
      <table class="w-full mt-2 bg-white border rounded shadow-sm">
        <thead class="bg-green-100">
          <tr class="text-sm">
            <th class="py-1 px-2">#</th>
            <th class="py-1 px-2">Month</th>
            <th class="py-1 px-2">Paid</th>
            <th class="py-1 px-2">Deduction</th>
            <th class="py-1 px-2">Date</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }
  