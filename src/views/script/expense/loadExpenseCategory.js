let allexpenseCategorys = []; // Stores the list of expense categories

// Load categories when the window loads
window.addEventListener("load", async () => {
  try {
    const response = await fetch("/expenses/expense-category/names");
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Failed to load expense categories");
    }

    allexpenseCategorys = data.data.items || [];
    populateExpenseCategoryDropdown();
  } catch (error) {
    console.error("Error loading expense categories:", error);
  }
});

// Filter and display suggestions
function filterExpenseCategorySuggestions(event) {
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById(
    "expenseCategorySuggestionsList"
  );

  // Clear existing suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (!query) return;

  const filteredItems = allexpenseCategorys.filter((item) =>
    item.toLowerCase().includes(query)
  );

  if (filteredItems.length > 0) {
    filteredItems.forEach((item) => {
      const li = document.createElement("li");
      // Highlight matched text
      li.innerHTML = item.replace(
        new RegExp(query, "gi"),
        (match) => `<strong class="text-blue-600">${match}</strong>`
      );
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");
      // On click, select the item
      li.addEventListener("click", () => {
        document.getElementById("expenseCategory").value = item;
        suggestionsList.classList.add("hidden");
        fetchAndPopulateSubCategories(item); // ⬅️ Trigger fetch immediately
      });
      suggestionsList.appendChild(li);
    });
    suggestionsList.classList.remove("hidden");
  }
}


// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const inputBox = document.getElementById("expenseCategory");
  const suggestionsList = document.getElementById(
    "expenseCategorySuggestionsList"
  );
if(suggestionsList){
  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
    suggestionsList.classList.add("hidden");
  }
}
});


function populateExpenseCategoryDropdown() {
  const select = document.getElementById("expenseCategory");
  allexpenseCategorys.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}


//subcategory 
const expenseCategoryInput = document.getElementById("expenseCategory");
const subCategorySelect = document.getElementById("subCategory");

async function fetchAndPopulateSubCategories(name) {
  if (!name) return;

  try {
    const response = await fetch(`/expenses/expense-subcategory?name=${encodeURIComponent(name)}`);
    const result = await response.json();

    subCategorySelect.innerHTML = ""; // Clear existing options

    if (result?.data?.subCategory?.length > 0) {
      result.data.subCategory.forEach(sub => {
        const option = document.createElement("option");
        option.value = sub;
        option.textContent = sub;
        subCategorySelect.appendChild(option);
      });
    } else {
      const option = document.createElement("option");
      option.textContent = "No subcategories found";
      option.disabled = true;
      subCategorySelect.appendChild(option);
    }
  } catch (err) {
    console.error("Error fetching subcategories:", err);
  }
}


expenseCategoryInput.addEventListener("blur", () => {
  const name = expenseCategoryInput.value.trim();
  fetchAndPopulateSubCategories(name);
});