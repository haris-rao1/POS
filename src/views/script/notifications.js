async function fetchLowStockItems() {
    try {
      const response = await fetch("/inventory/lowStock");
      const result = await response.json(); // Get the full response object
      if (!result.success) { // Check if API returned an error
        throw new Error(result.message || "Failed to fetch stock data");
      }
  
      const lowStockItems = result.data; // Extract 'data' array
  
      const container = document.getElementById("notifications-container");
      container.innerHTML = "";
  
      if (!Array.isArray(lowStockItems) || lowStockItems.length === 0) {
        container.innerHTML = "<p class='text-gray-600'>All stock levels are sufficient.</p>";
        return;
      }
  
      lowStockItems.forEach(item => {
        const notification = document.createElement("div");
        notification.className = "bg-red-100 border border-red-400 p-4 rounded-lg shadow-md flex justify-between items-center";
        notification.innerHTML = `
          <div>
            <p class="text-lg font-semibold">${item.productName}</p>
            <p class="text-gray-700">Total Sub Quantity: ${item.readableStock}</p>
          </div>
          <span class="bg-red-600 text-white px-3 py-1 rounded-lg">Low Stock</span>
        `;
        container.appendChild(notification);
      });
  
    } catch (error) {
      console.error("Error fetching stock data:", error);
      document.getElementById("notifications-container").innerHTML = "<p class='text-red-600'>Error fetching stock data.</p>";
    }
  }
  
  // Fetch stock data on page load
  window.onload = fetchLowStockItems;
  