let allCustomers = [];

async function loadCustomers() {
  const res = await fetch("/customers/all");
  const data = await res.json();
  allCustomers = data.data;
  filterAndDisplayCustomers();
}

function filterAndDisplayCustomers() {
  const nameFilter = document.getElementById("searchName").value.toLowerCase();
  const contactFilter = document.getElementById("searchContact").value;
  const balanceFilter = document.getElementById("searchBalance").value;

  const filtered = allCustomers.filter((c) => {
    const matchesName = c.customerName.toLowerCase().includes(nameFilter);
    const matchesContact = c.contact1.includes(contactFilter);
    const matchesBalance = balanceFilter === "" || c.balance > balanceFilter;
    return matchesName && matchesContact && matchesBalance;
  });

  const tbody = document.getElementById("customerTableBody");
  tbody.innerHTML = "";
  let balance = 0;
  filtered.forEach((c) => {
    balance = balance + c.balance;
    tbody.innerHTML += `
      <tr class="border-t">
        <td class="p-2 border">${c.customerName}</td>
        <td class="p-2 border">${c.contact1}</td>
        <td class="p-2 border">${c.address || ""}</td>
        <td class="p-2 border">${c.priceGroup || ""}</td>
        <td class="p-2 border text-red-600 font-bold">Rs. ${c.balance}</td>
        <td class="p-2 border text-red-600 font-bold">
        <button onclick="customerStatement('${c.customerName}')" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-400">Statement</button>
       
        </td>
         <td class="p-2 border text-red-600 font-bold">
        <button onclick="deleteCustomer('${c.contact1}')" class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-400">Delete</button>
        </td>
      </tr>
    `;
  });
  document.getElementById("totalBalance").innerText =
    `Total Pending Amount: Rs. ${balance}`;
}

// Form submit
document
  .getElementById("customerForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const customerName = document.getElementById("customerName").value;
    const contact1 = document.getElementById("contact1").value;
    const address = document.getElementById("address").value;
    const priceGroup = document.getElementById("priceGroup").value;
    const balance = document.getElementById("balance").value;
    swal.fire({
      title: "Adding Customer",
      text: "Please wait...",
      icon: "info",
      allowOutsideClick: false,
      didOpen: () => {
        swal.showLoading();
      },
    });
    const res = await fetch("/customers/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName, contact1, address, priceGroup, balance }),
    });

    const data = await res.json();
    if (res.ok) {
      swal.fire({
        title: "Success",
        text: "Customer added successfully!",
        icon: "success",
        button: "OK",
      });
      e.target.reset();
      loadCustomers();
      document.getElementById("customerStatus").innerText = "";
    } else {
      swal.fire({
        title: "Error",
        text: data.message,
        icon: "error",
        button: "OK",
      });
    }
  });

// Search listeners
document
  .getElementById("searchName")
  .addEventListener("input", filterAndDisplayCustomers);
document
  .getElementById("searchContact")
  .addEventListener("input", filterAndDisplayCustomers);
document
  .getElementById("searchBalance")
  .addEventListener("input", filterAndDisplayCustomers);

loadCustomers();

async function searchCustomer(event) {
  const contact1 = event.target.value;

  // Check if 11 digits are entered
  if (contact1.length === 12) {
    try {
      const response = await fetch(
        `/customers/customer/${encodeURIComponent(contact1)}`
      );
      const data = await response.json();
      const statusDiv = document.getElementById("customerStatus");
      const nameInput = document.getElementById("customerName");
      const balanceInput = document.getElementById("balance");
      const priceGroupInput = document.getElementById("priceGroup");
      const addressInput = document.getElementById("address");
      if (response.ok) {
        previousRemainingBalance = data.data.balance;
        priceGroupInput.value = data.data.priceGroup || "";
        addressInput.value = data.data.address || "";
        balanceInput.value = data.data.balance || "";
        // If customer exists, show name and balance
        nameInput.value = data.data.customerName || "";
        statusDiv.innerHTML = `Regular Customer! Pending Balance: <strong>PKR ${data.data.balance}</strong>`;
        statusDiv.classList.remove("text-red-600");
        statusDiv.classList.add("text-green-600");
      } else {
        // If customer is not found, show message
        previousRemainingBalance = 0;
        nameInput.value = ""; // Clear name input
        statusDiv.innerHTML = "New customer. No pending balance.";
        statusDiv.classList.remove("text-green-600");
        statusDiv.classList.add("text-red-600");
      }
    } catch (error) {
      previousRemainingBalance = 0;
      console.error("Error fetching customer:", error);
    }
  }
}

function deleteCustomer(contact1) {
  Swal.fire({
    title: "Are you sure?",
    text: "Once deleted, you will not be able to recover this customer!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response = await fetch(
          `/customers/delete/${encodeURIComponent(contact1)}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          Swal.fire("Deleted!", "Customer has been deleted.", "success");
          loadCustomers();
        } else {
          const data = await response.json();
          Swal.fire("Error", data.message, "error");
        }
      } catch (error) {
        console.error("Error deleting customer:", error);
        Swal.fire(
          "Error",
          "An error occurred while deleting the customer.",
          "error"
        );
      }
    }
  });
}

document.getElementById("downloadPDF").addEventListener("click", function () {
  let table = document.getElementById("viewCustomerTable");
  let tbody = table.querySelector("tbody"); // Get tbody element

  if (!tbody || tbody.rows.length === 0) {
    Swal.fire("Error", "No Data To Export", "error");
    return;
  }

  // Initialize jsPDF
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Add Title
  doc.setFontSize(14);
  doc.text("Customer Dues", 14, 15);

  // AutoTable plugin to export HTML table
  doc.autoTable({
    html: "#viewCustomerTable", // directly parse table
    startY: 25, // position after title
    theme: "grid", // table style (striped, grid, plain)
    headStyles: { fillColor: [22, 160, 133] }, // custom header color
    styles: { fontSize: 10 },

    didParseCell: function (data) {
      // Hide "Delete" column (example: 3rd index)
      if (data.column.index === 5) {
        data.cell.text = '';   // remove text
        data.cell.styles.fillColor = false; // remove background
        data.cell.styles.lineWidth = 0;     // remove border
      }
    }
  });

  // Save the PDF
  doc.save("Customer_Dues.pdf");
});


function customerStatement(customerName) { 
  window.location.href = `/customerStatement?name=${encodeURIComponent(customerName)}`;
}