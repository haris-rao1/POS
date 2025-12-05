const searchContactInput = document.getElementById("searchContact");
const contactSuggestionList = document.createElement("ul");

// Create and append suggestion list
contactSuggestionList.id = "contactSuggestions";
contactSuggestionList.className = "absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-48 overflow-y-auto hidden";
searchContactInput.parentElement.appendChild(contactSuggestionList);

let customerData = [];
let filteredCustomers = [];
let activeCustomerIndex = -1;

// Fetch all customers on page load
document.addEventListener("DOMContentLoaded", loadCustomerList);

async function loadCustomerList() {
  try {
    const response = await fetch("/searchList/customers/all");
    const result = await response.json();
    if (!response.ok) throw new Error("Network response was not ok");
    
    customerData = result.data.map((v) => ({
      customerName: v.customerName,
      contact1: v.contact1,
      address: v.address,
      balance: v.balance,
    }));
  } catch (error) {
    console.error("Error fetching customer list:", error);
  }
}

// Handle input typing - search by contact or name
searchContactInput.addEventListener("input", () => {
  const query = searchContactInput.value.toLowerCase().trim();
  contactSuggestionList.innerHTML = "";
  activeCustomerIndex = -1;

  if (query === "") {
    contactSuggestionList.classList.add("hidden");
    return;
  }

  // Filter by contact or customer name
  filteredCustomers = customerData.filter(
    (item) =>
      item.contact1.toLowerCase().includes(query) ||
      item.customerName.toLowerCase().includes(query)
  );

  if (filteredCustomers.length === 0) {
    contactSuggestionList.classList.add("hidden");
    return;
  }

  // Show results (name + contact + balance)
  filteredCustomers.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="flex justify-between items-center">
        <div>
          <span class="font-medium">${item.customerName}</span>
          <span class="text-gray-500 text-sm ml-2">${item.contact1}</span>
        </div>
        <span class="text-red-600 text-sm font-semibold">Rs ${item.balance || 0}</span>
      </div>
    `;
    li.className = "px-3 py-2 cursor-pointer hover:bg-orange-100 rounded-lg";

    li.addEventListener("click", () => selectCustomerContact(item));

    contactSuggestionList.appendChild(li);
  });

  contactSuggestionList.classList.remove("hidden");
});

// Keyboard navigation
searchContactInput.addEventListener("keydown", (e) => {
  const items = contactSuggestionList.querySelectorAll("li");
  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeCustomerIndex = (activeCustomerIndex + 1) % items.length;
    updateActiveCustomer(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeCustomerIndex = (activeCustomerIndex - 1 + items.length) % items.length;
    updateActiveCustomer(items);
  } else if (e.key === "Enter" && activeCustomerIndex >= 0) {
    e.preventDefault();
    selectCustomerContact(filteredCustomers[activeCustomerIndex]);
  }
});

function updateActiveCustomer(items) {
  items.forEach((item, i) => {
    if (i === activeCustomerIndex) {
      item.classList.add("bg-orange-100");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("bg-orange-100");
    }
  });
}

// Select customer and set contact
function selectCustomerContact(customer) {
  searchContactInput.value = customer.contact1;
  contactSuggestionList.classList.add("hidden");
}

// Hide suggestion list when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest("#searchContact")) {
    contactSuggestionList.classList.add("hidden");
  }
});
