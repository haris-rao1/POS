  // /public/script/additem.js

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("addItemForm");
  const conversionRateInput = document.getElementById("conversionRate");
  const primaryQuantityInput = document.getElementById("primaryQuantity");
  const secondaryQuantityInput = document.getElementById("secondaryQuantity");
  const totalSubQuantityInput = document.getElementById("totalSubQuantity");
  const itemAmountInput = form.querySelector('input[name="costPriceSubUnit"]');
  const totalAmountInput = form.querySelector('input[name="totalAmount"]');

  // 🔹 Auto-calculate totalSubQuantity from primary and secondary quantities
  function updateTotalSubQuantity() {
    const conversionRate = parseInt(conversionRateInput.value) || 1;
    const primaryQty = parseInt(primaryQuantityInput.value) || 0;
    const secondaryQty = parseInt(secondaryQuantityInput.value) || 0;
    
    const totalSubQty = (primaryQty * conversionRate) + secondaryQty;
    totalSubQuantityInput.value = totalSubQty;
    
    // Also update total amount
    updateTotal();
  }

  // 🔹 Auto-calculate total amount
  function updateTotal() {
    const qty = parseInt(totalSubQuantityInput.value) || 0;
    const rate = parseFloat(itemAmountInput.value) || 0;
    totalAmountInput.value = (qty * rate);
  }

  // Add event listeners for quantity calculation
  conversionRateInput.addEventListener("input", updateTotalSubQuantity);
  primaryQuantityInput.addEventListener("input", updateTotalSubQuantity);
  secondaryQuantityInput.addEventListener("input", updateTotalSubQuantity);
  itemAmountInput.addEventListener("input", updateTotal);

  // Initialize calculation on page load
  updateTotalSubQuantity();

  // Handle form reset
  form.addEventListener("reset", () => {
    setTimeout(() => {
      primaryQuantityInput.value = 0;
      secondaryQuantityInput.value = 0;
      totalSubQuantityInput.value = 0;
      totalAmountInput.value = "";
    }, 0);
  });

  // 🔹 Handle form submission 
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Collect form data
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Convert numeric values properly
    [
      "conversionRate",
      "totalSubQuantity",
      "costPriceSubUnit",
      "totalAmount",
      "salePrice1SubUnit",
      "salePrice2SubUnit",
      "salePrice3SubUnit",
      "salePrice4SubUnit",
      "salePrice5SubUnit",
      "reorderLevel"
    ].forEach((key) => {
      if (data[key]) data[key] = parseInt(data[key]);
      console.log(data[key]);
    });

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        Swal.fire({
          icon: "success",
          title: "Item Added!",
          text: `${result.productName || "New item"} added successfully.`,
          confirmButtonColor: "#4f46e5",
        });
        form.reset();
        totalAmountInput.value = "";
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: result.message || "Failed to add item.",
          confirmButtonColor: "#ef4444",
        });
      }
    } catch (err) {
      console.error("Error submitting form:", err);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Could not connect to the server. Try again later.",
      });
    }
  });
});


const navInputs = document.querySelectorAll('input[data-nav="true"]');
navInputs.forEach((input, index) => {
  input.addEventListener("keydown", (e) => {
    let targetIndex;
    switch (e.key) {
      case "ArrowRight":
        targetIndex = index + 1;
        break;
      case "ArrowLeft":
        targetIndex = index - 1;
        break;
    }

    if (targetIndex >= 0 && targetIndex < navInputs.length) {
      navInputs[targetIndex].focus();
      e.preventDefault();
    }
  });
});
