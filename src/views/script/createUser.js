
const pages = [
    // Main
    { label: "Main Dashboard", route: "/main" },
    
    // Sales
    { label: "Sales", route: "/sales" },
    { label: "Return Sale", route: "/returnSale" },
    { label: "Edit Sales", route: "/editSales" },
    { label: "Sale With Scanner", route: "/saleWithScanner" },
    { label: "Sale Report", route: "/saleReport" },
    
    // Purchase
    { label: "Purchase", route: "/purchase" },
    { label: "Edit Purchase", route: "/editPurchase" },
    { label: "Purchase Report", route: "/purchaseReport" },
    
    // Stock & Inventory
    { label: "Stock", route: "/stock" },
    { label: "Edit Stock", route: "/editStock" },
    { label: "Add Item", route: "/addItem" },
    { label: "Edit Item", route: "/editItem" },
    { label: "Show Items", route: "/showItems" },
    { label: "Print BarCode", route: "/printBarCode" },
    
    // Customers & Vendors
    { label: "Add & View Customers", route: "/addAndViewCustomers" },
    { label: "Customer Statement", route: "/customerStatement" },
    { label: "Add & View Vendors", route: "/addAndViewVendors" },
    { label: "Vendor Statement", route: "/vendorStatement" },
    
    // Accounts & Payment
    { label: "Accounts Details", route: "/accountsDetails" },
    { label: "Bank Statement", route: "/bankStatement" },
    { label: "Payment", route: "/payment" },
    
    // Expenses
    { label: "Add Expense", route: "/expense/addExpense" },
    { label: "View Expenses", route: "/expense/viewExpense" },
    { label: "Expense Categories", route: "/expense/expenseCategoryDetails" },
    
    // Employee
    { label: "Employee List", route: "/employee/employee" },
    { label: "Add Employee", route: "/employee/addEmployee" },
    { label: "Update Employee", route: "/employee/updateEmployee" },
    { label: "Mark Attendance", route: "/employee/markEmployeeAttendence" },
    { label: "Employee Salary", route: "/employee/employeeSalary" },
    { label: "Salary Slip", route: "/employee/salarySlip" },
    { label: "Advance Salary", route: "/employee/advanceSalary" },
    { label: "Staff Increment", route: "/employee/staffIncreament" },
    { label: "Employee More Details", route: "/employee/employeeMoreDetails" },
    
    // Raw Material & Production
    { label: "Add Raw Item", route: "/rawMaterial/addRawItem" },
    { label: "Raw Item Stock", route: "/rawMaterial/rawItemStock" },
    { label: "Production Ticket", route: "/rawMaterial/productionTicket" },
    { label: "Confirm Production", route: "/rawMaterial/confirmProduction" },
    { label: "Target Products", route: "/rawMaterial/targetProducts" },
    { label: "Purchase Report", route: "/rawMaterial/showPurchases" },
    
    // Reports & Settings
    { label: "Reports", route: "/reports" },
    { label: "Notifications", route: "/notifications" },
    { label: "Settings", route: "/settings" },
    { label: "Create User", route: "/createUser" },
  ];
  
   
  const pagesList = document.getElementById("pagesList");

  pages.forEach((page, index) => {
    const checkboxId = `page-${index}`; // unique ID for each checkbox
  
    const div = document.createElement("div");
    div.className = "text-sm";
  
    div.innerHTML = `
    <label class="flex items-center space-x-2 p-2 bg-gray-100 rounded hover:bg-blue-50 transition duration-200">
      <input type="checkbox" name="allowedPages" value="${page.route}" class="text-blue-600 w-4 h-4 rounded border-gray-300 focus:ring-blue-500">
      <span>${page.label}</span>
    </label>
  `;
  
    pagesList.appendChild(div);
  });

  // Handle form submission
  const form = document.getElementById("createUserForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
  
    const formData = new FormData(form);
    const userName = formData.get("userName");
    const password = formData.get("password");
    const role=formData.get("role")
    const allowedPages = formData.getAll("allowedPages");
  
    const resultMsg = document.getElementById("resultMsg");
    try {
      const res = await fetch("/admin/create-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userName, password,role, allowedPages })
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        resultMsg.textContent = `❌ Error: ${data.message}`;
        resultMsg.className = "text-red-600 mt-4";
      } else {
        setTimeout(() => {
          resultMsg.textContent = "✅ User created successfully!";
        }, 5000);
          resultMsg.textContent = "";
        resultMsg.className = "text-green-600 mt-4";
        form.reset();
      }
    } catch (err) {
      resultMsg.textContent = "❌ Failed to connect to server.";
      resultMsg.className = "text-red-600 mt-4";
    }
  });



  document.getElementById("pageSearch").addEventListener("input", function () {
    const search = this.value.toLowerCase();
    const labels = pagesList.querySelectorAll("label");
  
    labels.forEach((label) => {
      const div = label.closest("div");
      const text = label.textContent.toLowerCase();
      div.style.display = text.includes(search) ? "flex" : "none";
    });
  });