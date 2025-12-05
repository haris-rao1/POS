let allVendors = [];

async function loadVendors() {
  const res = await fetch("/vendors/all");
  const data = await res.json();
  allVendors = data.data;
  filterAndDisplayVendors();
}

function filterAndDisplayVendors() {
  const nameFilter = document.getElementById("searchName").value.toLowerCase();
  const contactFilter = document.getElementById("searchContact").value;
  const balanceFilter = document.getElementById("searchBalance").value;

  const filtered = allVendors.filter((c) => {
    const matchesName = c.vendorName.toLowerCase().includes(nameFilter);
    const matchesContact = c.contact1.includes(contactFilter);
    const matchesBalance = balanceFilter === "" || c.balance > balanceFilter;
    return matchesName && matchesContact && matchesBalance;
  });

  const tbody = document.getElementById("vendorTableBody");
  tbody.innerHTML = "";
  let balance = 0;
  filtered.forEach((c) => {
    balance = balance + c.balance;
    tbody.innerHTML += `
      <tr class="border-t">
        <td class="p-2 border">${c.vendorName}</td>
        <td class="p-2 border">${c.contact1}</td>
        <td class="p-2 border">${c.address || ""}</td>
        <td class="p-2 border text-red-600 font-bold">Rs. ${c.balance}</td>
        <td class="p-2 border">
        <button onclick="vendorStatement('${c.vendorName}')" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-400">Statement</button>
        </td>
        <td class="p-2 border text-red-600 font-bold flex justify-center print:hidden">
        <button onclick="deleteVendor('${c.contact1}')" class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-400">Delete</button>
        </td>
      </tr>
    `;
  });
  document.getElementById("totalBalance").innerText =
    `Total Payable Amount: Rs. ${balance}`;
}

// Form submit
document
  .getElementById("vendorForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const vendorName = document.getElementById("vendorName").value;
    const contact1 = document.getElementById("contact1").value;
    const address = document.getElementById("address").value;
    const balance = document.getElementById("balance").value;
    swal.fire({
      title: "Adding Vendor",
      text: "Please wait...",
      icon: "info",
      allowOutsideClick: false,
      didOpen: () => {
        swal.showLoading();
      },
    });
    const res = await fetch("/vendors/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vendorName, contact1, address, balance }),
    });

    const data = await res.json();
    if (res.ok) {
      swal.fire({
        title: "Success",
        text: "Vendor added successfully!",
        icon: "success",
        button: "OK",
      });
      e.target.reset();
      loadVendors();
      document.getElementById("vendorStatus").innerText = "";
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
  .addEventListener("input", filterAndDisplayVendors);
document
  .getElementById("searchContact")
  .addEventListener("input", filterAndDisplayVendors);
document
  .getElementById("searchBalance")
  .addEventListener("input", filterAndDisplayVendors);

loadVendors();

async function searchVendor(event) {
  const contact1 = event.target.value;

  // Check if 11 digits are entered
  if (contact1.length === 12) {
    try {
      const response = await fetch(
        `/vendors/vendor/${encodeURIComponent(contact1)}`
      );
      const data = await response.json();
      const statusDiv = document.getElementById("vendorStatus");
      const nameInput = document.getElementById("vendorName");
      const balanceInput = document.getElementById("balance");
      const addressInput = document.getElementById("address");
      if (response.ok) {
        previousRemainingBalance = data.data.balance;
        addressInput.value = data.data.address || "";
        balanceInput.value = data.data.balance || "";
        // If vendor exists, show name and balance
        nameInput.value = data.data.vendorName || "";
        statusDiv.innerHTML = `Regular Vendor! Pending Balance: <strong>PKR ${data.data.balance}</strong>`;
        statusDiv.classList.remove("text-red-600");
        statusDiv.classList.add("text-green-600");
      } else {
        // If vendor is not found, show message
        previousRemainingBalance = 0;
        nameInput.value = ""; // Clear name input
        statusDiv.innerHTML = "New vendor. No pending balance.";
        statusDiv.classList.remove("text-green-600");
        statusDiv.classList.add("text-red-600");
      }
    } catch (error) {
      previousRemainingBalance = 0;
      console.error("Error fetching vendor:", error);
    }
  }
}

function deleteVendor(contact1) {
  Swal.fire({
    title: "Are you sure?",
    text: "Once deleted, you will not be able to recover this vendor!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response = await fetch(
          `/vendors/delete/${encodeURIComponent(contact1)}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          Swal.fire("Deleted!", "Vendor has been deleted.", "success");
          loadVendors();
        } else {
          const data = await response.json();
          Swal.fire("Error", data.message, "error");
        }
      } catch (error) {
        console.error("Error deleting vendor:", error);
        Swal.fire(
          "Error",
          "An error occurred while deleting the vendor.",
          "error"
        );
      }
    }
  });
}

document.getElementById("downloadPDF").addEventListener("click", function () {
  let table = document.getElementById("viewVendorTable");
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
  doc.text("Vendor Dues", 14, 15);

  // AutoTable plugin to export HTML table
  doc.autoTable({
    html: "#viewVendorTable", // directly parse table
    startY: 25, // position after title
    theme: "grid", // table style (striped, grid, plain)
    headStyles: { fillColor: [22, 160, 133] }, // custom header color
    styles: { fontSize: 10 },

    didParseCell: function (data) {
      // Hide "Statement" column (index 4) and "Delete" column (index 5)
      if (data.column.index === 4 || data.column.index === 5) {
        data.cell.text = '';   // remove text
        data.cell.styles.fillColor = false; // remove background
        data.cell.styles.lineWidth = 0;     // remove border
      }
    }
  });

  // Save the PDF
  doc.save("Vendor_Dues.pdf");
});

function vendorStatement(vendorName) { 
  window.location.href = `/vendorStatement?name=${encodeURIComponent(vendorName)}`;
}