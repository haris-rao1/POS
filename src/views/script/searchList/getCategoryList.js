
const categoryInput = document.getElementById("category");
const categorySuggestionList = document.getElementById("categorySuggestionList");
let categoryData = []; 
let categoryFiltered = [];
let categoryActiveIndex = -1;

// Fetch all categorys
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const response = await fetch("/searchList/categories");
    const result = await response.json();
    if (!response.ok) throw new Error("Network response was not ok");

    //  store entire category objects
    categoryData = result.data.map((v) => ({
      categoryName: v.categoryName
    }));

  } catch (error) {
    console.error("Error fetching supplier names:", error);
  }
}); 

// Handle input typing
categoryInput.addEventListener("input", () => {
  const categoryQuery = categoryInput.value.toLowerCase().trim();
  categorySuggestionList.innerHTML = "";
  categoryActiveIndex = -1;

  if (categoryQuery === "") {
    categorySuggestionList.classList.add("hidden");
    return;
  }

  //  filter by category name
  categoryFiltered = categoryData.filter((item) =>
    item.categoryName.toLowerCase().includes(categoryQuery)
  );

  if (categoryFiltered.length === 0) {
    categorySuggestionList.classList.add("hidden");
    return;
  }

  //  Show results (name + category)
  categoryFiltered.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="flex justify-between">
        <span>${item.categoryName}</span>
      </div>
    `;
    li.className =
      "px-3 py-2 cursor-pointer hover:bg-blue-100 rounded-lg";

    li.addEventListener("click", () => selectCategory(item));

    categorySuggestionList.appendChild(li);
  });

  categorySuggestionList.classList.remove("hidden");
});

// Keyboard navigation
categoryInput.addEventListener("keydown", (e) => {
  const items = categorySuggestionList.querySelectorAll("li");
  if (items.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    
    categoryActiveIndex = (categoryActiveIndex + 1) % items.length;

    categoryUpdateActive(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    categoryActiveIndex = (categoryActiveIndex - 1 + items.length) % items.length;
    categoryUpdateActive(items);
  } else if (e.key === "Enter" && categoryActiveIndex >= 0) {
    e.preventDefault();
    selectCategory(categoryFiltered[categoryActiveIndex]);
  }
});

function categoryUpdateActive(items) {
  items.forEach((item, i) => {
    if (i === categoryActiveIndex) {
      item.classList.add("bg-blue-100");
      item.scrollIntoView({ block: "nearest" });
    } else {
      item.classList.remove("bg-blue-100");
    }
  });
}

//  Helper: Select category (set name + category)
function selectCategory(category) {
  categoryInput.value = category.categoryName ;
  if(categorySuggestionList){
    categorySuggestionList.classList.add("hidden");
  }
}

// Hide suggestion list when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest("#categoryName")) {
    if(categorySuggestionList){
    categorySuggestionList.classList.add("hidden");
  }
}
});

