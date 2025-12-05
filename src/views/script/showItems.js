
const productTableBody = document.getElementById("productTableBody");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");

let allProducts = [];

//  Fetch products from backend
async function fetchProducts() {
  try {
    const response = await fetch("/inventory/productNames"); // <-- change route if needed
    const data = await response.json();

    if (!response.ok) throw new Error(data.message || "Failed to load products");

    allProducts = data.data.items || [];
    renderProducts(allProducts);
  } catch (error) {
    console.error("Error fetching products:", error);
    Swal.fire("Error", "Failed to load product list!", "error");
  }
}

//  Render products in table
function renderProducts(products) {
  productTableBody.innerHTML = "";

  if (products.length === 0) {
    productTableBody.innerHTML = `
      <tr>
        <td colspan="10" class="text-center py-6 text-gray-500">No products found.</td>
      </tr>
    `;
    return;
  }

  products.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-gray-50 transition";
    tr.innerHTML = `
      <td class="px-4 py-3">${index + 1}</td>
      <td class="px-4 py-3 font-semibold text-gray-800">${item.productName || "-"}</td>
      <td class="px-4 py-3 font-semibold text-gray-800">${item.urduName || "-"}</td>
      <td class="px-4 py-3">${item.category || "-"}</td>
      <td class="px-4 py-3">${item.manufacturer || "-"}</td>
      <td class="px-4 py-3">${item.primaryUnit || "-"}</td>
      <td class="px-4 py-3">${item.secondaryUnit || "-"}</td>
      <td class="px-4 py-3">${item.costPriceSubUnit * item.conversionRate || 0}</td>  
      <td class="px-4 py-3">${item.salePrice1SubUnit * item.conversionRate || 0}</td>
      <td class="px-4 py-3">${item.salePrice2SubUnit * item.conversionRate || 0}</td>
      <td class="px-4 py-3">${item.salePrice3SubUnit * item.conversionRate || 0}</td> 
      <td class="px-4 py-3">${item.salePrice4SubUnit * item.conversionRate || 0}</td>
      <td class="px-4 py-3">${item.salePrice5SubUnit * item.conversionRate || 0}</td>
      <td class="px-4 py-3">${item.reorderLevel || "-"}</td>
      <td class="px-4 py-3 flex gap-2">
        <button class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-xs edit-btn"  onclick="editProduct('${item.id}')">Edit</button>
        <button class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs delete-btn" onclick="deleteProduct('${item.id}')">Delete</button>
      </td>
    `;
    productTableBody.appendChild(tr);
  });
}

//  Search filter
searchInput.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = allProducts.filter(
    (p) =>
      p.productName?.toLowerCase().includes(query) ||
      p.category?.toLowerCase().includes(query) ||
      p.manufacturer?.toLowerCase().includes(query)
  );
  renderProducts(filtered);
});

//  Refresh Button
refreshBtn.addEventListener("click", fetchProducts);

//  Handle  Delete buttons
async function deleteProduct(id) {
  
  if (!id) {
    alert("Error: Product ID not found!");
    return;
  }

  const confirmDelete = await Swal.fire({
    title: "Are you sure?",
    text: "This product will be permanently deleted.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
  });

  if (!confirmDelete.isConfirmed) return;

  try {
    const res = await fetch(`/api/items/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Failed to delete product");

    Swal.fire({
      title: "Deleted!",
      text: data.message,
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
    window.location.reload();
  } catch (err) {
    Swal.fire({
      title: "Error!",
      text: err.message,
      icon: "error",
    });
  }
}


// Handle Edit buttons
function editProduct(id) {
  if (!id) {
    alert("Error: Product ID not found!");
    return;
  }
  window.location.href = `/editItem?id=${id}`;
}
//  Load data on page load
window.addEventListener("DOMContentLoaded", fetchProducts);
