// Confirm Production Page Script

let currentStatus = "pending";
let currentTicket = null;

document.addEventListener("DOMContentLoaded", () => {
  loadTickets("pending");
  setupEventListeners();
});

function setupEventListeners() {
  // Status filter buttons
  document.querySelectorAll(".status-filter").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".status-filter").forEach(b => {
        b.classList.remove("bg-orange-600", "bg-green-600", "bg-red-600", "text-white");
        b.classList.add("bg-gray-300", "text-gray-700");
      });
      
      const status = btn.dataset.status;
      currentStatus = status;
      
      if (status === "pending") {
        btn.classList.add("bg-orange-600", "text-white");
      } else if (status === "confirmed") {
        btn.classList.add("bg-green-600", "text-white");
      } else if (status === "cancelled") {
        btn.classList.add("bg-red-600", "text-white");
      } else {
        btn.classList.add("bg-blue-600", "text-white");
      }
      btn.classList.remove("bg-gray-300", "text-gray-700");
      
      loadTickets(status);
    });
  });

  // Modal close
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("ticketModal").addEventListener("click", (e) => {
    if (e.target.id === "ticketModal") closeModal();
  });

  // Confirm button
  document.getElementById("confirmTicketBtn").addEventListener("click", confirmTicket);
  
  // Print button
  document.getElementById("printTicketBtn").addEventListener("click", printTicket);
  
  // Cancel button
  document.getElementById("cancelTicketBtn").addEventListener("click", cancelTicket);
}

