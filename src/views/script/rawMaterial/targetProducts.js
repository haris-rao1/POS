// Target Products Management Script

let allProducts = [];

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  setupEventListeners();
});

async function loadProducts() {
  try {
    const response = await fetch("/rawMaterial/target-products");
    if (!response.ok) throw new Error("Failed to fetch products");
    const result = await response.json();
    allProducts = result.data || [];
    displayProducts(allProducts);
  } catch (error) {
    console.error("Error loading products:", error);
    Swal.fire("Error", "Failed to load target products", "error");
  }
}

function setupEventListeners() {
  // Form submit
  document.getElementById("targetProductForm").addEventListener("submit", addProduct);

  // Search filter
  document.getElementById("searchProduct").addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = allProducts.filter(p => p.productName.toLowerCase().includes(query));
    displayProducts(filtered);
  });
}

async function addProduct(e) {
  e.preventDefault();

  const productName = document.getElementById("productName").value.trim();
  const primaryUnit = document.getElementById("primaryUnit").value;
  const secondaryUnit = document.getElementById("secondaryUnit").value;
  const conversionRate = parseInt(document.getElementById("conversionRate").value) || 1;
  const salePrice1SubUnit = parseFloat(document.getElementById("salePrice1SubUnit").value) || 0;
  const salePrice2SubUnit = parseFloat(document.getElementById("salePrice2SubUnit").value) || 0;
  const salePrice3SubUnit = parseFloat(document.getElementById("salePrice3SubUnit").value) || 0;
  const salePrice4SubUnit = parseFloat(document.getElementById("salePrice4SubUnit").value) || 0;
  const salePrice5SubUnit = parseFloat(document.getElementById("salePrice5SubUnit").value) || 0;

  if (!productName || !primaryUnit) {
    Swal.fire("Error", "Product name and primary unit are required", "error");
    return;
  }

  if (salePrice1SubUnit <= 0) {
    Swal.fire("Error", "Sale Price 1 is required", "error");
    return;
  }

  try {
    Swal.fire({
      title: "Adding...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    const response = await fetch("/rawMaterial/target-product", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productName,
        primaryUnit,
        secondaryUnit,
        conversionRate,
        quantity: 1,
        totalSubQuantity: conversionRate,
        costPriceSubUnit: 0,
        salePrice1SubUnit,
        salePrice2SubUnit,
        salePrice3SubUnit,
        salePrice4SubUnit,
        salePrice5SubUnit,
      }),
    });

    const result = await response.json();
    Swal.close();

    if (!response.ok) {
      throw new Error(result.message || "Failed to add product");
    }

    Swal.fire("Success", "Target product added successfully", "success");
    document.getElementById("targetProductForm").reset();
    loadProducts();
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

function displayProducts(products) {
  const tbody = document.getElementById("productTableBody");
  const noData = document.getElementById("noData");

  if (!products || products.length === 0) {
    tbody.innerHTML = "";
    noData.classList.remove("hidden");
    return;
  }

  noData.classList.add("hidden");

  tbody.innerHTML = products
    .map(
      (p) => `
      <tr class="hover:bg-gray-50">
        <td class="p-3 border font-medium">${p.productName}</td>
        <td class="p-3 border text-center">${p.primaryUnit}</td>
        <td class="p-3 border text-center">${p.secondaryUnit || "-"}</td>
        <td class="p-3 border text-center">${p.conversionRate}</td>
        <td class="p-3 border text-center">Rs. ${p.salePrice1SubUnit || 0}</td>
        <td class="p-3 border text-center">Rs. ${p.salePrice2SubUnit || 0}</td>
        <td class="p-3 border text-center">Rs. ${p.salePrice3SubUnit || 0}</td>
        <td class="p-3 border text-center">
          <button onclick="editProduct('${p.productName}')" class="text-blue-600 hover:text-blue-800 mr-2">Edit</button>
          <button onclick="deleteProduct('${p.productName}')" class="text-red-600 hover:text-red-800">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}

async function editProduct(productName) {
  const product = allProducts.find(p => p.productName === productName);
  if (!product) return;

  const { value: formValues } = await Swal.fire({
    title: "Edit Target Product",
    html: `
      <div class="text-left space-y-3">
        <div>
          <label class="block text-sm font-medium mb-1">Product Name</label>
          <input id="swal-productName" class="swal2-input w-full" value="${product.productName}" readonly>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Primary Unit</label>
          <input id="swal-primaryUnit" class="swal2-input w-full" value="${product.primaryUnit}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Secondary Unit</label>
          <input id="swal-secondaryUnit" class="swal2-input w-full" value="${product.secondaryUnit || ""}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Conversion Rate</label>
          <input id="swal-conversionRate" type="number" class="swal2-input w-full" value="${product.conversionRate}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sale Price 1 *</label>
          <input id="swal-salePrice1" type="number" step="0.01" class="swal2-input w-full" value="${product.salePrice1SubUnit || 0}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sale Price 2</label>
          <input id="swal-salePrice2" type="number" step="0.01" class="swal2-input w-full" value="${product.salePrice2SubUnit || 0}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sale Price 3</label>
          <input id="swal-salePrice3" type="number" step="0.01" class="swal2-input w-full" value="${product.salePrice3SubUnit || 0}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sale Price 4</label>
          <input id="swal-salePrice4" type="number" step="0.01" class="swal2-input w-full" value="${product.salePrice4SubUnit || 0}">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sale Price 5</label>
          <input id="swal-salePrice5" type="number" step="0.01" class="swal2-input w-full" value="${product.salePrice5SubUnit || 0}">
        </div>
      </div>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Update",
    preConfirm: () => {
      return {
        primaryUnit: document.getElementById("swal-primaryUnit").value,
        secondaryUnit: document.getElementById("swal-secondaryUnit").value,
        conversionRate: parseInt(document.getElementById("swal-conversionRate").value) || 1,
        salePrice1SubUnit: parseFloat(document.getElementById("swal-salePrice1").value) || 0,
        salePrice2SubUnit: parseFloat(document.getElementById("swal-salePrice2").value) || 0,
        salePrice3SubUnit: parseFloat(document.getElementById("swal-salePrice3").value) || 0,
        salePrice4SubUnit: parseFloat(document.getElementById("swal-salePrice4").value) || 0,
        salePrice5SubUnit: parseFloat(document.getElementById("swal-salePrice5").value) || 0,
      };
    },
  });

  if (formValues) {
    try {
      const response = await fetch(`/rawMaterial/target-product/${encodeURIComponent(productName)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update");
      }

      Swal.fire("Success", "Product updated successfully", "success");
      loadProducts();
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  }
}

async function deleteProduct(productName) {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Delete "${productName}"? This cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  });

  if (result.isConfirmed) {
    try {
      const response = await fetch(`/rawMaterial/target-product/${encodeURIComponent(productName)}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete");
      }

      Swal.fire("Deleted!", "Target product has been deleted.", "success");
      loadProducts();
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  }
}
