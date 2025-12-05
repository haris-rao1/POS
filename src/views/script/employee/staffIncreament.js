const empIdInput = document.getElementById("empId");
const nameInput = document.getElementById("name");
const designationInput = document.getElementById("designation");
const salaryAmountInput = document.getElementById("salaryAmount");
const incrementAmount = document.getElementById("incrementAmount");
function resetFields() {
  nameInput.value = "";
  designationInput.value = "";
  salaryAmountInput.value = "";
  incrementAmount.value = "";
}

async function loadEmployeeDataIfReady() {
  const empId = empIdInput.value.trim();

  if (!empId) {
    resetFields();
    return;
  }

  try {
    const res = await fetch(`/employee/update/get-EmployeeById/${empId}`);
    if (!res.ok) throw new Error("Employee not found");

    const result = await res.json();
    const data = result.data;
    nameInput.value = data.name;
    designationInput.value = data.role;
    salaryAmountInput.value = data.salaryAmount;
    incrementAmount.value = 0;
    renderIncrementHistory(data.incrementHistory || []);
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message || "Failed to fetch employee data",
    });
    resetFields();
  }
}

empIdInput.addEventListener("change", loadEmployeeDataIfReady);


function renderIncrementHistory(history) {
    const container = document.getElementById("incrementHistory");
    if (!history.length) {
      container.innerHTML = `<p class="text-gray-600 text-sm">No increment history found.</p>`;
      return;
    }
  
    const rows = history
      .map(
        (entry, index) => `
        <tr class="text-sm text-gray-700 text-center border-b">
          <td class="py-2">${index + 1}</td>
          <td class="py-2">Rs. ${entry.incrementAmount}</td>
          <td class="py-2">${new Date(entry.incrementDate).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
          })}</td>
        </tr>`
      )
      .join("");
  
    container.innerHTML = `
      <h2 class="text-xl font-semibold text-gray-800 border-b pb-2">Increment History</h2>
        <div class="overflow-x-auto bg-white rounded-xl shadow">
            <table class="min-w-full divide-y divide-gray-200">
           <thead class="bg-blue-100 text-gray-700 text-sm">
            <tr>
              <th class="py-2 px-4">#</th>
              <th class="py-2 px-4">Amount</th>
              <th class="py-2 px-4">Date</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
  }
  

const incrementForm = document.getElementById("incrementForm");


incrementForm.addEventListener("submit", async function (e) {
  e.preventDefault(); // Prevent page reload

  const empId = empIdInput.value.trim();
  if (!empId) {
    Swal.fire({
      icon: "error",
      title: "Missing Data",
      text: "Please enter both Employee ID and Month.",
    });
    return;
  }

  try {
        Swal.fire({
            title:"submitting",
            text:"please wait",
            icon:"info",
            allowOutsideClick:false,
            showConfirmButton:false,
            showCancelButton:false,
            showCloseButton:false,
            showLoaderOnConfirm:true,
        })
    const res = await fetch(`/employee/increment`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        empId:empId,
        incrementAmount:incrementAmount.value,
      }),
    });
    const result = await res.json();

    if (res.ok) {
      Swal.fire({
        icon: "success",
        title: "Increament Added",
        text: result.message || "Increament added successfully.",
      });
      loadEmployeeDataIfReady(); // Reload updated payment info
    } else {
      throw new Error(result.message || "Failed to add increment");
    }
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message || "Something went wrong",
    });
  }
});




