
const searchInput1 = document.getElementById("supplierName");
const contactInput1 = document.getElementById("contact1");
const suggestionList1 = document.getElementById("suggestionList1");
const addressInput1 = document.getElementById("address");
 
let data1 = []; 
let filtered1 = []; 
let activeIndex1 = -1; 
let lastPurchaseHistory1 = [];
 
// Fetch all vendors
document.addEventListener("DOMContentLoaded", async () => {
  try { 
    const response = await fetch("/searchList/vendors/all");
    const result = await response.json();

    if (!response.ok) throw new Error("Network response was not ok");
    //  store entire vendor objects
    data1 = result.data.map((v) => ({
      vendorName: v.vendorName,
      contact1: v.contact1,
        address: v.address,
        lastPurchaseHistory1: v.lastPurchaseHistory1,
    }));
  } catch (error) {
    console.error("Error fetching supplier names:", error);
  }
});

// Handle input typing
searchInput1.addEventListener("input", () => {
  const query = searchInput1.value.toLowerCase().trim();
  suggestionList1.innerHTML = "";
  activeIndex1 = -1;

  if (query === "") {
    suggestionList1.classList.add("hidden");
    return;
  }

  //  filter by vendor name
  filtered1 = data1.filter((item) =>
    item.vendorName.toLowerCase().includes(query)
  );

  if (filtered1.length === 0) {
    suggestionList1.classList.add("hidden");
    return;
  }

  //  Show results (name + contact)
  filtered1.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="flex justify-between">
        <span>${item.vendorName}</span>
        <span class="text-gray-500 text-sm">${item.contact1}</span>
      </div>
    `;
    li.className =
      "px-3 py-2 cursor-pointer hover:bg-blue-100 rounded-lg";

    li.addEventListener("click", () => selectVendor(item));

    suggestionList1.appendChild(li);
  });

  suggestionList1.classList.remove("hidden");
});

// Keyboard navigation
searchInput1.addEventListener("keydown", (e) => {
  const items = suggestionList1.querySelectorAll("li");
  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex1 = (activeIndex1 + 1) % items.length;

    vendorUpdateActive(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex1 = (activeIndex1 - 1 + items.length) % items.length;
    vendorUpdateActive(items);
  } else if (e.key === "Enter" && activeIndex1 >= 0) {
    e.preventDefault();
    selectVendor(filtered1[activeIndex1]);
  }
});

function vendorUpdateActive(items) {
  items.forEach((item, i) => {
    if (i === activeIndex1) {
      item.classList.add("bg-blue-100");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("bg-blue-100");
    }
  });
}

//  Helper: Select vendor (set name + contact)
function selectVendor(vendor) {
  searchInput1.value = vendor.vendorName;
  contactInput1.value = vendor.contact1 || "";
  addressInput1.value = vendor.address || "";
  lastPurchaseHistory1 = vendor.lastPurchaseHistory1 || [];
  if(suggestionList1){
    suggestionList1.classList.add("hidden");
  }
}

// Hide suggestion list when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest("#vendorName")) {
    if(suggestionList1){
    suggestionList1.classList.add("hidden");
  }
}
});


document.getElementById("suggestionList1").addEventListener("click",(e)=>{
    const query = e.target.textContent.trim();
    if(query.length===0){
        return;
    }
    if(!lastPurchaseHistory1 || lastPurchaseHistory1.length===0){
        return;
    }

    lastPurchaseHistory1.forEach(item=>{
      if(item.productName === query){
        document.getElementById("lastPrice").textContent = `${item.lastPrice}`;
      }
    })
  })