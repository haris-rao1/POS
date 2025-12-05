function markHolidayForAll() {
  const holidayDate = document.getElementById("holidayDate").value;
  const selectedMonth = document.getElementById("monthInput").value;

  if (!holidayDate || !selectedMonth) {
    return alert("Select both the month and holiday date.");
  }

  const [holidayYear, holidayMonth, holidayDay] = holidayDate.split("-").map(Number);
  const [selectedYear, selectedMonthOnly] = selectedMonth.split("-").map(Number);

  if (holidayYear !== selectedYear || holidayMonth !== selectedMonthOnly) {
    return alert("Selected holiday is not in the selected month.");
  }

  const dayIndex = holidayDay - 1; // Day 1 corresponds to index 0

  employeesData.forEach(employee => {
    let attendance = employee.attendance?.split("") || Array(daysInMonth).fill("_");
    attendance[dayIndex] = "H"; // Mark as Holiday
    employee.attendance = attendance.join("");
  });

  renderAttendanceTable(); // Re-render table to show changes
}


    const attendanceOptions = ["_", "P", "A", "L", "H"];
    let employeesData = [];
    let daysInMonth = 31;

    function getDaysInMonth(year, month) {
      return new Date(year, month, 0).getDate();
    }

    async function fetchAttendance() {
  
      const month = document.getElementById("monthInput").value;
      if (!month) return alert("Select  month");

      const [year, mon] = month.split("-").map(Number);
      daysInMonth = getDaysInMonth(year, mon);

      try {
        const res = await fetch(`/api/attendance/employee-data?month=${month}`);
        if (!res.ok) throw new Error("Failed to load attendance");
        employeesData = await res.json();
        renderAttendanceTable();
      } catch (err) {
          Swal.fire('Error',err.message, 'error');
      }
    }

    function renderAttendanceTable() {
      const container = document.getElementById("attendanceTableContainer");
      const table = document.createElement("table");
      table.className = "min-w-full border border-gray-200 text-sm text-center";
      // Header row
      let header = `<thead class="bg-gray-100 text-xs font-semibold uppercase text-gray-600"><tr>
        <th class="border p-2 sticky top-0 left-0  bg-white z-20">Employee Id</th>
        <th class="border p-2 sticky top-0 left-20 bg-white z-20">Name</th>
        <th class="border p-2 sticky top-0 left-40 bg-white z-20">Role</th>`;
      for (let i = 1; i <= daysInMonth; i++) {
        header += `<th class="border bg-white sticky top-0 z-10 p-2">${i}</th>`;
      }
      header += `
        <th class="border p-1 sticky top-0 z-20 bg-green-100">Total P</th>
        <th class="border p-1 sticky top-0 z-20 bg-yellow-100">Total L</th>
        <th class="border p-1 sticky top-0 z-20 bg-red-100">Total A</th>
        <th class="border p-1 sticky top-0 z-20 bg-blue-100">Attendance %</th>
      </tr></thead>`;
      table.innerHTML = header;
      // Body rows
      let body = "<tbody>";
      employeesData.forEach((employee, index) => {
        let attendance = employee.attendance?.split("") || [];
        let totalP = 0, totalL = 0, totalA = 0;
        let row = `<tr class="hover:bg-gray-50">
          <td class="border p-2 font-medium sticky left-0 bg-white z-0">${employee.id}</td>
          <td class="border p-2 font-medium sticky left-20 bg-white z-0">${employee.name}</td>
          <td class="border p-2  left-40 sticky bg-white z-0">${employee.role}</td>`;
        for (let d = 0; d < daysInMonth; d++) {
          const mark = attendance[d] || "_";
          if (mark === "P") totalP++;
          if (mark === "L") totalL++;
          if (mark === "A") totalA++;
          // Background color by mark
          let bgClass = "";
          if (mark === "L") bgClass = "bg-yellow-200";
          if (mark === "H") bgClass = "bg-green-200";
          if (mark === "A") bgClass = "bg-red-200";
          row += `<td class="border p-1 ${bgClass}">
            <select onchange="updateAttendance(${index}, ${d}, this.value)"
              class="border rounded text-sm p-2 py-0.5 focus:outline-none bg-transparent">
              ${attendanceOptions.map(opt => `<option value="${opt}" ${opt === mark ? 'selected' : ''}>${opt}</option>`).join("")}
            </select>
          </td>`;
        }
        const attendancePercent = daysInMonth > 0 ? ((100 - ((totalA + totalL) / daysInMonth) * 100)).toFixed(0) : 0;
        row += `
          <td class="border p-1 bg-green-50 font-semibold">${totalP}</td>
          <td class="border p-1 bg-yellow-50 font-semibold">${totalL}</td>
          <td class="border p-1 bg-red-50 font-semibold">${totalA}</td>
          <td class="border p-1 bg-blue-50 font-semibold">${attendancePercent}%</td>
        </tr>`;
        body += row;
      });
      body += "</tbody>";
      table.innerHTML += body;

      container.innerHTML = "";
      container.appendChild(table);
    }
    function updateAttendance(employeeIndex, dayIndex, value) {
      let attendance = employeesData[employeeIndex].attendance?.split("") || [];
      attendance[dayIndex] = value;
      employeesData[employeeIndex].attendance = attendance.join("");
    }
    async function saveAttendance() {
      const month = document.getElementById("monthInput").value;
      const records = employeesData.map(s => ({ employeeId: s._id, days: s.attendance }));
      try {
        const res = await fetch("/api/attendance/update-employeeAttendence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ month, records })
        });
        if (res.ok) {
          Swal.fire("Success!", "Attendance saved successfully", "success");
        } else {
            Swal.fire('Error',"Failed to save attendance", 'error');
        }
      } catch (err) {
           Swal.fire('Error', "Error saving attendance", 'error');
      }
    }






    document.getElementById("downloadAttendanceReport").addEventListener("click", function () {
      if (!employeesData.length) {
          alert("No attendance data!");
          return;
      }
  
      // Build header row
      const header = ["ID", "Name", "Role"];
      for (let i = 1; i <= daysInMonth; i++) header.push(i.toString());
      header.push("Total P", "Total L", "Total A", "Attendance %");
  
      // Build data rows
      const data = [header];
      employeesData.forEach(employee => {
          let attendance = employee.attendance?.split("") || [];
          let totalP = 0, totalL = 0, totalA = 0;
          const row = [employee.id, employee.name, employee.role];
  
          for (let d = 0; d < daysInMonth; d++) {
              const mark = attendance[d] || "";
              if (mark === "P") totalP++;
              if (mark === "L") totalL++;
              if (mark === "A") totalA++;
              row.push(mark); 
          }
          const attendancePercent = daysInMonth > 0 ? ((100 - ((totalA + totalL) / daysInMonth) * 100)).toFixed(0) : 0;
          row.push(totalP, totalL, totalA, attendancePercent + "%");
          data.push(row);
      });
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Attendance");
      XLSX.writeFile(wb, "attendance_report.xlsx");
  });