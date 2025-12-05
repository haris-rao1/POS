document.getElementById('generateReport').addEventListener('click', async function () {
    const bankName = document.getElementById('bankName').value.trim();
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;

    let apiUrl = `/inventory/expenses/show`; // Base API endpoint

    // Construct query parameters dynamically
    const params = new URLSearchParams();
    if (bankName) params.append('bankName', bankName);
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);

    // Append query parameters if any exist
    if (params.toString()) {
        apiUrl += `?${params.toString()}`;
    }

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        renderExpenseTable(data.data.expenses,data.data.totalSalesProfit); // Update the table

    } catch (error) {
        Swal.fire('Error', error.message, 'error');
    }
});

// Function to update the expense table dynamically
function renderExpenseTable(expenses,totalSalesProfit) {
    const table = document.getElementById("expenseTable");
    const totalExpensesElement = document.getElementById("totalExpenses");
    const totalSaleElement=document.getElementById("totalProfit")

    if (!table || !totalExpensesElement) return;

    if (expenses.length === 0) {
        table.innerHTML = `<tr><td colspan="5" class="text-center p-4">No records found</td></tr>`;
        totalExpensesElement.textContent = "0"; // Set total to 0 when no expenses found
        return;
    }

    // Calculate total expenses by summing up the 'amount' field
    let totalExpenses = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);

    // Render table rows
    table.innerHTML = expenses.map(expense => `
    <tr id="row-${expense.id}">
        <td class="border p-2">${new Date(expense.date).toLocaleDateString()}</td>
        <td class="border p-2">${expense.expanceName || '-'}</td>
        <td class="border p-2">${expense.bankName || '-'}</td>
        <td class="border p-2">${expense.amount}</td>
        <td class="border p-2">${expense.description || '-'}</td> 
        <td class="border px-4 py-2">
            <img src="/delete.svg" class="cursor-pointer hover:opacity-75 transition" onclick="deleteExpanse('${expense.id}')">
        </td>
    </tr>
`).join("");

    // Update total expenses display
    totalExpensesElement.textContent = totalExpenses;
    totalSaleElement.textContent=totalSalesProfit;

    const resultBox = document.getElementById("result");

// Remove previous profit/loss message
resultBox.innerHTML = "";

// Calculate profit/loss and display message
if (totalExpenses > totalSalesProfit) {
    resultBox.innerHTML = `
        <p class="text-lg font-medium text-gray-700">
            Loss: <span class="font-bold text-red-600">${(totalExpenses - totalSalesProfit).toLocaleString()}</span>
        </p>
    `;
} else {
    resultBox.innerHTML = `
        <p class="text-lg font-medium text-gray-700">
            Profit: <span class="font-bold text-green-600">${(totalSalesProfit - totalExpenses).toLocaleString()}</span>
        </p>
    `;
}
}



async function deleteExpanse(id){
        const confirmDelete = await Swal.fire({
            title: "Are you sure?",
            text: `You are about to delete. This action cannot be undone!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });
    
        if (confirmDelete.isConfirmed) {
            try {
                const response = await fetch(`/inventory/expenses/delete`, {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id }),
                });
    
                const result = await response.json();
                if (response.ok) {
                    Swal.fire("Deleted!", result.message, "success");
                    // Remove the deleted row from the table dynamically
                const rowToDelete = document.getElementById(`row-${id}`);
                if (rowToDelete) {
                    rowToDelete.remove();
                }

                // Recalculate total expenses after deletion
                recalculateTotal();

                } else {
                    Swal.fire("Error!", result.message, "error");
                }
            } catch (error) {
                Swal.fire("Error!", "Something went wrong.", "error");
            }
        }
    }



    function recalculateTotal() {
        const rows = document.querySelectorAll("#expenseTable tr");
        let totalExpenses = 0;
    
        rows.forEach(row => {
            const amountCell = row.children[3]; // The 4th column (index 3) contains the amount
            if (amountCell) {
                totalExpenses += parseInt(amountCell.textContent) || 0;
            }
        });
    // Get the total sales profit from the UI
    const totalSalesProfit = parseInt(document.getElementById("totalProfit").textContent) || 0;
        document.getElementById("totalExpenses").textContent = totalExpenses;
        const resultBox = document.getElementById("result");
        // Calculate profit/loss and display message
if (totalExpenses > totalSalesProfit) {
    resultBox.innerHTML = `
    <p class="text-lg font-medium text-gray-700">
        Loss: <span class="font-bold text-red-600">${(totalExpenses - totalSalesProfit).toLocaleString()}</span>
    </p>
`;
} else {
    resultBox.innerHTML = `
    <p class="text-lg font-medium text-gray-700">
        Profit: <span class="font-bold text-green-600">${(totalSalesProfit - totalExpenses).toLocaleString()}</span>
    </p>
    `;
}
    }

function updateExpanse(id){
    window.location.href = `/updateExpense?expenseId=${id}`;
}   

