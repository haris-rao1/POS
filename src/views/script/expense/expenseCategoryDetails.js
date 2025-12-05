
document.getElementById("expenseForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());
  
    const response = await fetch("/expenses/expense-category", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  
    const result = await response.json();
  
    if (response.ok) {
      Swal.fire("Success", result.message, "success");
      this.reset();
      fetchExpenseCategories();
    } else {
      Swal.fire("Error", result.message, "error");
    }
  });
  
  // Fetch categories and update table
  async function fetchExpenseCategories() {
    const response = await fetch("/expenses/expense-category/all");
    const { data } = await response.json();
    const table = document.getElementById("expenseTable");
    table.innerHTML = data.map(category => `
      <tr class="border-t text-gray-700">
        <td class="p-3">${category.name}</td>
        <td class="p-3">${category.subCategory}</td>
        <td class="p-3">${new Date(category.updatedAt).toLocaleDateString()}</td>
        <td class="p-3  gap-4">
          <img src="/delete.svg" class="cursor-pointer w-6 h-6 hover:opacity-75 transition transform hover:scale-110" onclick="deleteExpenseCategory('${category.name.replace(/'/g, "\\'")}')">
        </td>
      </tr> 
    `).join("");
  }
  
  fetchExpenseCategories();
  
  // Delete category
  async function deleteExpenseCategory(name) {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `Delete ${name}? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
  
    if (confirm.isConfirmed) {
      const response = await fetch("/expenses/expense-category/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
  
      const result = await response.json();
      if (response.ok) {
        Swal.fire("Deleted", result.message, "success");
        fetchExpenseCategories();
      } else {
        Swal.fire("Error", result.message, "error");
      }
    }
  }
  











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
  } catch (error) {
    console.error("Error loading expense categories:", error);
  }
});

// Filter and display suggestions
function filterExpenseCategorySuggestions(event) {
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById("expenseCategorySuggestionsList");
  // Clear existing suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (!query) return;

  const filteredItems = allexpenseCategorys.filter(item =>
    item.toLowerCase().includes(query)
  );

  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      // Highlight matched text
      li.innerHTML = item.replace(
        new RegExp(query, "gi"),
        (match) => `<strong class="text-blue-600">${match}</strong>`
      );
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");

      // On click, select the item
      li.addEventListener("click", () => {
        document.getElementById("name").value = item;
        suggestionsList.classList.add("hidden");
      });

      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const inputBox = document.getElementById("name");
  const suggestionsList = document.getElementById("expenseCategorySuggestionsList");

  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
    suggestionsList.classList.add("hidden");
  }
});
