let retrievedSales = [];
document.getElementById("retriveSaleBtn").addEventListener("click", async () => {
    try {
        const response = await fetch('/inventory/retrieveSales');
        const data = await response.json();
        const sales = data.data.data;
        retrievedSales = sales;

        if (!sales.length) {
            return Swal.fire("No Hold Sales", "There are no held sales.", "info");
        }

        // Prepare HTML list for Swal
        let htmlList = "<ul class='text-left space-y-3'>";
        
        sales.forEach((sale, index) => {
            htmlList += `
                <li class="p-2 border rounded cursor-pointer hover:bg-gray-200" 
                    onclick="selectHoldSale('${index}')">
                    <b>Hold #${index + 1}</b> — ${sale.customerName || "No Name"}
                    <br>
                    <span class="text-sm text-gray-600">Total: ${sale.totalAmount}</span>
                </li>
            `;
        });

        htmlList += "</ul>";

        Swal.fire({
            title: "Select a Held Sale",
            html: htmlList,
            showConfirmButton: false,
            width: "450px"
        });

    } catch (error) {
        console.error("Error retrieving sale:", error);
    }
});


async function selectHoldSale(index) {
    try {
        const sale = retrievedSales[index];
        if (!sale) return; 
  
        // 2. Load into your sales form
        document.getElementById("customerName").value = sale.customerName || "";
        document.getElementById("contact1").value = sale.contact1 || "";
        document.getElementById("address").value = sale.address || "";
        document.getElementById("discount").value = sale.discount || 0;

        // Clear old items
        document.getElementById("productList").innerHTML = "";
        soldProducts=sale.soldProducts; 
            updateProductList(); 
        

        updateTotalAmount(); // recalc total

        // 3. Delete the hold sale from DB
        await fetch(`/inventory/holdSale/${sale._id}`, {
            method: "DELETE"
        });
        Swal.close()
    } catch (err) {
        console.error(err);
        Swal.fire("Error", "Could not load sale", "error");
    }
}