const apiUrl = "/employee";

// ✅ Function to get Employee ID from URL
function getEmployeeIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id"); // Extracts 'id' from ?id=123
}

// ✅ Fetch Employee Data and Populate Form
async function fetchEmployee() {
    const employeeId = getEmployeeIdFromUrl();

    if (!employeeId) {
        Swal.fire('Error', "No Employee ID found in URL.", 'error');
        return;
    } 

    try {
        const response = await fetch(`${apiUrl}/update/get-EmployeeById/${employeeId}`);
        const data = await response.json();

        if (!data) {
            Swal.fire('Error', "Employee not found!", 'error');
            return;
        }

        // Display Form and Fill with Employee Data
        document.getElementById("updateForm").style.display = "block";
        document.getElementById("name").value = data.data.name;
        document.getElementById("fatherName").value = data.data.fatherName;
        document.getElementById("qualification").value = data.data.qualification;
        document.getElementById("gender").value = data.data.gender;
        document.getElementById("role").value = data.data.role;
        document.getElementById("contact1").value = data.data.contact1;
        document.getElementById("dateOfJoining").value = new Date(data.data.dateOfJoining).toISOString().split("T")[0];
        document.getElementById("address").value = data.data.address;
        document.getElementById("salaryAmount").value = data.data.salaryAmount;
        document.getElementById("status").value = data.data.status;
        document.getElementById("dateOfRelieving").value = data.data.dateOfRelieving?new Date(data.data.dateOfRelieving).toLocaleDateString() : "";
        document.getElementById("advanceAmount").value = data.data.advanceAmount;
        document.getElementById("deductionInstallments").value = data.data.deductionInstallments;
        document.getElementById("cnic").value = data.data.cnic;
    } catch (error) {
        Swal.fire('Error', error.message || "Error fetching employee.", 'error');
    }
}

// ✅ Update Employee Data on Form Submission
document.getElementById("updateForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const employeeId = getEmployeeIdFromUrl(); // Get ID from URL

    if (!employeeId) {
        Swal.fire('Error', "Employee ID is missing.", 'error');
        return;
    }

    const updatedData = {
        name: document.getElementById("name").value,
        fatherName: document.getElementById("fatherName").value,
        qualification: document.getElementById("qualification").value,
        role: document.getElementById("role").value,
        contact1: document.getElementById("contact1").value,
        dateOfJoining: document.getElementById("dateOfJoining").value,
        address: document.getElementById("address").value,
        salaryAmount: document.getElementById("salaryAmount").value,
        status: document.getElementById("status").value, 
        dateOfRelieving: document.getElementById("dateOfRelieving").value,
        advanceAmount: document.getElementById("advanceAmount").value,
        deductionInstallments: document.getElementById("deductionInstallments").value,
        gender: document.getElementById("gender").value,
        cnic: document.getElementById("cnic").value,
    };

    try {
        const response = await fetch(`${apiUrl}/update/${employeeId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedData),
        });

        const result = await response.json();

        if (response.ok) {
            Swal.fire('Success', result.message || "Employee updated successfully.", 'success');
        } else {
            Swal.fire('Error', result.message || "Failed to update employee.", 'error');
        }

    } catch (error) {
        Swal.fire('Error', "Error updating employee.", 'error');
    }
});

// ✅ Run Fetch Employee when Page Loads
window.onload = fetchEmployee;
