
//input suggestion logic for product items..............................................


let allBankNames = []; // Stores the full list of bank names

window.onload = async function () {
  try {
    const response = await fetch("/inventory/bankNames");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load bank names");
    }

    allBankNames = data.data.items || []; // Ensure correct structure
  } catch (error) {
    console.error("Error loading bank names:", error);
  }
};

// Function to filter bank name suggestions
function filterBankNameSuggestions(event) {
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById("bankNameSuggestionsList");

  // Clear previous suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (query.length === 0) return; // Don't show suggestions for empty input

  // Filter locally stored bank names
  const filteredItems = allBankNames.filter(item =>
    item.toLowerCase().includes(query)
  );

  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");

      // Click event to fill input field
      li.addEventListener("click", () => {
        document.getElementById("bankName").value = item;
        suggestionsList.classList.add("hidden");
      });

      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const suggestionsList = document.getElementById("bankNameSuggestionsList");
  const inputBox = document.getElementById("bankName");

  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
    suggestionsList.classList.add("hidden");
  }
});






function filterBankNameSuggestions2(event) {
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById("bankNameSuggestionsList2");

  // Clear previous suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (query.length === 0) return; // Don't show suggestions for empty input

  // Filter locally stored bank names
  const filteredItems = allBankNames.filter(item =>
    item.toLowerCase().includes(query)
  );

  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");

      // Click event to fill input field
      li.addEventListener("click", () => {
        document.getElementById("fromAccount").value = item;
        suggestionsList.classList.add("hidden");
      });

      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const suggestionsList = document.getElementById("bankNameSuggestionsList2");
  const inputBox = document.getElementById("fromAccount");

  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
    suggestionsList.classList.add("hidden");
  }
});







function filterBankNameSuggestions3(event) {
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById("bankNameSuggestionsList3");

  // Clear previous suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (query.length === 0) return; // Don't show suggestions for empty input

  // Filter locally stored bank names
  const filteredItems = allBankNames.filter(item =>
    item.toLowerCase().includes(query)
  );

  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");

      // Click event to fill input field
      li.addEventListener("click", () => {
        document.getElementById("toAccount").value = item;
        suggestionsList.classList.add("hidden");
      });

      suggestionsList.appendChild(li);
    });

    suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const suggestionsList = document.getElementById("bankNameSuggestionsList3");
  const inputBox = document.getElementById("toAccount"); 

  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
    suggestionsList.classList.add("hidden");
  }
});
