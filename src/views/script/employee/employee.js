const roleOrder = [
  "Accountant",
  "Worker",
  "OfficeBoy",
  "SecurityGuard",
  "Cleaner",
  "Driver",
  "Other"
];

// Global variable to store all employee data
let allEmployeeData = [];

async function loadEmployees() {
  const response = await fetch("/employee/allEmployee");
  const employees = await response.json();
  allEmployeeData = await employees.data;
  
  // Sort by role order
  allEmployeeData.sort((a, b) => {
    return roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role);
  });
  
  displayEmployees(allEmployeeData);
}

function displayEmployees(employeeData) {
  const employeeList = document.getElementById("employee-list");
  employeeList.innerHTML = "";
  
  let sr = 1;
  employeeData && employeeData.forEach((employee) => {
    const row = `<tr class="text-sm">
      <td class="border text-center border-black px-1 py-1">${sr++}</td>
      <td class="px-1 py-1 border border-black print:hidden  text-sm  gap-2">
           <select class="px-2 py-1 border rounded-md text-xs" onchange="handleAction(this.value)">
  <option value="">Select Option</option>
  <option value="/employee/updateEmployee?id=${employee.id}">Update Employee</option>
  <option value="/employee/employeeMoreDetails?id=${employee.id}">More Details</option>
</select>
      </td>
      <td class="border text-center border-black px-1 py-1">${employee.id}</td>
      <td class="border text-center border-black px-1 py-1">${employee.name}</td>
      <td class="border text-center border-black px-1 py-1">${employee.fatherName}</td>
      <td class="border text-center border-black px-1 py-1">${employee.qualification}</td>
      <td class="border text-center border-black px-1 py-1">${employee.gender}</td>
      <td class="border text-center border-black px-1 py-1">${employee.cnic || ""}</td>
      <td class="border text-center border-black px-1 py-1">${employee.role}</td>
      <td class="border text-center border-black px-1 py-1">${employee.contact1 ||""}</td>
      <td class="border text-center border-black px-1 py-1">${employee.address||""}</td>
      <td class="border text-center border-black px-1 py-1">${new Date(employee.dateOfJoining).toLocaleDateString()}</td>
      <td class="border text-center border-black px-1 py-1">${employee.dateOfRelieving?new Date(employee.dateOfRelieving).toLocaleDateString() : ""}</td>
      <td class="border text-center border-black px-1 py-1">${employee.salaryAmount} </td>
      <td class="border text-center border-black px-1 py-1">${employee.advanceAmount} </td>
     
    </tr>`;
    employeeList.innerHTML += row;
  });
}

// Filter functions
function filterActiveEmployees() {
  const activeEmployees = allEmployeeData.filter(employee => !employee.dateOfRelieving);
  displayEmployees(activeEmployees);
  updateButtonStates('active');
}

function filterInactiveEmployees() {
  const inactiveEmployees = allEmployeeData.filter(employee => employee.dateOfRelieving);
  displayEmployees(inactiveEmployees);
  updateButtonStates('inactive');
}

function showAllEmployees() {
  displayEmployees(allEmployeeData);
  updateButtonStates('all');
}

function updateButtonStates(activeFilter) {
  // Reset all buttons
  document.getElementById('show-all').className = 'bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg shadow transition-colors';
  document.getElementById('show-active').className = 'bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg shadow transition-colors';
  document.getElementById('show-inactive').className = 'bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg shadow transition-colors';
  
  // Highlight active button
  switch(activeFilter) {
    case 'all':
      document.getElementById('show-all').className = 'bg-gray-800 hover:bg-gray-900 text-white font-medium py-2 px-4 rounded-lg shadow transition-colors';
      break;
    case 'active':
      document.getElementById('show-active').className = 'bg-green-800 hover:bg-green-900 text-white font-medium py-2 px-4 rounded-lg shadow transition-colors';
      break;
    case 'inactive':
      document.getElementById('show-inactive').className = 'bg-red-800 hover:bg-red-900 text-white font-medium py-2 px-4 rounded-lg shadow transition-colors';
      break;
  }
}

document.getElementById("add-employee").addEventListener("click",()=>{
  window.location.href = `/employee/addEmployee`;
})

// Add event listeners for filter buttons
document.addEventListener('DOMContentLoaded', function() {
  // Check if buttons exist before adding listeners
  const showAllBtn = document.getElementById('show-all');
  const showActiveBtn = document.getElementById('show-active');
  const showInactiveBtn = document.getElementById('show-inactive');
  
  if (showAllBtn) {
    showAllBtn.addEventListener("click", showAllEmployees);
  }
  if (showActiveBtn) {
    showActiveBtn.addEventListener("click", filterActiveEmployees);
  }
  if (showInactiveBtn) {
    showInactiveBtn.addEventListener("click", filterInactiveEmployees);
  }
});

function handleAction(url) {
  if (url) {
    window.location.href = url;
  }
}

window.onload = loadEmployees;

document.getElementById("printButton").addEventListener("click", () => {
  let tableHTML = document.getElementById("tableHtml").innerHTML;
  const printWindow = window.open("", "", "width=900,height=600");
  printWindow.document.write(`
    <html>
      <head>
        <title>Employee Report</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style> 
          body { font-family: sans-serif; padding: 20px; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: center; }
          th { background-color: #f0f4f8; }
         
        </style>
      </head>
      <body>
        <div>
          <img id="printLogo" src="/futureschoollogo.png?cb=${Date.now()}" alt="logo" style="width: 220px; height: 100px;">
          </div>
          <h2 style="text-align:center; margin-bottom: 20px;">Employee Report ${new Date(Date.now()).toLocaleDateString()}</h2>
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