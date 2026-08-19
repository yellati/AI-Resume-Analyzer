const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const API_BASE_URL = "http://127.0.0.1:5000";


loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;


    // Clear previous message
    loginMessage.textContent = "";
    loginMessage.style.color = "";


    // Basic validation
    if (!email || !password) {

        loginMessage.textContent =
            "Please enter your email and password.";

        return;
    }


    loginMessage.textContent =
        "Logging in...";


    try {

        const response = await fetch(
            `${API_BASE_URL}/api/auth/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "include",

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );


        const data = await response.json();


        // Login failed
        if (!response.ok) {

            loginMessage.textContent =
                data.message || "Login failed.";

            return;
        }


        // Login successful
        loginMessage.textContent =
            "Login successful. Redirecting...";

        loginMessage.style.color =
            "#16a34a";


        console.log(
            "Login successful:",
            data
        );


        // Redirect to dashboard
        window.location.replace(
            "dashboard.html"
        );


    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        loginMessage.textContent =
            "Unable to connect to the server.";

        loginMessage.style.color =
            "#dc2626";
    }

});