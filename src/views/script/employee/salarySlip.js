let employeeData;
const roleOrder = [
  
  "Accountant",
  "Worker",
  "OfficeBoy",
  "SecurityGuard",
  "Cleaner",
  "Driver",
  "Other",
];

document.addEventListener("DOMContentLoaded", async function () {
  const result = await fetch("/employee/salarySlip");
  const data = await result.json();
  displaySlip(data.data);

  employeeData = data.data;
});

function displaySlip(data) {
  const tableBody = document.getElementById("tableBody");
  tableBody.innerHTML = "";
  let srNo = 1;
  let employeedata = data.sort((a, b) => {
    return roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role);
  });
  let totalSalary = 0;
  let totalGrossPay = 0;
  let totalSalaryAmount = 0;
  let totalAdvanceAmount = 0;
  let totalDeductionAmount = 0;
  employeedata.forEach((employee) => {
    const row = document.createElement("tr");
    totalSalary += employee.salaryAmount;
    if(employee.totalDays ==31 || employee.totalDays == 28){
      employee.totalDays=30;
    }


    totalSalaryAmount += (Math.floor(employee.salaryAmount-((employee.salaryAmount/employee.totalDays)*employee.absent))) || 0;

    totalGrossPay += Math.floor(employee.salaryAmount-((employee.salaryAmount/employee.totalDays)*employee.absent) - (employee.advanceAmount / employee.deductionInstallments || 0)) || 0

    totalAdvanceAmount += employee.advanceAmount || 0;
    totalDeductionAmount += (employee.advanceAmount / employee.deductionInstallments || 0);
    row.innerHTML = ` 
            <td class="text-center border-2 border-black rounded-md">${srNo++}</td>
            <td class="text-center border-2 border-black rounded-md">${employee.id}</td>
           
            <td class="text-left border-2 border-black rounded-md">${employee.name}</td>
            <td class="text-center border-2 border-black rounded-md">${employee.role}</td>
            <td class="text-center border-2 border-black rounded-md">${employee.salaryAmount || 0}</td>
            <td class="text-center border-2 border-black rounded-md">${employee.totalDays-employee.absent}</td>
            <td class="text-center border-2 border-black rounded-md">${(Math.floor(employee.salaryAmount-((employee.salaryAmount/employee.totalDays)*employee.absent))) || 0}</td>
            <td class="text-center border-2 border-black rounded-md">${employee.advanceAmount || 0}</td>
            <td class="text-center border-2 border-black rounded-md">${(employee.advanceAmount / employee.deductionInstallments || 0)}</td>
            <td class="text-center border-2 border-black rounded-md">${Math.floor(employee.salaryAmount-((employee.salaryAmount/employee.totalDays)*employee.absent) - (employee.advanceAmount / employee.deductionInstallments || 0)) || 0}</td>
            <td class="text-center border-2 border-black rounded-md">
  ${
    employee?.incrementHistory
      ? `${employee.incrementHistory.incrementAmount} increment in ${
          new Date(employee.incrementHistory.incrementDate)
            .toLocaleString("default", { month: "long" })
        }`
      : ""
  }
</td>
            <td class="text-center border-2  border-black rounded-md"></td>
        `;
    tableBody.appendChild(row);
  });
  let totalRow = document.createElement("tr");
  totalRow.innerHTML = `
            <td colspan="5" class="text-center border-2  border-black font-bold rounded-md">Total</td>
            <td class="text-center border-2  border-black rounded-md">${totalSalary}</td>
            <td class="text-center border-2  border-black rounded-md"></td>
            <td class="text-center border-2  border-black rounded-md">${totalSalaryAmount}</td>
            <td class="text-center border-2  border-black rounded-md">${totalAdvanceAmount}</td>
            <td class="text-center border-2  border-black rounded-md">${totalDeductionAmount}</td>
            <td class="text-center border-2  border-black rounded-md">${totalGrossPay}</td>
            <td class="text-center border-2  border-black rounded-md"></td>
            <td class="text-center border-2  border-black rounded-md"></td>
        `;
  tableBody.insertAdjacentElement("beforeend", totalRow);
}


const now = new Date();
const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1); // 1st day of previous month

document.getElementById("month").innerHTML = previousMonth.toLocaleString(
  "default",
  {
    month: "long",
    year: "numeric",
  }
);

document.getElementById("printButton").addEventListener("click", () => {
  const salarySlip = document.getElementById("printPortion");

  if (!salarySlip || !salarySlip.innerHTML.trim()) {
    alert("No data to print!");
    return;
  }

  const printWindow = window.open("", "_blank", "width=794,height=1123");

  printWindow.document.write(`
      <html>
        <head>
          <title>Salary Slip</title>
          <link rel="stylesheet" href="/output.css">
        </head>
        <body onload="window.print(); window.close();">
          <div >
            ${salarySlip.innerHTML}
          </div>
        </body>
      </html>
    `);

  printWindow.document.close();
});
