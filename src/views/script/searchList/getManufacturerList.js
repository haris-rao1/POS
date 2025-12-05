
const manufacturerInput = document.getElementById("manufacturer");
const manufacturerSuggestionList = document.getElementById("manufacturerSuggestionList");
let manufacturerData = []; 
let manufacturerFiltered = [];
let manufacturerActiveIndex = -1;

// Fetch all manufacturers
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const response = await fetch("/searchList/manufacturers");
    const result = await response.json();
    if (!response.ok) throw new Error("Network response was not ok");
    //  store entire manufacturer objects
    manufacturerData = result.data.map((v) => ({
      manufacturerName: v.manufacturerName
    }));

  } catch (error) {
    console.error("Error fetching supplier names:", error);
  }
}); 

// Handle input typing
manufacturerInput.addEventListener("input", () => {
  const manufacturerQuery = manufacturerInput.value.toLowerCase().trim();
  manufacturerSuggestionList.innerHTML = "";
  manufacturerActiveIndex = -1;

  if (manufacturerQuery === "") {
    manufacturerSuggestionList.classList.add("hidden");
    return;
  }

  //  filter by manufacturer name
  manufacturerFiltered = manufacturerData.filter((item) =>
    item.manufacturerName.toLowerCase().includes(manufacturerQuery)
  );

  if (manufacturerFiltered.length === 0) {
    manufacturerSuggestionList.classList.add("hidden");
    return;
  }

  //  Show results (name + manufacturer)
  manufacturerFiltered.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="flex justify-between">
        <span>${item.manufacturerName}</span>
      </div>
    `;
    li.className =
      "px-3 py-2 cursor-pointer hover:bg-blue-100 rounded-lg";

    li.addEventListener("click", () => selectmanufacturer(item));

    manufacturerSuggestionList.appendChild(li);
  });

  manufacturerSuggestionList.classList.remove("hidden");
});

// Keyboard navigation
manufacturerInput.addEventListener("keydown", (e) => {
  const items = manufacturerSuggestionList.querySelectorAll("li");
  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    
    manufacturerActiveIndex = (manufacturerActiveIndex + 1) % items.length;

    manufacturerUpdateActive(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    manufacturerActiveIndex = (manufacturerActiveIndex - 1 + items.length) % items.length;
    manufacturerUpdateActive(items);
  } else if (e.key === "Enter" && manufacturerActiveIndex >= 0) {
    e.preventDefault();
    selectmanufacturer(manufacturerFiltered[manufacturerActiveIndex]);
  }
});

function manufacturerUpdateActive(items) {
  items.forEach((item, i) => {
    if (i === manufacturerActiveIndex) {
      item.classList.add("bg-blue-100");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("bg-blue-100");
    }
  });
}

//  Helper: Select manufacturer (set name + manufacturer)
function selectmanufacturer(manufacturer) {
  manufacturerInput.value = manufacturer.manufacturerName ;
  if(manufacturerSuggestionList){
    manufacturerSuggestionList.classList.add("hidden");
  }
}

// Hide suggestion list when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest("#manufacturerName")) {
    if(manufacturerSuggestionList){
    manufacturerSuggestionList.classList.add("hidden");
  }
}
});

