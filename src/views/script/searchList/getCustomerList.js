const searchInput = document.getElementById("customerName");
const contactInput = document.getElementById("contact1");
const suggestionList = document.getElementById("suggestionList");
const addressInput = document.getElementById("address");
const priceGroupInput = document.getElementById("priceGroup");
const historyInput = document.getElementById("lastBillingDate");
const previousBalanceInput = document.getElementById("previousBalance");

let data = [];
let filtered = [];
let activeIndex = -1;
let lastPurchaseHistory = [];

// Fetch all customers
document.addEventListener("DOMContentLoaded",loadCustomers)
async function loadCustomers() {
  try {
    const response = await fetch("/searchList/customers/all");
    const result = await response.json();
    if (!response.ok) throw new Error("Network response was not ok");
    //  store entire customer objects
    data = result.data.map((v) => ({
      customerName: v.customerName,
      contact1: v.contact1,
      address: v.address,
      lastPurchaseHistory: v.lastPurchaseHistory,
      priceGroup: v.priceGroup,
      balance: v.balance,
      lastBillingDate: v.lastBillingDate,
    }));
  } catch (error) {
    console.error("Error fetching supplier names:", error);
  }
};

// Handle input typing
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase().trim();
  suggestionList.innerHTML = "";
  activeIndex = -1;

  if (query === "") {
    suggestionList.classList.add("hidden");
    return;
  }

  //  filter by customer name
  filtered = data.filter((item) =>
    item.customerName.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    suggestionList.classList.add("hidden");
    return;
  }

  //  Show results (name + contact)
  filtered.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="flex justify-between">
        <span>${item.customerName}</span>
        <span class="text-gray-500 text-sm">${item.contact1}</span>
      </div>
    `;
    li.className = "px-3 py-2 cursor-pointer hover:bg-blue-100 rounded-lg";

    li.addEventListener("click", () => selectCustomer(item));

    suggestionList.appendChild(li);
  });

  suggestionList.classList.remove("hidden");
});

// Keyboard navigation
searchInput.addEventListener("keydown", (e) => {
  const items = suggestionList.querySelectorAll("li");
  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = (activeIndex + 1) % items.length;

    customerUpdateActive(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = (activeIndex - 1 + items.length) % items.length;
    customerUpdateActive(items);
  } else if (e.key === "Enter" && activeIndex >= 0) {
    e.preventDefault();
    selectCustomer(filtered[activeIndex]);
  }
});

function customerUpdateActive(items) {
  items.forEach((item, i) => {
    if (i === activeIndex) {
      item.classList.add("bg-blue-100");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("bg-blue-100");
    }
  });
}

//  Helper: Select customer (set name + contact)
function selectCustomer(customer) {
  searchInput.value = customer.customerName;
  contactInput.value = customer.contact1 || ""; 
  addressInput.value = customer.address || "";
  if (priceGroupInput && historyInput && previousBalanceInput )
  {
    priceGroupInput.value = customer.priceGroup || "";
    historyInput.innerText = `Last Billing Date: ${customer.lastBillingDate ? new Date(customer.lastBillingDate).toLocaleDateString() : ""}`;
    previousBalanceInput.value = customer.balance || 0;
    lastPurchaseHistory = customer.lastPurchaseHistory || [];
  }

  if (suggestionList) {
    suggestionList.classList.add("hidden");
  }
}

// Hide suggestion list when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest("#customerName")) {
    if (suggestionList) {
      suggestionList.classList.add("hidden");
    }
  }
});
