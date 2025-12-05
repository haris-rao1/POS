
document.getElementById("holdSaleBtn").addEventListener("click", () => {
  addHoldData(); 
});


async function addHoldData() {
  try {
    let customerName = document.getElementById("customerName").value || "";
    let contact1 = document.getElementById("contact1").value || "";
    let dateOfSale = document.getElementById("dateOfSale").value || Date.now();
    let address = document.getElementById("address").value || "";
    let discount = parseInt(document.getElementById("discount").value) || 0;
    let paidAmount = parseInt(document.getElementById("paidAmount").value) || 0;
    let saleData = {
      customerName,
      contact1,
      address,
      dateOfSale,
      totalAmount: Number(totalAmount),
      paidAmount: Number(paidAmount),
      discount,
      soldProducts,
    };
    
    if (soldProducts.length <= 0) {
      Swal.fire("Error", "Please enter all required fields", "error");
    }

    Swal.fire({
      title: "Submitting...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });
    const response = await fetch("/inventory/holdsale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saleData),
    });

    const responseData = await response.json();

    if (response.ok) {
      voucherData = responseData.data;

      // Reset input fields
      document.getElementById("customerName").value = "";
      document.getElementById("contact1").value = "";
      document.getElementById("dateOfSale").value = "";
      document.getElementById("paidAmount").value = "";
      document.getElementById("totalSoldAmount").value = "";
      document.querySelector("#productList").innerHTML = ""
      soldProducts = [];
      updateDate();

      Swal.fire({
  title: "Success",
  text: "Holded successfully",
  icon: "success",
  timer: 100,          
  showConfirmButton: false, 
});
    } else {
      console.error("Backend Error:", responseData);
      throw new Error(responseData.message || "Failed to save sale");
    }
  } catch (error) {
    console.error("Error:", error);
    Swal.fire("Error", error.message || JSON.stringify(error), "error");
  }
}