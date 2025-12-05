document.getElementById("accountForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    const response = await fetch("/inventory/accounts/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (response.ok) {
        Swal.fire("Success", result.message, "success");
        this.reset();
        fetchAccounts();
    } else {
        Swal.fire("Error", result.message, "error");
    }
});


// Fetch and display accounts
async function fetchAccounts() {
    const response = await fetch("/inventory/accounts/all");
    const { data } = await response.json();
    const table = document.getElementById("accountTable");

    table.innerHTML = data.map(account => `
        <tr class="border-t text-gray-700">
            <td class="p-3">${account.name}</td>
            <td class="p-3">${account.details || "-"}</td>
            <td class="p-3 font-semibold text-green-600">${account.totalAmount}</td>
            <td class="p-3">${new Date(account.lastUpdated).toLocaleDateString()}</td>
            <td class="p-3"><div class="cursor-pointer text-red-600" onclick="statement('${account.name.replace(/'/g, "\\'")}')">Statement</div></td>
            <td class="p-3 flex justify-center items-center gap-4">
    <img src="/delete.svg" class="cursor-pointer w-6 h-6 hover:opacity-75 transition transform hover:scale-110" onclick="deleteAccount('${account.name.replace(/'/g, "\\'")}')">
</td>

        </tr>
    `).join("");
}
fetchAccounts();


//delete the account    

async function deleteAccount(name) {
    const confirmDelete = await Swal.fire({
        title: "Are you sure?",
        text: `You are about to delete ${name}. This action cannot be undone!`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
    });

    if (confirmDelete.isConfirmed) {
        try {
            const response = await fetch(`/inventory/accounts/delete`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });

            const result = await response.json();
            if (response.ok) {
                Swal.fire("Deleted!", result.message, "success");
                fetchAccounts(); // Refresh account list
            } else {
                Swal.fire("Error!", result.message, "error");
            }
        } catch (error) {
            Swal.fire("Error!", "Something went wrong.", "error");
        }
    }
}


function statement(name){
    window.location.href = `/bankStatement?bankName=${encodeURIComponent(name)}`;
}

document.getElementById("transferMoneyButton").addEventListener("click", async () => {
  const { value: formValues } = await Swal.fire({
    title: "💸 Transfer Money",
    html: `
      <div class="flex flex-col text-left">
        <label class="font-semibold text-gray-700">From Account:</label>
        <input id="fromAccount" class="swal2-input" placeholder="Enter old account name" oninput="filterBankNameSuggestions2(event)" />
          <ul id="bankNameSuggestionsList2"
              class="absolute z-20 w-full sm:w-1/2 bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden">
          </ul>

        <label class="font-semibold text-gray-700">To Account:</label>
        <input id="toAccount" class="swal2-input" placeholder="Enter new account name" oninput="filterBankNameSuggestions3(event)" />
          <ul id="bankNameSuggestionsList3"
              class="absolute z-20 w-full sm:w-1/2 bg-white border border-gray-200 rounded-lg shadow-md mt-1 hidden">
          </ul>

        <label class="font-semibold text-gray-700">Transfer Amount:</label>
        <input id="transferAmount" type="number" min="1" class="swal2-input" placeholder="Enter amount">
      </div>
    `,
    confirmButtonText: "Transfer",
    showCancelButton: true,
    focusConfirm: false,
    preConfirm: () => {
      const fromAccount = document.getElementById("fromAccount").value.trim();
      const toAccount = document.getElementById("toAccount").value.trim();
      const transferAmount = Number(document.getElementById("transferAmount").value.trim());

      if (!fromAccount || !toAccount || !transferAmount) {
        Swal.showValidationMessage("⚠️ Please fill all fields correctly");
        return false;
      }

      if (transferAmount <= 0) {
        Swal.showValidationMessage("⚠️ Amount must be greater than 0");
        return false;
      }

      return { fromAccount, toAccount, transferAmount };
    },
  });

  if (formValues) {
    try {
      Swal.fire({
        title: "Processing...",
        text: "Transferring funds...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const res = await fetch("/inventory/transfer-money", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      });

      const data = await res.json();

      if (res.ok) {
        Swal.fire("✅ Success", data.message || "Money transferred successfully!", "success");
      } else {
        Swal.fire("❌ Error", data.message || "Transfer failed.", "error");
      }
    } catch (err) {
      Swal.fire("❌ Error", "Something went wrong while transferring money.", "error");
    }
  }
});