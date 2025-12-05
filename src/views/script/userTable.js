let users;
document.addEventListener("DOMContentLoaded",loadUsers)    
const createUserForm = document.getElementById("createUserForm"); // replace with your form's actual ID

createUserForm.addEventListener("reset", loadUsers);
    
 async function loadUsers(){
    const response = await fetch("/admin/get-users");
    const jsonData = await response.json();
    const data = jsonData.data;
  users=data;
    setTableData(data);
  };


  function setTableData(data) {
    const userTableBody = document.getElementById("userTableBody");
    userTableBody.innerHTML = data.map((user, index) => `
      <tr>
        <td class="px-4 py-2">${index + 1}</td>
        <td class="px-4 py-2">${user.userName}</td>
        <td class="px-4 py-2">${user.role}</td>
        <td class="px-4 py-2 space-x-2">
          <button onclick="handleEdit('${user._id}')">
            <img src="/edit.svg" alt="edit" />
          </button>
          <button onclick="handleDelete('${user._id}')">
            <img src="/delete.svg" alt="delete" />
          </button>
        </td>
      </tr>
    `).join("");
  }


  async function handleEdit(userId) {
    const user = users.find(user => user._id === userId);
    if (!user) return;
  
    const checkboxHTML = pages.map((page) => {
      const isChecked = Array.isArray(user.allowedPages) && user.allowedPages.includes(page.route) ? "checked" : "";
      return `
        <label style="display: flex; align-items: center; gap: 5px; margin: 5px 0;">
          <input type="checkbox" value="${page.route}" ${isChecked} class="edit-access-checkbox" />
          ${page.label}
        </label>
      `;
    }).join("");
  
    const { value: formValues } = await Swal.fire({
      title: 'Edit User',
      width: 800,
      html: `
        <input id="swal-userName" class="swal2-input" readonly placeholder="Username" value="${user.userName}">
        <input id="swal-password" type="password" class="swal2-input"  placeholder="New Password (leave blank to keep)">
        <label style="margin-left: 15px; display: block;">
          <input type="checkbox" id="togglePassword"> Show Password
        </label>
        <input id="swal-role" class="swal2-input" required placeholder="Role" value="${user.role}">
        <div style="text-align:left; max-height:200px; overflow-y:auto; border:1px solid #ccc; padding:10px; margin-top:10px;">
          <strong>Page Access:</strong>
          ${checkboxHTML}
        </div>
      `,
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const allowedPages = Array.from(
          document.querySelectorAll('.edit-access-checkbox:checked')
        ).map(cb => cb.value);
  
        return {
          userName: document.getElementById('swal-userName').value,
          password: document.getElementById('swal-password').value,
          role: document.getElementById('swal-role').value,
          allowedPages
        };
      },
      didOpen: () => {
        // Setup toggle password visibility
        const togglePassword = document.getElementById('togglePassword');
        const passwordInput = document.getElementById('swal-password');
        togglePassword.addEventListener('change', function () {
          passwordInput.type = this.checked ? 'text' : 'password';
        });
      }
    });
  
    if (formValues) {
      try {
        const response = await fetch(`/admin/update-user/${userId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formValues)
        });
  
        const result = await response.json();
  
        if (result.success) {
          Swal.fire('Updated!', 'User has been updated.', 'success');
          await loadUsers();
        } else {
          Swal.fire('Error!', result.message || 'Could not update user.', 'error');
        }
      } catch (err) {
        console.error(err);
        Swal.fire('Error!', 'Something went wrong.', 'error');
      }
    }
  }
  

  async function handleDelete(userId) {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this user?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    });
  
    if (result.isConfirmed) {
      try {
        const response = await fetch(`/admin/delete-user/${userId}`, {
          method: 'DELETE',
        });
  
        const jsonData = await response.json();
        // Optional: show success message and reload table
        Swal.fire('Deleted!', 'User has been deleted.', 'success');
        users=users.filter(user=>user._id!==userId)
        setTableData(users)
      } catch (error) {
        console.error("Deletion failed:", error);
        Swal.fire('Error!', 'Could not delete user.', 'error');
      }
    }
  }