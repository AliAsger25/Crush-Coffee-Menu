const API_BASE_URL = '/api';

document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    const token = localStorage.getItem('adminToken');
    if (token) {
        window.location.href = 'dashboard.html';
    }

    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const submitBtn = loginForm.querySelector('button');

        try {
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            loginError.classList.add('hidden');

            const res = await fetch(`${API_BASE_URL}/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Save token
            localStorage.setItem('adminToken', data.token);
            
            // Redirect to dashboard
            window.location.href = 'dashboard.html';

        } catch (error) {
            loginError.textContent = error.message;
            loginError.classList.remove('hidden');
            submitBtn.textContent = 'Login';
            submitBtn.disabled = false;
        }
    });
});
