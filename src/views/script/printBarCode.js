let allItems = [];
    let currentBarcode = "";

   // --- Product name suggestions ---
window.onload = async function () {
  try {
    const response = await fetch(`/inventory/productNames`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to load product list");
    allItems = data.data.items;
  } catch (error) {
    console.error("Error loading products:", error);
  }
};

function filterSuggestions(event) {
  const input = event.target;
  const query = input.value.trim().toLowerCase();
  const suggestionsList = input.parentElement.querySelector(".suggestions-list");
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");
  if (query.length === 0) return;
  const filteredItems = allItems.filter(item => item.productName.toLowerCase().includes(query));
  if (filteredItems.length > 0) {
    filteredItems.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item.productName;
      li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");
      li.addEventListener("click", () => {
        input.value = item.productName;
        suggestionsList.classList.add("hidden");
        
fetchStockData();
});
suggestionsList.appendChild(li);
});
    suggestionsList.classList.remove("hidden");
  }
}

    // Fetch stock and barcode
    async function fetchStockData() {
      const productName = document.getElementById("productName").value.trim();
      if (productName === "") return;

      try {
        const response = await fetch(`/inventory/specificStock/${encodeURIComponent(productName)}`);
        if (!response.ok) throw new Error("Stock data not found");
        const data = await response.json();

        const stock = data.data;
        if (stock && stock.barcode) {
          currentBarcode = stock.barcode;

          // Preview barcode
          const previewContainer = document.getElementById("printArea");
          previewContainer.innerHTML = `<svg id="barcodePreview"></svg>`;
          JsBarcode("#barcodePreview", currentBarcode, {
            format: "CODE128",
            lineColor: "#000",
            width: 2,
            height: 60,
            displayValue: true
          });
        }
      } catch (error) {
        console.error("Error fetching stock:", error);
      }
    }

    // Print multiple barcodes
    function printBarcodes() {
      const copies = parseInt(document.getElementById("copies").value) || 1;
      const printArea = document.getElementById("printArea");

      if (!currentBarcode) {
        alert("No barcode loaded yet!");
        return;
      }

      printArea.innerHTML = "";

      for (let i = 0; i < copies; i++) {
        const container = document.createElement('div');
        container.className = 'barcode-container';

        const svg = document.createElement('svg');
        svg.className = 'barcode-img';
        svg.setAttribute('jsbarcode-format', 'CODE128');
        svg.setAttribute('jsbarcode-value', currentBarcode);
        svg.setAttribute('jsbarcode-textmargin', '0');
        svg.setAttribute('jsbarcode-width', '1.5'); // Optional: bar width
        svg.setAttribute('jsbarcode-height', '40'); // Height in px

        container.appendChild(svg);
        printArea.appendChild(container);

        JsBarcode(svg, currentBarcode, {
          width: 1,      // Bar width
          height: 30,      // Bar height
          displayValue: true,
          fontSize: 10 
        }); 
      } 

      // Open new window for printing
      const printWindow = window.open("", "_blank");
      printWindow.document.write(`
        <html>
        <head><title>Print Barcodes</title></head>
        <body style="display:flex; flex-wrap:wrap; gap:20px; font-family:sans-serif;">
          ${printArea.innerHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }


const input = document.getElementById("barcodeInput");

input.addEventListener("keydown", async function (event) {
  if (event.key === "Enter") {
    event.preventDefault();

    const productName = document.getElementById("productName").value.trim();
    if (productName === "") {
      alert("Enter Product Name");
      return;
    }

    const value = input.value.trim();
    if (value) {
      try {
        const result = await fetch("/inventory/update/barcode", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productName: productName,
            barcode: value,
          }),
        });

        let data = await result.json();
        if (data.error) {
          alert(data.error);
          input.value = "";
        } else {
          alert("Updated Successfully");
          input.value = "";
          document.getElementById("productName").value = "";
        }
      } catch (err) {
        console.error("Request failed", err);
        alert("Something went wrong!");
      }
    }
  }
});