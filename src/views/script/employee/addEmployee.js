document.getElementById("employee-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    // Get form data
    const formData = new FormData(this);
    const submitButton = document.getElementById('submitButton'); // Assume the submit button has this ID
    submitButton.disabled = true; // Disable the button
    submitButton.innerText = 'Processing...'; // Change text to "Processing..."

    try {
      Swal.fire({
        title: 'Submitting...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });    
      const response = await fetch("/employee/addEmployee", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        Swal.fire("Success!", "Employee added successfully!", "success");
        document.getElementById("employee-form").reset();
        document.getElementById("name").classList.remove("border-green-500", "border-red-500");
        document.getElementById("role").classList.remove("border-green-500", "border-red-500");
        document.getElementById("contact1").classList.remove("border-green-500", "border-red-500");
        document.getElementById("cnic").classList.remove("border-green-500", "border-red-500");
        document.getElementById("address").classList.remove("border-green-500", "border-red-500");
        document.getElementById("qualification").classList.remove("border-green-500", "border-red-500");
        document.getElementById("gender").classList.remove("border-green-500", "border-red-500");
        document.getElementById("fatherName").classList.remove("border-green-500", "border-red-500");
        document.getElementById("dateOfJoining").classList.remove("border-green-500", "border-red-500");
        document.getElementById("salaryAmount").classList.remove("border-green-500", "border-red-500");
        document.getElementById("photo").classList.remove("border-green-500", "border-red-500");
        document.getElementById("employee-form").reset();
        resetImagePreview();
        submitButton.innerText = 'Add Staff Member';
        submitButton.disabled = false; // Disable the button
        updateDate()
      } else {
        Swal.fire("Error!", "Failed to add employee!", "error");
      }
    } catch (error) {
      Swal.fire("Error!", error.message || "Something went wrong!", "error");
    }
  }); 

  document.addEventListener("DOMContentLoaded", updateDate)
  function updateDate() {
    let now = new Date();
    now.setHours(now.getHours() + 5); 
    let today = now.toISOString().split("T")[0];
    document.getElementById("dateOfJoining").value = today;
  }; 

  // Set the image preview
function previewImage(event) {
  const file = event.target.files[0];
  if (file) {
      const reader = new FileReader();
      reader.onload = function () {
          const imagePreview = document.getElementById('imagePreview');
          imagePreview.src = reader.result; // Set the Base64 string as the image source
      };
      reader.readAsDataURL(file);
  }
}

  // Reset the image preview
function resetImagePreview() {
  const imagePreview = document.getElementById('imagePreview')
  const fileInput = document.getElementById('photo');
  imagePreview.src = '/profile.jpg'; // Clear the image preview
  fileInput.value = ''; // Clear the file input
}

// Clear image preview on form reset
document.getElementById("employee-form").addEventListener("reset", function () {
  resetImagePreview(); // Clear the image preview
});
















// validations

const cnicInput = document.getElementById('cnic');
if(cnicInput){

  // Add input event listener to dynamically validate input
  cnicInput.addEventListener('input', (e) => {
  // Remove all characters except numbers and dashes
  let value = e.target.value.replace(/[^0-9-]/g, '');

  // Add dashes at specific positions for CNIC format: #####-#######-#
  if (value.length > 5 && value.indexOf('-') !== 5) {
    value = value.slice(0, 5) + '-' + value.slice(5);
  }
  if (value.length > 13 && value.lastIndexOf('-') !== 13) {
    value = value.slice(0, 13) + '-' + value.slice(13);
  }

  // Limit input to 15 characters (11 digits + 2 dashes)
  e.target.value = value.slice(0, 15);

  // Dynamically check for validity
  if (value.match(/^\d{5}-\d{7}-\d{1}/)) {
    cnicInput.classList.add('border-green-500'); // Add green border for valid input
    cnicInput.classList.remove('border-red-500'); // Remove red border
  } else {
    cnicInput.classList.add('border-red-500'); // Add red border for invalid input
    cnicInput.classList.remove('border-green-500'); // Remove green border
  }
});
}




const contactInput = document.getElementById('contact1');
if (contactInput){
  // Add input event listener for contact number formatting
  contactInput.addEventListener('input', (e) => {
  let value = e.target.value.replace(/[^0-9]/g, ''); // Remove all non-numeric characters

  
  // Limit input to 12 characters (4 digits + 1 dash + 7 digits)
  e.target.value = value.slice(0, 11);
  
  // Add dynamic validation (optional)
  if (value.match(/^03\d{9}/)) {
    contactInput.classList.add('border-green-500'); // Valid format
    contactInput.classList.remove('border-red-500'); // Remove invalid indicator
  } else {
    contactInput.classList.add('border-red-500'); // Invalid format
    contactInput.classList.remove('border-green-500'); // Remove valid indicator
  }
});
}