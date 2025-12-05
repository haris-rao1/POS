    // Form Validation
    const form = document.getElementById('loginForm');
    const inputs = form.elements;
    const submitButton = document.getElementById('login-btn');

    // Enable submit button when all required fields are filled
    form.addEventListener('input', () => {
        submitButton.disabled = !Array.from(inputs).every(input => 
            input.required ? input.value.trim() !== '' : true
        );
    });

    // Password Visibility Toggle
    document.getElementById('togglePassword').addEventListener('click', function() {
        const passwordInput = document.getElementById('password');
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        this.querySelector('i').classList.toggle('fa-eye-slash');
    });

    // Form Submission
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const errorMessage = document.getElementById('error-message');
        
        // Clear previous errors
        errorMessage.classList.add('hidden');
        errorMessage.textContent = '';

        // Show loading state
        submitButton.disabled = true;
        document.getElementById('loading').classList.add('inline-block');
        document.getElementById('loading').classList.remove('hidden');
        document.getElementById('login-text').textContent = "Logging in...";

        try {
            const response = await fetch("/inventory/auth/login", {
                method: "POST", 
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userName: inputs.userName.value.trim(),
                    password: inputs.password.value.trim()
                }),
                credentials: "include" 
            });

            const data = await response.json();
            if (response.ok) {
                window.location.href = "/main";
            } else {
                errorMessage.textContent = data.message || 'Invalid credentials. Please try again.';
                errorMessage.classList.remove('hidden');
                inputs.password.value = '';
                inputs.password.focus();
            }
        } catch (error) {
            errorMessage.textContent = 'Network error. Please check your connection.';
            errorMessage.classList.remove('hidden');
        } finally {
            document.getElementById('loading').classList.add('hidden');
            document.getElementById('loading').classList.remove('inline-block');
            document.getElementById('login-text').textContent = "Login";
            submitButton.disabled = false;
        }
    });