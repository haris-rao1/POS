document.addEventListener("DOMContentLoaded", loadBankNames);
async function loadBankNames() {
  try {
    const response = await fetch("/inventory/bankNames");
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Failed to load bank names");
    }

    // Adjust this if your backend returns data differently
    const bankNames = result.data?.items || result.items || [];

    const select = document.getElementById("bankName");
    if (!select) {
      console.error("Error: <select id='bankName'> not found in DOM.");
      return;
    }

    // Clear previous options before adding new ones
    

    bankNames.forEach((bank) => {
      const option = document.createElement("option");
      option.value = bank;
      option.textContent = bank;
      select.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading bank names:", error.message);
  }
}