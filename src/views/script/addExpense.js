document.addEventListener("DOMContentLoaded", updateDate)
function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split("T")[0]; // Format as YYYY-MM-DD
  document.getElementById("date").value = today;
};

document
  .getElementById("expenseForm") 
  .addEventListener("submit", async function (event) {
    event.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    Swal.fire({
      title: "Submitting...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const response = await fetch("/inventory/expenses/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (response.ok) {
        this.reset();
        updateDate()
        Swal.fire("Update!", "Added" || result.message, "success");
        document.getElementById("date").classList.remove("border-green-500");
        document
          .getElementById("expanceName")
          .classList.remove("border-green-500");
        document
          .getElementById("bankName")
          .classList.remove("border-green-500");
        document.getElementById("amount").classList.remove("border-green-500");
        document
          .getElementById("description")
          .classList.remove("border-green-500");
      } else {
        Swal.fire("Error", result.message || "Error", "error");
      }
    } catch (error) {
      Swal.fire("Error", error || "Error", "error");
    }
  });

// Validate amount input
document.getElementById("amount").addEventListener("input", function () {
  let amountInput = document.getElementById("amount");
  if (amountInput.value < 0) {
    amountInput.value = 0;
  }
});
