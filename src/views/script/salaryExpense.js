
document.addEventListener("DOMContentLoaded", updateDate)
function updateDate() {
  let now = new Date();
  now.setHours(now.getHours() + 5); // Adjust for Pakistan Standard Time (UTC+5)
  let today = now.toISOString().split("T")[0]; // Format as YYYY-MM-DD
  document.getElementById("date").value = today;
};

document.getElementById("id").addEventListener("input", async () => {
    const employeeId = document.getElementById("id").value;
    
    if (!employeeId) return; // Exit if the field is empty

    try {
        const response = await fetch(`/employee/getEmployeeById/${employeeId}`);
        if (!response.ok) throw new Error("Employee not found");
        
        const employee = await response.json();
        document.getElementById("name").value = employee.data.name; // Display the name
    } catch (error) {
        document.getElementById("name").value = "Not Found"; // Show error message
    }
});


document.getElementById("expenseForm").addEventListener("submit", async (event) => {
    event.preventDefault();
  
    const date = document.getElementById("date").value;
    const id = document.getElementById("id").value;
    const bankName = document.getElementById("bankName").value;
    const name = document.getElementById("name").value;
    const amount = document.getElementById("amount").value;
    const description = document.getElementById("description").value;
  
    try {
      const response = await fetch("/employee/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, id, bankName, amount, description }),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        Swal.fire("Success!", data.message, "success");
        document.getElementById("expenseForm").reset();
      } else {
        Swal.fire("Error", data.message, "error");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      Swal.fire("Error", "Something went wrong", "error");
    }
  });
  