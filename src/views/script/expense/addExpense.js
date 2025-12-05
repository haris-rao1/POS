document.addEventListener("DOMContentLoaded", () => {
  updateDate();

  // Form submit handler
  document.getElementById("expenseForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    Swal.fire({
      title: "Submitting...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const response = await fetch("/expenses/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        document.getElementById("subCategory").innerHTML = "";
        this.reset();
        updateDate();

        Swal.fire("Success", result.message || "Expense added successfully.", "success");

        // Optional: reset any green border styles (if added somewhere else)
        ["date", "expenseCategory", "amount", "description"].forEach(id => {
          document.getElementById(id)?.classList.remove("border-green-500");
        });
      } else {
        Swal.fire("Error", result.message || "Something went wrong.", "error");
      }
    } catch (error) {
      Swal.fire("Error", error.message || "An error occurred.", "error");
    }
  });

  // Amount input validation
  document.getElementById("amount").addEventListener("input", function () {
    if (this.value < 0) this.value = 0;
  });
});

// Set today's date in PST (UTC+5)
function updateDate() {
  const now = new Date();
  now.setHours(now.getHours() + 5); // Pakistan Standard Time adjustment
  const today = now.toISOString().split("T")[0];
  const dateInput = document.getElementById("date");
  if (dateInput) dateInput.value = today;
}
