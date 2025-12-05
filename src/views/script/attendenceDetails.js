// Fetch employee details and attendance data
let salaryAmount=0;
let workDoneAmount=0;
const fetchEmployeeAttendance = async (employeeId, month, year) => {
  try {
    const response = await fetch(`/attendence/attendenceDetails/${employeeId}?month=${month}&year=${year}`);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch attendance data');
    }
    const data = await response.json();
    return {
      employee: {
        name: data.data.name,
        role: data.data.role,
        id: data.data.id,
        salaryType: data.data.salaryType
      },
      attendance: data.data.attendance
    };
  } catch (error) {
    console.error('Error fetching data:', error);
    throw error;
  }
};

// Render attendance data
const renderAttendanceData = (attendance) => {
  const container = document.getElementById('attendanceDataContainer');

  if (!attendance || attendance.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8">
        <p class="text-gray-500">No attendance records found for the selected period</p>
      </div>
    `;
    return;
  }

  let html = `
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Work Assignment Amount</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
  `;

  attendance.forEach((record, index) => {
    salaryAmount += record.dailyAmount || 0;
    workDoneAmount += record.workAssignmentAmount || 0;
    html += `
      <tr class="${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}">
        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${(new Date(record.date)).toLocaleDateString()}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${record.attendanceType}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${record.dailyAmount}</td>
        <td class="px-6 py-4 text-sm text-gray-500">${record.workAssignmentAmount || 0}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  container.innerHTML = html;
  document.getElementById('salaryAmount').textContent = `Salary Amount: ${salaryAmount}`;
  document.getElementById('workDoneAmount').textContent = `Work Assignment Amount: ${workDoneAmount}`;
  document.getElementById('profitLose').textContent = workDoneAmount - salaryAmount > 0 ? `Profit: ${workDoneAmount - salaryAmount}` : `Loss: ${salaryAmount - workDoneAmount}`;
};

// Initialize the page
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const employeeId = params.get('id');
  const currentDate = new Date();

  document.getElementById('month').value = currentDate.getMonth() + 1;
  document.getElementById('year').value = currentDate.getFullYear();

  document.getElementById('filterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const month = document.getElementById('month').value;
    const year = document.getElementById('year').value;

    try {
      const { attendance } = await fetchEmployeeAttendance(employeeId, month, year);
      renderAttendanceData(attendance);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Failed to load data',
      });
    }
  });

  try {
    const { attendance } = await fetchEmployeeAttendance(
      employeeId,
      currentDate.getMonth() + 1,
      currentDate.getFullYear()
    );
    renderAttendanceData(attendance);
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.message || 'Failed to load data',
    });
  }
});
