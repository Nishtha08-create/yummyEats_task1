// Function to show a temporary notification banner and handle redirection
function showNotification(message, type, redirect = false) {
    // 1. Create the notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`; 
    notification.textContent = message;

    // 2. Add styles (you should move these to styles.css)
    notification.style.cssText = `
        position: fixed;
        top: 70px; 
        left: 50%;
        transform: translateX(-50%);
        padding: 15px 30px;
        border-radius: 8px;
        z-index: 1001;
        color: white;
        font-weight: bold;
        transition: opacity 0.5s ease-in-out;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        background-color: ${type === 'success' ? '#2ecc71' : '#e74c3c'};
    `;

    // 3. Append to body
    document.body.appendChild(notification);

    // 4. Remove after 3 seconds and redirect if needed
    setTimeout(() => {
        // notification.style.opacity = '0'; // Optional: fade out
        notification.remove();
        if (redirect) {
            window.location.href = 'index.html'; 
        }
    }, 3000);
}

// Function to handle Sign Up
function handleSignup(event) {
    event.preventDefault(); // Stop form submission

    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    let users = JSON.parse(localStorage.getItem('users')) || [];

    // Check if user already exists
    const userExists = users.some(user => user.email === email);

    if (userExists) {
        showNotification("This email is already registered.", 'error');
        return;
    }

    // Add new user
    const newUser = { name, email, password };
    users.push(newUser);

    // Store updated users array back into localStorage
    localStorage.setItem('users', JSON.stringify(users));

    // Show success message and redirect to home
    showNotification("Your account has been created successfully!", 'success', true);

    // Clear the form
    document.getElementById('signupForm').reset();
}

// Function to handle Login
function handleLogin(event) {
    event.preventDefault(); // Stop form submission

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Find the user with matching email and password
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Set flags and store user info in localStorage
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('loggedInUser', JSON.stringify({ name: user.name, email: user.email }));
        
        // Use session storage for a temporary message flag
        sessionStorage.setItem('loginMessage', 'Logged in successfully!');

        // Redirect to home page immediately
        window.location.href = 'index.html'; 
    } else {
        showNotification("Invalid email or password.", 'error');
    }
}

// Function to handle Logout
function handleLogout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loggedInUser');
    // Clear temporary flags as well
    sessionStorage.removeItem('loginMessage');
    
    // Redirect to home page
    window.location.href = 'index.html';
}


// Function to update the Navbar based on Login status
function updateNavbar() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userActions = document.querySelector('.user-actions');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (isLoggedIn && userActions && loggedInUser) {
        // Change Login/Signup buttons to Welcome and Logout button
        userActions.innerHTML = `
            <span style="margin-right: 15px; color: var(--primary-color); font-weight: 600;">👋 Hi, ${loggedInUser.name.split(' ')[0]}!</span>
            <a href="#" class="btn primary-btn" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
        `;
    } else if (userActions) {
         // Ensure default Login/Signup links are correct (in case they were changed by JS before)
         userActions.innerHTML = `
             <a href="login.html" class="btn primary-btn"><i class="fas fa-sign-in-alt"></i> Login</a>
             <a href="signup.html" class="btn secondary-btn"><i class="fas fa-user-plus"></i> Sign Up</a>
         `;
    }
}

// Function to check for and display post-login message on the Home page
function checkAndDisplayLoginMessage() {
    const loginMessage = sessionStorage.getItem('loginMessage');
    const currentPage = window.location.pathname;

    // Check if we are on the home page and if there is a message
    if (loginMessage && (currentPage.endsWith('index.html') || currentPage.endsWith('/'))) {
        showNotification(loginMessage, 'success');
        sessionStorage.removeItem('loginMessage'); // Remove the message so it doesn't show again
    }
}

// Run checks and attach scroll handler when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Logic (already existing)
    const navbar = document.getElementById('navbar');
    const SCROLL_THRESHOLD = 60;
    
    function handleScroll() {
        if (window.scrollY > SCROLL_THRESHOLD) {
            if (!navbar.classList.contains('scrolled')) {
                navbar.classList.add('scrolled');
            }
        } else {
            if (navbar.classList.contains('scrolled')) {
                navbar.classList.remove('scrolled');
            }
        }
    }
    window.addEventListener('scroll', handleScroll);
    handleScroll();

    // NEW AUTH LOGIC
    updateNavbar(); // Update navbar immediately on load
    checkAndDisplayLoginMessage(); // Display success message if redirected from login
});