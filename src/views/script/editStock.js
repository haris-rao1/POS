let productName;

document.addEventListener("DOMContentLoaded", async function () {
  productName = getQueryParam("item");
  if (productName) {
    document.getElementById("productName").value = productName;
    await stockData(productName);
  }
});

function getQueryParam(param) {
  const searchParams = new URLSearchParams(window.location.search);
  return searchParams.get(param);
}

async function stockData(productName) {
  try {
    const response = await fetch(
      `/inventory/specificStock/${encodeURIComponent(productName)}`
    );
    const result = await response.json();

    if (!result || !result.data) {
      console.error("No data received");
      return;
    }
    const stock = result.data;
    // Populate input fields with stock data
    document.getElementById("productName").value = stock.productName || "";
    document.getElementById("primaryUnit").value = stock.primaryUnit || "";
    document.getElementById("secondaryUnit").value = stock.secondaryUnit || "";
    document.getElementById("conversionRate").value = stock.conversionRate || 1;
    document.getElementById("totalSubQuantity").value =
      stock.totalSubQuantity || 0;
    document.getElementById("costPriceUnit").value =
      stock.costPriceSubUnit * stock.conversionRate || 0;
    document.getElementById("salePrice1PerUnit").value =
      stock.salePrice1SubUnit * stock.conversionRate || 0;
    document.getElementById("salePrice2PerUnit").value =
      stock.salePrice2SubUnit * stock.conversionRate || 0;
    document.getElementById("salePrice3PerUnit").value =
      stock.salePrice3SubUnit * stock.conversionRate || 0;
    document.getElementById("salePrice4PerUnit").value =
      stock.salePrice4SubUnit * stock.conversionRate || 0;
    document.getElementById("salePrice5PerUnit").value =
      stock.salePrice5SubUnit * stock.conversionRate || 0;
    document.getElementById("reorderLevel").value = stock.reorderLevel || 0;
  } catch (error) {
    console.error("Error Fetching Data", error);
  }
}

function updateStock(productName) {
  const url = `/inventory/updateStock/${productName}`;
  const formData = {};
  formData.productName = productName;
  formData.primaryUnit = document.getElementById("primaryUnit").value;
  formData.secondaryUnit = document.getElementById("secondaryUnit").value;
  formData.conversionRate =
    parseInt(document.getElementById("conversionRate").value) || 1;
  formData.reorderLevel =
    parseInt(document.getElementById("reorderLevel").value) || 0;
  formData.costPriceSubUnit =
    parseInt(document.getElementById("costPriceUnit").value) /
    parseInt(document.getElementById("conversionRate").value);

    formData.salePrice1SubUnit =
      parseInt(document.getElementById("salePrice1PerUnit").value) /
      parseInt(document.getElementById("conversionRate").value);
    formData.salePrice2SubUnit =
      parseInt(document.getElementById("salePrice2PerUnit").value) /
      parseInt(document.getElementById("conversionRate").value);
    formData.salePrice3SubUnit =
      parseInt(document.getElementById("salePrice3PerUnit").value) /
      parseInt(document.getElementById("conversionRate").value);
    formData.salePrice4SubUnit =
      parseInt(document.getElementById("salePrice4PerUnit").value) /
      parseInt(document.getElementById("conversionRate").value);
    formData.salePrice5SubUnit =
      parseInt(document.getElementById("salePrice5PerUnit").value) /
      parseInt(document.getElementById("conversionRate").value);
  formData.totalSubQuantity =
    parseInt(document.getElementById("totalSubQuantity").value) || 0;


  fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  })
    .then((response) => {
      if (response.ok) {
        Swal.fire("Success", "updated!", "success");
      } else {
        throw new Error("Failed to update data");
      }
    })
    .catch((error) => {
      console.error("Error :", error);
    });
}

document.getElementById("submitButton").addEventListener("click", function (e) {
  e.preventDefault();
  updateStock(productName);
});
