document.getElementById('empId').addEventListener('change',async()=>{
    loademployeeData();
})

async function loademployeeData(){
    const empId=document.getElementById('empId').value;
    const result=await fetch(`/employee/update/get-EmployeeById/${empId}`);
    const empDataJson=await result.json();
    if(empDataJson.statusCode===200){
        const empData=empDataJson.data;
        document.getElementById('name').value=empData.name;
        document.getElementById('salaryAmount').value=empData.salaryAmount;
        document.getElementById('pendingAdvanceAmount').value=empData.advanceAmount;
        loadAdvance(empData.advanceHistory);
    }
}

async function loadAdvance(advanceData) {
    const advanceList = document.getElementById("employee-list");
    advanceList.innerHTML = ``;
    if(!advanceData || advanceData.length===0){
        advanceList.innerHTML = `<tr>
        <td colspan="6" class="text-center font-bold py-2">
          No advance Data Available
        </td>
      </tr>`
    }
    let sr=1;
    advanceData && advanceData.forEach((data) => {
      const row = `<tr class="text-sm">
        <td class="border text-center border-black px-1 py-1">${sr++}</td>
        <td class="border text-center border-black px-1 py-1">${data.advanceAmount}</td>
        <td class="border text-center border-black px-1 py-1">${data.noOfInstallments}</td>
        <td class="border text-center border-black px-1 py-1">${new Date(data.date).toLocaleDateString()}</td>
        <td class="px-3 border border-black text-center py-2">
           <button> <img src="/delete.svg" onclick="handleAdvanceDelete('${data.date}')" />
           </button>
          </td>

        
      </tr>`;
      advanceList.innerHTML += row;
    });
  }
document.getElementById('advanceAmountForm').addEventListener('submit',async(e)=>{
    e.preventDefault();

    const empId=document.getElementById('empId').value;
    const advanceAmount=document.getElementById('advanceAmount').value;
    const noOfInstallments=document.getElementById('noOfInstallments').value;
    if(empId===''||advanceAmount===''||noOfInstallments===''){
        Swal.fire('Error','Please Fill All Fields','error');
        return;
    }
    const result=await fetch(`/employee/advance-salary`,{
        method:'POST',
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify({empId,advanceAmount,noOfInstallments})
    })
    const resultJson=await result.json();
    if(resultJson.statusCode===201){
        Swal.fire('Success','Advance Salary Added Successfully','success');
       document.getElementById('advanceAmountForm').reset();
       document.getElementById('advanceHistory').innerHTML=``;
    }else{
        Swal.fire('Error','Advance Salary Not Added','error');
    }
})



async function handleAdvanceDelete( date) {
    let employeeId=document.getElementById("empId").value;
    Swal.fire({
        title: 'Are you sure?',
        text: 'You want to delete this advance record?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      }).then(async (result) => { 
        if(result.isConfirmed){
    try {
        const response = await fetch(`/employee/deleteAdvance/${employeeId}/${date}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: "success",
                title: "Advance Deleted",
                text: result.message || "Advance Deleted successfully.",
              });
              loademployeeData(); 
        } else {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: result.error|| "Failed to delete advance record.",
              });
        }
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Error",
            text:  "Something went wrong.",
          });
    }
}
})
      }