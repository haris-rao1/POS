// Production Ticket Page Script

let targetProductList = [];
let rawStockList = [];
let rawMaterials = [];
let selectedTargetProduct = null;
let selectedRawMaterial = null;

// Fetch both stock lists on page load
document.addEventListener("DOMContentLoaded", async () => {
  await Promise.all([fetchTargetProducts(), fetchRawStock()]);
  setupEventListeners();
});

async function fetchTargetProducts() {
  try {
    const response = await fetch("/rawMaterial/target-products");
    if (!response.ok) throw new Error("Failed to fetch target products");
    const result = await response.json();
    targetProductList = result.data || [];
  } catch (error) {
    console.error("Error fetching target products:", error);
  }
}

async function fetchRawStock() {
  try {
    const response = await fetch("/rawMaterial/stock");
    if (!response.ok) throw new Error("Failed to fetch raw stock");
    const result = await response.json();
    rawStockList = result.data || [];
  } catch (error) {
    console.error("Error fetching raw stock:", error);
  }
}

function setupEventListeners() {
  // Target Product Search
  const targetInput = document.getElementById("targetProductName");
  const targetSuggestions = document.getElementById("targetSuggestionList");

  targetInput.addEventListener("input", () => {
    const query = targetInput.value.toLowerCase().trim();
    targetSuggestions.innerHTML = "";
    
    if (query === "") {
      targetSuggestions.classList.add("hidden"); 
      return; 
    }

    const filtered = targetProductList.filter(item =>
      item.productName.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      targetSuggestions.classList.add("hidden");
      return;
    }

    filtered.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item.productName;
      li.className = "px-3 py-2 cursor-pointer hover:bg-blue-100";
      li.addEventListener("click", () => selectTargetProduct(item));
      targetSuggestions.appendChild(li);
    });

    targetSuggestions.classList.remove("hidden");
  });

  // Raw Material Search
  const rawInput = document.getElementById("rawMaterialName");
  const rawSuggestions = document.getElementById("rawMaterialSuggestionList");

  rawInput.addEventListener("input", () => {
    const query = rawInput.value.toLowerCase().trim();
    rawSuggestions.innerHTML = "";
    
    if (query === "") {
      rawSuggestions.classList.add("hidden");
      return;
    }

    const filtered = rawStockList.filter(item =>
      item.productName.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      rawSuggestions.classList.add("hidden");
      return;
    }

    filtered.forEach(item => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${item.productName}</span> <span class="text-gray-500 text-xs">(${item.readableStock})</span>`;
      li.className = "px-3 py-2 cursor-pointer hover:bg-blue-100 flex justify-between";
      li.addEventListener("click", () => selectRawMaterial(item));
      rawSuggestions.appendChild(li);
    });

    rawSuggestions.classList.remove("hidden");
  });

  // Hide suggestions on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#targetProductName")) {
      targetSuggestions.classList.add("hidden");
    }
    if (!e.target.closest("#rawMaterialName")) {
      rawSuggestions.classList.add("hidden");
    }
  });

  // Target quantity change
  document.getElementById("targetQuantity").addEventListener("input", updateTargetTotalSubQty);
  document.getElementById("targetSubQuantity").addEventListener("input", updateTargetTotalSubQty);

  // Raw material quantity change
  document.getElementById("rawQuantity").addEventListener("input", updateRawCost);
  document.getElementById("rawSubQuantity").addEventListener("input", updateRawCost);

  // Add raw material button
  document.getElementById("addRawMaterialBtn").addEventListener("click", addRawMaterial);

  // Create ticket button
  document.getElementById("createTicketBtn").addEventListener("click", createTicket);
}

function selectTargetProduct(item) {
  selectedTargetProduct = item;
  document.getElementById("targetProductName").value = item.productName;
  document.getElementById("targetPrimaryUnit").value = item.primaryUnit || "";
  document.getElementById("targetSecondaryUnit").value = item.secondaryUnit || "";
  document.getElementById("targetConversionRate").value = item.conversionRate || 1;
  document.getElementById("targetPrimaryUnitLabel").textContent = item.primaryUnit || "Quantity";
  document.getElementById("targetSecondaryUnitLabel").textContent = item.secondaryUnit || "Sub Quantity";
  document.getElementById("targetSuggestionList").classList.add("hidden");
  updateTargetTotalSubQty();
}

function selectRawMaterial(item) {
  selectedRawMaterial = item;
  document.getElementById("rawMaterialName").value = item.productName;
  document.getElementById("rawPrimaryUnit").value = item.primaryUnit || "";
  document.getElementById("rawSecondaryUnit").value = item.secondaryUnit || "";
  document.getElementById("rawConversionRate").value = item.conversionRate || 1;
  document.getElementById("rawCostPriceSubUnit").value = item.costPriceSubUnit || 0;
  document.getElementById("rawPrimaryUnitLabel").textContent = item.primaryUnit || "Quantity";
  document.getElementById("rawSecondaryUnitLabel").textContent = item.secondaryUnit || "Sub Qty";
  document.getElementById("rawStockAvailable").textContent = `Available: ${item.readableStock}`;
  document.getElementById("rawMaterialSuggestionList").classList.add("hidden");
  updateRawCost();
}

function updateTargetTotalSubQty() {
  const qty = parseInt(document.getElementById("targetQuantity").value) || 0;
  const subQty = parseInt(document.getElementById("targetSubQuantity").value) || 0;
  const conversionRate = parseFloat(document.getElementById("targetConversionRate").value) || 1;
  const totalSubQty = (qty * conversionRate) + subQty;
  document.getElementById("targetTotalSubQuantity").value = totalSubQty;
}

function updateRawCost() {
  const qty = parseInt(document.getElementById("rawQuantity").value) || 0;
  const subQty = parseInt(document.getElementById("rawSubQuantity").value) || 0;
  const conversionRate = parseFloat(document.getElementById("rawConversionRate").value) || 1;
  const costPerSubUnit = parseFloat(document.getElementById("rawCostPriceSubUnit").value) || 0;
  const totalSubQty = (qty * conversionRate) + subQty;
  const totalCost = totalSubQty * costPerSubUnit;
  document.getElementById("rawCost").value = Math.round(totalCost);
}

function addRawMaterial() {
  const name = document.getElementById("rawMaterialName").value.trim();
  if (!name || !selectedRawMaterial) {
    Swal.fire("Error", "Please select a raw material first", "error");
    return;
  }

  const qty = parseInt(document.getElementById("rawQuantity").value) || 0;
  const subQty = parseInt(document.getElementById("rawSubQuantity").value) || 0;
  const conversionRate = parseFloat(document.getElementById("rawConversionRate").value) || 1;
  const costPerSubUnit = parseFloat(document.getElementById("rawCostPriceSubUnit").value) || 0;
  const totalSubQty = (qty * conversionRate) + subQty;

  if (totalSubQty <= 0) {
    Swal.fire("Error", "Quantity must be greater than 0", "error");
    return;
  }

  // Check if already added
  const existingIndex = rawMaterials.findIndex(m => m.productName === name);
  if (existingIndex >= 0) {
    Swal.fire("Error", "This material is already added. Remove it first to modify.", "warning");
    return;
  }

  // Check stock availability
  if (totalSubQty > selectedRawMaterial.totalSubQuantity) {
    Swal.fire("Error", `Insufficient stock. Available: ${selectedRawMaterial.totalSubQuantity}`, "error");
    return;
  }

  const material = {
    productName: name,
    quantity: qty,
    primaryUnit: document.getElementById("rawPrimaryUnit").value,
    secondaryUnit: document.getElementById("rawSecondaryUnit").value,
    conversionRate: conversionRate,
    totalSubQuantity: totalSubQty,
    costPriceSubUnit: costPerSubUnit,
    totalCost: totalSubQty * costPerSubUnit,
  };

  rawMaterials.push(material);
  renderRawMaterialsList();
  clearRawMaterialForm();
}

function removeMaterial(index) {
  rawMaterials.splice(index, 1);
  renderRawMaterialsList();
}

function renderRawMaterialsList() {
  const tbody = document.getElementById("rawMaterialsList");
  tbody.innerHTML = "";

  if (rawMaterials.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-gray-500">No raw materials added yet</td></tr>`;
    document.getElementById("totalRawCost").textContent = "0";
    return;
  }

  let totalCost = 0;

  rawMaterials.forEach((material, index) => {
    totalCost += material.totalCost;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="p-2">${material.productName}</td>
      <td class="p-2 text-center">${material.quantity} ${material.primaryUnit || ""}</td>
      <td class="p-2 text-center">${material.totalSubQuantity}</td>
      <td class="p-2 text-center">${Math.round(material.totalCost)}</td>
      <td class="p-2 text-center">
        <button onclick="removeMaterial(${index})" class="text-red-600 hover:text-red-800">
          ✕ Remove
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });

  document.getElementById("totalRawCost").textContent = Math.round(totalCost);
}

function clearRawMaterialForm() {
  document.getElementById("rawMaterialName").value = "";
  document.getElementById("rawQuantity").value = "1";
  document.getElementById("rawSubQuantity").value = "0";
  document.getElementById("rawCost").value = "";
  document.getElementById("rawStockAvailable").innerHTML = "&nbsp;";
  document.getElementById("rawPrimaryUnitLabel").textContent = "Quantity";
  document.getElementById("rawSecondaryUnitLabel").textContent = "Sub Qty";
  selectedRawMaterial = null;
}

async function createTicket() {
  // Validate target product
  const targetName = document.getElementById("targetProductName").value.trim();
  if (!targetName) {
    Swal.fire("Error", "Please select a target product", "error");
    return;
  }

  const targetTotalSubQty = parseInt(document.getElementById("targetTotalSubQuantity").value) || 0;
  if (targetTotalSubQty <= 0) {
    Swal.fire("Error", "Target product quantity must be greater than 0", "error");
    return;
  }

  // Validate raw materials
  if (rawMaterials.length === 0) {
    Swal.fire("Error", "Please add at least one raw material", "error");
    return;
  }

  const ticketData = {
    targetProduct: {
      productName: targetName,
      quantity: parseInt(document.getElementById("targetQuantity").value) || 1,
      primaryUnit: document.getElementById("targetPrimaryUnit").value,
      secondaryUnit: document.getElementById("targetSecondaryUnit").value,
      conversionRate: parseFloat(document.getElementById("targetConversionRate").value) || 1,
      totalSubQuantity: targetTotalSubQty,
      // Include sale prices from selected target product
      salePrice1SubUnit: selectedTargetProduct?.salePrice1SubUnit || 0,
      salePrice2SubUnit: selectedTargetProduct?.salePrice2SubUnit || 0,
      salePrice3SubUnit: selectedTargetProduct?.salePrice3SubUnit || 0,
      salePrice4SubUnit: selectedTargetProduct?.salePrice4SubUnit || 0,
      salePrice5SubUnit: selectedTargetProduct?.salePrice5SubUnit || 0,
    },
    rawMaterials: rawMaterials,
    notes: document.getElementById("ticketNotes").value.trim(),
  };

  try {
    const response = await fetch("/rawMaterial/production-ticket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ticketData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to create ticket");
    }

    Swal.fire({
      title: "Success!",
      text: `Production Ticket #${result.data.ticketNumber} created.`,
      icon: "success",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "Print Ticket",
      denyButtonText: "View Pending",
      cancelButtonText: "Create Another",
    }).then((res) => {
      if (res.isConfirmed) {
        // Print the ticket
        printProductionTicket(result.data);
        resetForm();
      } else if (res.isDenied) {
        window.location.href = "/rawMaterial/confirmProduction";
      } else {
        // Reset form
        resetForm();
      }
    });
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

function resetForm() {
  document.getElementById("targetProductName").value = "";
  document.getElementById("targetQuantity").value = "1";
  document.getElementById("targetSubQuantity").value = "0";
  document.getElementById("targetTotalSubQuantity").value = "";
  document.getElementById("targetPrimaryUnit").value = "";
  document.getElementById("targetSecondaryUnit").value = "";
  document.getElementById("targetConversionRate").value = "1";
  document.getElementById("targetPrimaryUnitLabel").textContent = "Quantity";
  document.getElementById("targetSecondaryUnitLabel").textContent = "Sub Quantity";
  document.getElementById("ticketNotes").value = "";
  rawMaterials = [];
  renderRawMaterialsList();
  selectedTargetProduct = null;
}

function printProductionTicket(ticket) {
  const printWindow = window.open("", "", "width=900,height=600");

  const createdAt = new Date(ticket.createdAt).toLocaleString();
  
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
            background: #fef3c7;
            border: 1px solid #f59e0b;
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
          <div class="center"><span class="status">⏳ PENDING</span></div>
          
          <div class="line"></div>
          
          <h2 class="center">📦 TARGET PRODUCT</h2>
          <div class="target-box">
            <p><strong>${ticket.targetProduct.productName}</strong></p>
            <p>Quantity: ${formatQuantity(ticket.targetProduct.totalSubQuantity, ticket.targetProduct.conversionRate, ticket.targetProduct.primaryUnit, ticket.targetProduct.secondaryUnit)}</p>
            <p>Total Units: ${ticket.targetProduct.totalSubQuantity} ${ticket.targetProduct.secondaryUnit || "pcs"}</p>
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
          <p class="right">Cost/Unit: Rs. ${ticket.targetProduct.costPriceSubUnit || Math.ceil(ticket.totalRawMaterialCost / ticket.targetProduct.totalSubQuantity)}</p>
          
          ${ticket.notes ? `<div class="line"></div><p class="left"><em>Notes: ${ticket.notes}</em></p>` : ""}
          
          <div class="double-line"></div>
          <p class="center" style="font-size:11px;">Awaiting Confirmation</p>
          <p class="center" style="font-size:10px;">Go to Confirm Production page to approve</p>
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
