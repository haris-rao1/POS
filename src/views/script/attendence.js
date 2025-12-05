// Load employees on page load
let employees = [];
let employee="";
window.onload = async function () {
  try {
    const res = await fetch("/attendence/active");
     employees = await res.json();
  loadMarkedAttendance(today);

  } catch (err) {
    Swal.fire("Error", "Failed to load employees", "error");
  }
};

// After form submission, fetch and display the attendance based on the selected date
async function loadMarkedAttendance(date) {
  try {
    const res = await fetch(`/attendence/marked-today?date=${date}`);
    const data = await res.json();

    const tbody = document.getElementById("markedAttendanceBody");
    tbody.innerHTML = "";

    if (data.length > 0) {
      document.getElementById("markedAttendanceSection").classList.remove("hidden");
    }

    data.forEach(att => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="px-3 py-2">${att.id}</td>
        <td class="px-3 py-2">${att.name}</td>
        <td class="px-3 py-2">${att.attendanceType}</td>
        <td class="px-3 py-2">${att.dailyAmount}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Failed to load marked attendance", err);
  }
}


// Also call this on page load to show already marked attendance for today's date or user-selected date
document.getElementById("date").addEventListener("change", (e) => {
  const selectedDate = e.target.value;
  if (selectedDate) {
    loadMarkedAttendance(selectedDate);
  }
});

// Initial load for today's attendance or any selected date
const today = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
document.getElementById("date").value = today;


document.getElementById("empId").addEventListener("input", async (e) => { 
  const empId = e.target.value;
   employee = employees.find(emp => emp.id == empId);
  if (employee) {
    document.getElementById("empName").value = employee.name;
    document.getElementById("salaryAmount").value = employee.salaryAmount;
  } else {
    document.getElementById("empName").value = "";
  }
  
})

document.getElementById("attendanceStatus").addEventListener("change", (e) => {
  const attendanceStatus = e.target.value;
   if(attendanceStatus === "Absent") {
    document.getElementById("salaryAmount").value = 0;
  }
  else if(attendanceStatus === "Present") {
    document.getElementById("salaryAmount").value = employee.salaryAmount;
  }
  else {
    document.getElementById("salaryAmount").value = employee.salaryAmount / 2;
  }
  
});


const attendanceForm = document.getElementById("attendanceForm");

  attendanceForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const empId = document.getElementById("empId").value.trim();
    const empName = document.getElementById("empName").value.trim();
    const attendanceStatus = document.getElementById("attendanceStatus").value;
    const salaryAmount = document.getElementById("salaryAmount").value.trim();
    const date = document.getElementById("date").value;

    if (!empId || !empName || !salaryAmount || !date) {
      Swal.fire("Missing Fields", "Please fill all required fields!", "warning");
      return;
    }

    try {
      const res = await fetch("/attendence/mark", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          empId,
          empName,
          attendanceStatus,
          salaryAmount,
          date
        })
      });

      const data = await res.json();

      if (res.ok) {
        Swal.fire("Success", data.message || "Attendance marked successfully!", "success");
        // Optionally, update attendance table UI here
        attendanceForm.reset();
      } else {
        Swal.fire("Error", data.message || "Failed to mark attendance", "error");
      }
    } catch (err) {
      Swal.fire("Error", "Something went wrong!", "error");
    }
  });