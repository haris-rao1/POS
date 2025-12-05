// Declare global variables
let invoiceNumber;
let contact1 = ""; // Ensure it's initialized as an empty string
let paymentType;

document.addEventListener("DOMContentLoaded",()=>{
   loadBankNames();
});

async function loadBankNames() {
  try {
    const response = await fetch("/inventory/bankNames"); // backend endpoint
    const data = await response.json();
    let bankNames = data.data.items;
    const select = document.getElementById("bankName");
    bankNames.forEach(bank => {
      const option = document.createElement("option");
      option.value = bank;
      option.textContent = bank;
      select.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading bank names:", error.message);
  }
}


// Toggle visibility of Contact field based on Payment Type
// Toggle visibility of Contact field based on Payment Type
document.getElementById("paymentType").addEventListener("input", () => {
  const contactField = document.getElementById("contact1");
  const invoiceField = document.getElementById("invoiceNumber");
  contactField.value = '';
  invoiceField.value = '';
  contactField.classList.remove('border-green-500', 'border-red-500');
  invoiceField.classList.remove('border-green-500', 'border-red-500');

  const selectedType = document.getElementById("paymentType").value;
  if (selectedType === "pay") {
    document.getElementById("hideSupplierName").classList.remove("hidden");
    document.getElementById("hideCustomerName").classList.add("hidden");
  } else {
    document.getElementById("hideSupplierName").classList.add("hidden");
    document.getElementById("hideCustomerName").classList.remove("hidden");
  }
});


// Clear contact1 when invoiceNumber is changed
document.getElementById("invoiceNumber").addEventListener("input", () => {
  document.getElementById("contact1").value = '';
  contact1 = ""; // Reset global contact1
});

document.getElementById("contact1").addEventListener("input", () => {
  document.getElementById("invoiceNumber").value = '';
  invoiceNumber = ""; // Reset global contact1
});

// Find Payment Balance
async function findBalance(event) {
  event.preventDefault();

  const form = document.getElementById('findPaymentForm');
  const formData = new FormData(form);
  const findData = Object.fromEntries(formData.entries());
  
  findData.invoiceNumber = findData.invoiceNumber ? parseInt(findData.invoiceNumber) : null;

  if (!findData.paymentType) return Swal.fire('Error', 'Please select a payment type', 'error');
  if (!findData.invoiceNumber && !findData.contact1) return Swal.fire('Error', 'Provide Contact or Invoice Number', 'error');

  try {
  
    contact1 = findData.contact1 || ""; // Assign contact1 from form data
    invoiceNumber = findData.invoiceNumber || ""; // Assign invoiceNumber from form data
    const response = await fetch('/transactions/findPayment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(findData),
    });
    const data = await response.json();
    
    if (!response.ok) return displayNoPaymentFound(data.message);
    
    paymentType = findData.paymentType;
    displayPaymentDetails(data.data, paymentType);
  } catch (error) {
    displayNoPaymentFound(error.message || 'An unexpected error occurred');
  }
}

// Display Payment Details
function displayPaymentDetails(record, paymentType) {
  
  const detailsSection = document.getElementById('paymentDetails');
  const detailsContent = document.getElementById('detailsContent');

  // Ensure global variables are declared
  if (typeof contact1 === 'undefined') window.contact1 = "";
  if (typeof invoiceNumber === 'undefined') window.invoiceNumber = "";

 
  // Run this condition ONLY if global `contact1` has a value
  if (typeof contact1 !== 'undefined' && contact1) {
    if (paymentType === "pay") {
      detailsContent.innerHTML =  `
      <p><strong>Supplier Name:</strong> ${record.supplierName || 'N/A'}</p>
    `;;
      document.getElementById("paidAmount").value = record.remainingBalance;
      document.getElementById('payPaymentDiv').classList.remove('hidden');
      detailsSection.classList.remove('hidden');
      return;
    }

    if (paymentType === "receive") {
   
      const commonDetails = `
        <p><strong>Pending Amount:</strong> Rs ${record.balance}</p>
      `;
      detailsContent.innerHTML = `
        <p><strong>Buyer Name:</strong> ${record.customerName || 'N/A'}</p>
        ${commonDetails}
      `;
      document.getElementById("paidAmount").value = record.balance;
      document.getElementById('payPaymentDiv').classList.remove('hidden');
      detailsSection.classList.remove('hidden');
      return;
    }
  }

  // Assign values globally
  invoiceNumber = record.invoiceNumber || record.purchaseInvoiceNumber || "";
  contact1 = record.contact1 || ""; 

  const totalAmount = record.totalAmount ||record.totalPurchaseAmount|| 0;
  const paidAmount = record.paidAmount || record.totalPaidAmount || 0;
  const pendingAmount = Math.max(0, totalAmount - paidAmount);

  const commonDetails = `
    <p><strong>Invoice Number:</strong> ${invoiceNumber || 'N/A'}</p>
    <p><strong>Total Amount:</strong> Rs ${totalAmount}</p>
    <p><strong>Paid Amount:</strong> Rs ${paidAmount}</p>
    <p><strong>Pending Amount:</strong> Rs ${pendingAmount || record.balance}</p>
  `;

  detailsContent.innerHTML = paymentType === 'pay'
    ? `<p><strong>Supplier Name:</strong> ${record.supplierName || 'N/A'}</p>${commonDetails}`
    : `<p><strong>Buyer Name:</strong> ${record.customerName || 'N/A'}</p>${commonDetails}`;

  document.getElementById("paidAmount").value = pendingAmount;
  document.getElementById('payPaymentDiv').classList.remove('hidden');
  detailsSection.classList.remove('hidden');
}


// Display "No Payment Found" message
function displayNoPaymentFound(message) {
  document.getElementById('detailsContent').innerHTML = `<p class="text-red-600 text-center font-bold">${message}</p>`;
  document.getElementById('paymentDetails').classList.remove('hidden');
  document.getElementById('payPaymentDiv').classList.add('hidden');
}

// Handle Payment Submission
async function handleSubmit(event) {
  event.preventDefault();
  const form = document.getElementById('payPaymentForm');
  const formData = new FormData(form);
  const paymentData = Object.fromEntries(formData.entries());
  paymentData.invoiceNumber=invoiceNumber;
  paymentData.contact1=contact1;
  paymentData.paymentType=paymentType;
  if (isNaN(parseInt(paymentData.paidAmount))) return Swal.fire('Error', 'Pending amount must be a number', 'error');
  Swal.fire({
    title: 'Submitting...',
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  }); 
  try {
    const response = await fetch('/transactions/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData),
    });
    if (!response.ok) throw new Error(await response.text());
    Swal.fire('Success', 'Payment Successful!', 'success');
    form.reset();
    document.getElementById("payPaymentDiv").classList.add("hidden");
    document.getElementById('paymentDetails').classList.add("hidden");
  } catch (error) {
    Swal.fire('Error', error.message, 'error');
  }
} 

document.getElementById("bankName").addEventListener("input", async (event) => {
  const bankName = event.target.value;
  if (!bankName) return;
  try {
    const response = await fetch(`/inventory/bankAmount/${bankName}`);
    if (!response.ok) throw new Error(await response.text());

    const data = await response.json();
    document.getElementById("bankBalance").innerText = `Balance: Rs ${data.data[0].totalAmount}`;
  } catch (error) {
    console.error('Error fetching bank amount:', error);
  }
});