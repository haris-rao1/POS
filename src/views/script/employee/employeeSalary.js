const empIdInput = document.getElementById("empId");
const monthInput = document.getElementById("monthInput");
const nameInput = document.getElementById("name");
const salaryAmountInput = document.getElementById("salaryAmount");
const amountInput = document.getElementById("amount");
const deductionAmountInput = document.getElementById("deductionAmount");
function resetFields() {
  nameInput.value = "";
  salaryAmountInput.value = "";
  amountInput.value = "";
  deductionAmountInput.value = "";
}

async function loadEmployeeDataIfReady() {
  const empId = empIdInput.value.trim();
  const month = monthInput.value.trim();

  if (!empId || !month) {
    resetFields();
    return;
  }

  try {
    const res = await fetch(`/employee/update/get-EmployeeById/${empId}`);
    if (!res.ok) throw new Error("Employee not found");

    const result = await res.json();
    const data = result.data;
    nameInput.value = data.name;
    salaryAmountInput.value = data.salaryAmount;
    amountInput.value =  data.salaryAmount - ((data.salaryAmount/30)*data.absent);
    deductionAmountInput.value = 0;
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
monthInput.addEventListener("change", loadEmployeeDataIfReady);




const attendanceForm = document.getElementById("attendanceForm");


attendanceForm.addEventListener("submit", async function (e) {
  e.preventDefault(); // Prevent page reload

  const empId = empIdInput.value.trim();
  const month = monthInput.value.trim();

  if (!empId || !month) {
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
    const res = await fetch(`/employee/pay-Salary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: parseInt(empId),
        month,
        amount:amountInput.value,
        deductionAmount:deductionAmountInput.value,
      }),
    });
    const result = await res.json();

    if (res.ok) {
      Swal.fire({
        icon: "success",
        title: "Salary Paid",
        text: result.message || "Salary  paid successfully.",
      });
      loadEmployeeDataIfReady(); // Reload updated payment info
    } else {
      throw new Error(result.message || "Failed to mark salary as paid");
    }
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: err.message || "Something went wrong",
    });
  }
});