async function loadTickets(status = "") {
  const container = document.getElementById("ticketsList");
  container.innerHTML = `<p class="text-gray-500 text-center py-8">Loading tickets...</p>`;

  try {
    const url = status 
      ? `/rawMaterial/production-tickets?status=${status}`
      : "/rawMaterial/production-tickets";
    
    const response = await fetch(url);
    const result = await response.json();

    if (!response.ok) throw new Error(result.message);

    const tickets = result.data || [];

    if (tickets.length === 0) {
      container.innerHTML = `<p class="text-gray-500 text-center py-8">No ${status || ""} tickets found.</p>`;
      return;
    }

    container.innerHTML = "";

    tickets.forEach(ticket => {
      const card = createTicketCard(ticket);
      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<p class="text-red-500 text-center py-8">Error loading tickets: ${error.message}</p>`;
  }
}

function createTicketCard(ticket) {
  const card = document.createElement("div");
  card.className = `bg-gray-50 p-4 rounded-lg shadow border-l-4 ${getStatusBorderColor(ticket.status)}`;
  
  const statusBadge = getStatusBadge(ticket.status);
  const createdAt = new Date(ticket.createdAt).toLocaleString();
  
  card.innerHTML = `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
      <div class="flex-1">
        <div class="flex items-center gap-3 mb-2">
          <span class="text-lg font-bold text-gray-800">Ticket #${ticket.ticketNumber}</span>
          ${statusBadge}
        </div>
        <p class="text-sm text-gray-600">
          <span class="font-medium">Target:</span> ${ticket.targetProduct.productName} 
          (${ticket.targetProduct.totalSubQuantity} ${ticket.targetProduct.secondaryUnit || "units"})
        </p>
        <p class="text-sm text-gray-500">
          <span class="font-medium">Raw Materials:</span> ${ticket.rawMaterials.length} items | 
          <span class="font-medium">Total Cost:</span> Rs. ${ticket.totalRawMaterialCost}
        </p>
        <p class="text-xs text-gray-400 mt-1">Created: ${createdAt} by ${ticket.createdBy || "Unknown"}</p>
      </div>
      <button onclick="viewTicket(${ticket.ticketNumber})" class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm">
        View Details
      </button>
    </div>
  `;
  
  return card;
}

function getStatusBorderColor(status) {
  switch (status) {
    case "pending": return "border-orange-500";
    case "confirmed": return "border-green-500";
    case "cancelled": return "border-red-500";
    default: return "border-gray-300";
  }
}

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span class="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800">Pending</span>`;
    case "confirmed":
      return `<span class="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Confirmed</span>`;
    case "cancelled":
      return `<span class="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Cancelled</span>`;
    default:
      return "";
  }
}

async function viewTicket(ticketNumber) {
  try {
    const response = await fetch(`/rawMaterial/production-ticket/${ticketNumber}`);
    const result = await response.json();

    if (!response.ok) throw new Error(result.message);

    currentTicket = result.data;
    openModal(currentTicket);
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

function openModal(ticket) {
  const modal = document.getElementById("ticketModal");
  
  // Populate ticket details
  document.getElementById("modalTicketNumber").textContent = ticket.ticketNumber;
  document.getElementById("modalTargetProduct").textContent = ticket.targetProduct.productName;
  document.getElementById("modalTargetQuantity").textContent = `${ticket.targetProduct.quantity} ${ticket.targetProduct.primaryUnit || ""}`;
  document.getElementById("modalTargetSubQty").textContent = ticket.targetProduct.totalSubQuantity;
  document.getElementById("modalTargetCost").textContent = `Rs. ${ticket.targetProduct.costPriceSubUnit}`;
  
  // Raw materials
  const rawMaterialsBody = document.getElementById("modalRawMaterials");
  rawMaterialsBody.innerHTML = "";
  
  ticket.rawMaterials.forEach(material => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="py-1">${material.productName}</td>
      <td class="text-center py-1">${material.totalSubQuantity}</td>
      <td class="text-right py-1">Rs. ${Math.round(material.costPriceSubUnit * material.totalSubQuantity)}</td>
    `;
    rawMaterialsBody.appendChild(row);
  });
  
  document.getElementById("modalTotalCost").textContent = `Rs. ${ticket.totalRawMaterialCost}`;
  
  // Notes
  if (ticket.notes) {
    document.getElementById("modalNotesSection").classList.remove("hidden");
    document.getElementById("modalNotes").textContent = ticket.notes;
  } else {
    document.getElementById("modalNotesSection").classList.add("hidden");
  }
  
  // Meta info
  document.getElementById("modalCreatedBy").textContent = ticket.createdBy || "Unknown";
  document.getElementById("modalCreatedAt").textContent = new Date(ticket.createdAt).toLocaleString();
  
  if (ticket.status === "confirmed") {
    document.getElementById("modalConfirmedInfo").classList.remove("hidden");
    document.getElementById("modalConfirmedBy").textContent = ticket.confirmedBy || "Unknown";
    document.getElementById("modalConfirmedAt").textContent = new Date(ticket.confirmedAt).toLocaleString();
  } else {
    document.getElementById("modalConfirmedInfo").classList.add("hidden");
  }
  
  // Show/hide action buttons based on status
  const actionsDiv = document.getElementById("modalActions");
  const salePricesSection = document.getElementById("salePricesSection");
  
  if (ticket.status === "pending") {
    actionsDiv.classList.remove("hidden");
    salePricesSection.classList.remove("hidden");
    // Clear previous values
    document.getElementById("salePrice1").value = ticket.targetProduct.salePrice1SubUnit || "";
    document.getElementById("salePrice2").value = ticket.targetProduct.salePrice2SubUnit || "";
    document.getElementById("salePrice3").value = ticket.targetProduct.salePrice3SubUnit || "";
    document.getElementById("salePrice4").value = ticket.targetProduct.salePrice4SubUnit || "";
    document.getElementById("salePrice5").value = ticket.targetProduct.salePrice5SubUnit || "";
  } else {
    actionsDiv.classList.add("hidden");
    salePricesSection.classList.add("hidden");
  }
  
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal() {
  const modal = document.getElementById("ticketModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  currentTicket = null;
}

async function confirmTicket() {
  if (!currentTicket) return;

  // Get sale prices
  const salePrice1 = parseFloat(document.getElementById("salePrice1").value) || 0;
  const salePrice2 = parseFloat(document.getElementById("salePrice2").value) || 0;
  const salePrice3 = parseFloat(document.getElementById("salePrice3").value) || 0;
  const salePrice4 = parseFloat(document.getElementById("salePrice4").value) || 0;
  const salePrice5 = parseFloat(document.getElementById("salePrice5").value) || 0;

  // Validate sale price 1
  if (salePrice1 <= 0) {
    Swal.fire("Error", "Sale Price 1 is required and must be greater than 0", "error");
    return;
  }

  const result = await Swal.fire({
    title: "Confirm Production?",
    html: `
      <p>This will:</p>
      <ul class="text-left text-sm mt-2">
        <li>✓ Deduct raw materials from stock</li>
        <li>✓ Add <strong>${currentTicket.targetProduct.totalSubQuantity}</strong> units of <strong>${currentTicket.targetProduct.productName}</strong> to finished stock</li>
        <li>✓ Set sale prices: Rs. ${salePrice1}, ${salePrice2}, ${salePrice3}, ${salePrice4}, ${salePrice5}</li>
      </ul>
    `,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Yes, Confirm Production",
    confirmButtonColor: "#16a34a",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetch(`/rawMaterial/production-ticket/${currentTicket.ticketNumber}/confirm`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        salePrice1SubUnit: salePrice1,
        salePrice2SubUnit: salePrice2,
        salePrice3SubUnit: salePrice3,
        salePrice4SubUnit: salePrice4,
        salePrice5SubUnit: salePrice5,
      }),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message);

    Swal.fire("Success!", "Production confirmed. Stock has been updated with sale prices.", "success");
    closeModal();
    loadTickets(currentStatus);
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

async function cancelTicket() {
  if (!currentTicket) return;

  const result = await Swal.fire({
    title: "Cancel Ticket?",
    text: "This ticket will be marked as cancelled. No stock changes will be made.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Cancel Ticket",
    confirmButtonColor: "#dc2626",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetch(`/rawMaterial/production-ticket/${currentTicket.ticketNumber}/cancel`, {
      method: "PUT",
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message);

    Swal.fire("Cancelled", "The ticket has been cancelled.", "info");
    closeModal();
    loadTickets(currentStatus);
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

function printTicket() {
  if (!currentTicket) return;
  
  const ticket = currentTicket;
  const printWindow = window.open("", "", "width=900,height=600");

  const createdAt = new Date(ticket.createdAt).toLocaleString();
  const statusText = ticket.status === "pending" ? "⏳ PENDING" : 
                     ticket.status === "confirmed" ? "✅ CONFIRMED" : "❌ CANCELLED";
  const statusColor = ticket.status === "pending" ? "#fef3c7" : 
                      ticket.status === "confirmed" ? "#d1fae5" : "#fee2e2";
  const statusBorder = ticket.status === "pending" ? "#f59e0b" : 
                       ticket.status === "confirmed" ? "#10b981" : "#ef4444";
  
  // Format quantity for unit conversion
  function formatQuantity(totalSubQuantity, conversionRate, primaryUnit, secondaryUnit) {
    const fullPrimaryUnits = Math.floor(totalSubQuantity / conversionRate);
    const remainingSubUnits = totalSubQuantity % conversionRate;

    let result = [];
    if (fullPrimaryUnits > 0) result.push(`${fullPrimaryUnits} ${primaryUnit || "units"}`);
    if (remainingSubUnits > 0) result.push(`${remainingSubUnits} ${secondaryUnit || "pcs"}`);
    if (result.length === 0) return `0 ${secondaryUnit || "pcs"}`;
    return result.join(" + ");
  }

  // Generate raw materials rows
  let rawMaterialsHtml = ticket.rawMaterials.map(material => {
    return `
      <tr>
        <td>${material.productName}</td>
        <td class="center">${formatQuantity(material.totalSubQuantity, material.conversionRate, material.primaryUnit, material.secondaryUnit)}</td>
        <td class="right">Rs. ${Math.round(material.costPriceSubUnit * material.totalSubQuantity)}</td>
      </tr>
    `;
  }).join("");

  printWindow.document.write(`
    <html>
      <head>
        <title>Production Ticket #${ticket.ticketNumber}</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          html, body {
            margin: 0;
            padding: 0;
            background: white;
            font-family: "Courier New", monospace;
            font-size: 13px;
            font-weight: bold;
            color: black;
            width: 100%;
          }
          body {
            display: flex;
            justify-content: center;
            align-items: flex-start;
          }
          .ticket {
            width: 80mm;
            box-sizing: border-box;
            padding: 3mm 2mm;
          }
          .center { text-align: center; }
          .right { text-align: right; }
          .left { text-align: left; }
          .line { border-top: 2px dashed black; margin: 5px 0; }
          .double-line { border-top: 3px double black; margin: 5px 0; }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
          }
          td, th {
            padding: 3px 2px;
          }
          th {
            border-bottom: 1px solid black;
          }
          h1 {
            font-size: 18px;
            margin: 5px 0;
          }
          h2 {
            font-size: 14px;
            margin: 8px 0 5px 0;
            background: #f0f0f0;
            padding: 3px;
          }
          .status {
            display: inline-block;
            padding: 3px 10px;
            background: ${statusColor};
            border: 1px solid ${statusBorder};
            border-radius: 4px;
            font-size: 12px;
            margin: 5px 0;
          }
          .target-box {
            background: #d1fae5;
            border: 1px solid #10b981;
            padding: 8px;
            margin: 5px 0;
          }
          @media print {
            body, html {
              margin: 0;
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <h1 class="center">PRODUCTION TICKET</h1>
          <p class="center">Super Bakery - Pakpattan</p>
          <div class="double-line"></div>

          <p class="left"><strong>Ticket #: ${ticket.ticketNumber}</strong></p>
          <p class="left">Created: ${createdAt}</p>
          <p class="left">By: ${ticket.createdBy || "N/A"}</p>
          <div class="center"><span class="status">${statusText}</span></div>
          
          ${ticket.status === "confirmed" ? `
          <p class="left">Confirmed By: ${ticket.confirmedBy || "N/A"}</p>
          <p class="left">Confirmed At: ${new Date(ticket.confirmedAt).toLocaleString()}</p>
          ` : ""}
          
          <div class="line"></div>
          
          <h2 class="center">📦 TARGET PRODUCT</h2>
          <div class="target-box">
            <p><strong>${ticket.targetProduct.productName}</strong></p>
            <p>Quantity: ${formatQuantity(ticket.targetProduct.totalSubQuantity, ticket.targetProduct.conversionRate, ticket.targetProduct.primaryUnit, ticket.targetProduct.secondaryUnit)}</p>
            <p>Total Units: ${ticket.targetProduct.totalSubQuantity} ${ticket.targetProduct.secondaryUnit || "pcs"}</p>
            <p>Cost/Unit: Rs. ${ticket.targetProduct.costPriceSubUnit || 0}</p>
          </div>

          <div class="line"></div>
          
          <h2 class="center">🧾 RAW MATERIALS</h2>
          <table>
            <thead>
              <tr>
                <th class="left">Material</th>
                <th class="center">Qty</th>
                <th class="right">Cost</th>
              </tr>
            </thead>
            <tbody>
              ${rawMaterialsHtml}
            </tbody>
          </table>
          
          <div class="line"></div>
          <p class="right"><strong>Total Raw Cost: Rs. ${ticket.totalRawMaterialCost}</strong></p>
          
          ${ticket.notes ? `<div class="line"></div><p class="left"><em>Notes: ${ticket.notes}</em></p>` : ""}
          
          <div class="double-line"></div>
          <p class="center" style="font-size:10px;">${ticket.status === "pending" ? "Awaiting Confirmation" : ""}</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            window.close();
          };
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
}
