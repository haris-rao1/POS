// add event listner on input 
function handleInput(event) {
    const input = event.target;
  
    // Check if input has value
    if (input.value.trim()) {
        input.classList.remove('border-gray-300'); // Remove default gray border
        input.classList.add('border-green-500');  // Add green border
    } else {
        input.classList.remove('border-green-500'); // Remove green border if empty
        input.classList.add('border-gray-300');    // Reapply default gray border
    }
  }
  
  const cInput = document.getElementById('contact1') ||document.getElementById('contact');
  if (cInput){
    // Add input event listener for contact number formatting
    cInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/[^0-9]/g, ''); // Remove all non-numeric characters
  
    // Insert dash after the first 4 characters (if not already present)
    if (value.length > 4) {
      value = value.slice(0, 4) + '-' + value.slice(4);
    }
    
    // Limit input to 12 characters (4 digits + 1 dash + 7 digits)
    e.target.value = value.slice(0, 12);
     
    // Add dynamic validation (optional)
    if (value.match(/^03\d{2}-\d{7}/)) {
      cInput.classList.add('border-green-500'); // Valid format
      cInput.classList.remove('border-red-500'); // Remove invalid indicator
    } else {
      cInput.classList.add('border-red-500'); // Invalid format
      cInput.classList.remove('border-green-500'); // Remove valid indicator
    }
  });
  }
  const contactInput2 = document.getElementById('contact2');
  if(contactInput2){
    // Add input event listener for contact number formatting
    contactInput2.addEventListener('input', (e) => {
      let value = e.target.value.replace(/[^0-9]/g, ''); // Remove all non-numeric characters
      
      // Insert dash after the first 4 characters (if not already present)
      if (value.length > 4) {
        value = value.slice(0, 4) + '-' + value.slice(4);
    }
  
    // Limit input to 12 characters (4 digits + 1 dash + 7 digits)
    e.target.value = value.slice(0, 12);
    
    // Add dynamic validation (optional)
    if (value.match(/^03\d{2}-\d{7}/)) {
      contactInput2.classList.add('border-green-500'); // Valid format
      contactInput2.classList.remove('border-red-500'); // Remove invalid indicator
    } else {
      contactInput2.classList.add('border-red-500'); // Invalid format
      contactInput2.classList.remove('border-green-500'); // Remove valid indicator
    }
  });
  } 