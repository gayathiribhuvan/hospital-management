document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginCard = document.getElementById('loginCard');
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('passwordToggle');
    const errorMessage = document.getElementById('errorMessage');

    // Mock credentials
    const credentials = {
        'admin@hospital.com': { password: 'admin123', role: 'Admin' },
        'doctor@hospital.com': { password: 'doc123', role: 'Doctor' },
        'reception@hospital.com': { password: 'rec123', role: 'Receptionist' }
    };

    // Redirect if already logged in
    const user = JSON.parse(localStorage.getItem('hms_user'));
    if (user && user.loggedIn) {
        window.location.href = 'index.html';
    }

    // Toggle password visibility
    passwordToggle.addEventListener('click', () => {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        passwordToggle.classList.toggle('fa-eye');
        passwordToggle.classList.toggle('fa-eye-slash');
    });

    // Handle form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = passwordInput.value;
        const role = document.getElementById('role').value;

        const userFound = credentials[email];

        if (userFound && userFound.password === password && userFound.role === role) {
            // Successful login
            const userData = {
                email: email,
                role: role,
                loggedIn: true
            };
            
            localStorage.setItem('hms_user', JSON.stringify(userData));
            
            // Success feedback
            loginForm.querySelector('button').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 800);
        } else {
            // Error handling
            errorMessage.style.display = 'block';
            loginCard.classList.add('shake');
            setTimeout(() => loginCard.classList.remove('shake'), 500);
        }
    });

    // Hide error message when user starts typing
    ['email', 'password', 'role'].forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            errorMessage.style.display = 'none';
        });
    });
});
