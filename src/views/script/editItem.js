const urlParams = new URLSearchParams(window.location.search);
const itemId = urlParams.get('id');
document.addEventListener('DOMContentLoaded', async () => {
  if (!itemId) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No item ID provided in the URL.',
    });
    return;
  }
    fetchProducts();
});

async function fetchProducts() {
  try {
    const response = await fetch("/inventory/productNames"); // <-- change route if needed
    const data = await response.json();

    if (!response.ok) throw new Error(data.message || "Failed to load products");

    allProducts = data.data.items || [];
    (allProducts.forEach(product => {
        if (product.id === itemId) {
            document.getElementById('barcode').value = product.barcode || '';
            document.getElementById('productName').value = product.productName || '';
            document.getElementById('urduName').value = product.urduName || '';
            document.getElementById('primaryUnit').value = product.primaryUnit || '';
            document.getElementById('secondaryUnit').value = product.secondaryUnit || '';
            document.getElementById('conversionRate').value = product.conversionRate || 1;
            document.getElementById('category').value = product.category || '';
            document.getElementById('manufacturer').value = product.manufacturer || '';
            document.getElementById('totalSubQuantity').value = product.totalSubQuantity / product.conversionRate || 0;
            document.getElementById('reorderLevel').value = product.reorderLevel || 0;
            document.getElementById('costPriceSubUnit').value = product.costPriceSubUnit * product.conversionRate || 0;
            document.getElementById('totalAmount').value = product.totalAmount || 0;
            document.getElementById('salePrice1SubUnit').value = product.salePrice1SubUnit * product.conversionRate || 0;
            document.getElementById('salePrice2SubUnit').value = product.salePrice2SubUnit * product.conversionRate || 0;
            document.getElementById('salePrice3SubUnit').value = product.salePrice3SubUnit * product.conversionRate || 0;
            document.getElementById('salePrice4SubUnit').value = product.salePrice4SubUnit * product.conversionRate || 0;
            document.getElementById('salePrice5SubUnit').value = product.salePrice5SubUnit * product.conversionRate || 0;
        }
    }));
  } catch (error) {
    console.error("Error fetching products:", error);
    Swal.fire("Error", "Failed to load product list!", "error");
  }
}


document.getElementById('editItemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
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
    });
    data.totalSubQuantity = Number(data.totalSubQuantity)*data.conversionRate;
    data.costPriceSubUnit = Number(data.costPriceSubUnit)/data.conversionRate;
    data.salePrice1SubUnit = Number(data.salePrice1SubUnit)/data.conversionRate;
    data.salePrice2SubUnit = Number(data.salePrice2SubUnit)/data.conversionRate;
    data.salePrice3SubUnit = Number(data.salePrice3SubUnit)/data.conversionRate;
    data.salePrice4SubUnit = Number(data.salePrice4SubUnit)/data.conversionRate;
    data.salePrice5SubUnit = Number(data.salePrice5SubUnit)/data.conversionRate;
    try {
        const res = await fetch(`/inventory/updateProductName/${itemId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) {
            Swal.fire({
                icon: "success",
                title: "Item Updated!",
                text: `${result.productName || "Item"} updated successfully.`,
                confirmButtonColor: "#4f46e5",
            }).then(() => {
                window.location.href = "/showItems"; // Redirect to items list page
            });
        } else {
            Swal.fire({
                icon: "error",
                title: "Error!",
                text: result.message || "Failed to update item.",
                confirmButtonColor: "#ef4444",
            });
        }
    } catch (err) {
        console.error("Error submitting form:", err);
        Swal.fire({
            icon: "error",
            title: "Server Error",
            text: "An error occurred while updating the item.",
            confirmButtonColor: "#ef4444",
        });
    }
});
