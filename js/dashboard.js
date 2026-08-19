// =====================================================
// DASHBOARD JS
// AI RESUME ANALYZER
// =====================================================

console.log("====================================");
console.log("DASHBOARD JS LOADED");
console.log("====================================");


// =====================================================
// API URL
// =====================================================

const API_BASE_URL = "http://127.0.0.1:5000";


// =====================================================
// GET HTML ELEMENTS
// =====================================================

const userName =
    document.getElementById("userName");

const logoutButton =
    document.getElementById("logoutButton");

const historyButton =
    document.getElementById("historyButton");

const resumeFile =
    document.getElementById("resumeFile");

const selectedFile =
    document.getElementById("selectedFile");

const uploadButton =
    document.getElementById("uploadButton");

const uploadMessage =
    document.getElementById("uploadMessage");

const jobDescription =
    document.getElementById("jobDescription");

const analyzeButton =
    document.getElementById("analyzeButton");

const analyzeMessage =
    document.getElementById("analyzeMessage");

const resumeText =
    document.getElementById("resumeText");


// =====================================================
// STORE EXTRACTED RESUME TEXT
// =====================================================

let uploadedResumeText = "";


// =====================================================
// DEBUG
// =====================================================

console.log("resumeFile:", resumeFile);
console.log("selectedFile:", selectedFile);
console.log("uploadButton:", uploadButton);
console.log("jobDescription:", jobDescription);
console.log("analyzeButton:", analyzeButton);
console.log("resumeText:", resumeText);
console.log("historyButton:", historyButton);


// =====================================================
// CHECK REQUIRED ELEMENTS
// =====================================================

if (!resumeFile) {

    console.error(
        "ERROR: #resumeFile was not found in dashboard.html"
    );

}

if (!uploadButton) {

    console.error(
        "ERROR: #uploadButton was not found in dashboard.html"
    );

}

if (!jobDescription) {

    console.error(
        "ERROR: #jobDescription was not found in dashboard.html"
    );

}

if (!analyzeButton) {

    console.error(
        "ERROR: #analyzeButton was not found in dashboard.html"
    );

}


// =====================================================
// LOAD CURRENT USER
// =====================================================

async function loadCurrentUser() {

    console.log(
        "Checking logged-in user..."
    );

    try {

        const response =
            await fetch(
                `${API_BASE_URL}/api/auth/me`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );


        console.log(
            "Auth response:",
            response.status
        );


        if (!response.ok) {

            console.warn(
                "User is not logged in."
            );

            window.location.href =
                "login.html";

            return;

        }


        const data =
            await response.json();


        console.log(
            "Current user:",
            data
        );


        if (
            userName &&
            data.user
        ) {

            userName.textContent =
                `Welcome, ${data.user.name}`;

        }

    }
    catch (error) {

        console.error(
            "USER LOAD ERROR:",
            error
        );

        /*
         * Do not immediately redirect on every
         * connection error.
         *
         * This allows the dashboard to still work
         * while debugging the Flask server.
         */

        if (userName) {

            userName.textContent =
                "Welcome";

        }

    }

}


// =====================================================
// FILE SELECTION
// =====================================================

if (resumeFile) {

    resumeFile.addEventListener(
        "change",
        function () {

            console.log(
                "===================================="
            );

            console.log(
                "FILE CHANGE EVENT"
            );

            console.log(
                "===================================="
            );


            // -----------------------------------------
            // CHECK FILE
            // -----------------------------------------

            if (
                !resumeFile.files ||
                resumeFile.files.length === 0
            ) {

                console.log(
                    "No file selected."
                );


                if (selectedFile) {

                    selectedFile.textContent =
                        "No file selected";

                }

                return;

            }


            // -----------------------------------------
            // GET FILE
            // -----------------------------------------

            const file =
                resumeFile.files[0];


            console.log(
                "Selected file:",
                file
            );


            console.log(
                "File name:",
                file.name
            );


            console.log(
                "File type:",
                file.type
            );


            console.log(
                "File size:",
                file.size
            );


            // -----------------------------------------
            // VALIDATE FILE EXTENSION
            // -----------------------------------------

            const fileName =
                file.name.toLowerCase();


            const isPDF =
                fileName.endsWith(".pdf");


            const isDOCX =
                fileName.endsWith(".docx");


            if (
                !isPDF &&
                !isDOCX
            ) {

                if (selectedFile) {

                    selectedFile.textContent =
                        "Invalid file type";

                }


                if (uploadMessage) {

                    uploadMessage.textContent =
                        "Only PDF and DOCX files are allowed.";

                    uploadMessage.style.color =
                        "red";

                }


                return;

            }


            // -----------------------------------------
            // DISPLAY FILE NAME
            // -----------------------------------------

            if (selectedFile) {

                selectedFile.textContent =
                    file.name;

            }


            // -----------------------------------------
            // CLEAR OLD MESSAGE
            // -----------------------------------------

            if (uploadMessage) {

                uploadMessage.textContent =
                    "";

            }


            console.log(
                "File selected successfully."
            );

        }
    );

}


// =====================================================
// UPLOAD RESUME
// =====================================================

if (uploadButton) {

    uploadButton.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();


            console.log(
                "===================================="
            );

            console.log(
                "UPLOAD BUTTON CLICKED"
            );

            console.log(
                "===================================="
            );


            // -----------------------------------------
            // CHECK FILE INPUT
            // -----------------------------------------

            if (!resumeFile) {

                console.error(
                    "resumeFile element does not exist."
                );

                return;

            }


            // -----------------------------------------
            // GET FILE
            // -----------------------------------------

            if (
                !resumeFile.files ||
                resumeFile.files.length === 0
            ) {

                if (uploadMessage) {

                    uploadMessage.textContent =
                        "Please select a resume first.";

                    uploadMessage.style.color =
                        "red";

                }


                console.error(
                    "NO FILE SELECTED"
                );

                return;

            }


            const file =
                resumeFile.files[0];


            console.log(
                "Uploading file:",
                file.name
            );


            // -----------------------------------------
            // VALIDATE FILE
            // -----------------------------------------

            const fileName =
                file.name.toLowerCase();


            const isPDF =
                fileName.endsWith(".pdf");


            const isDOCX =
                fileName.endsWith(".docx");


            if (
                !isPDF &&
                !isDOCX
            ) {

                if (uploadMessage) {

                    uploadMessage.textContent =
                        "Only PDF and DOCX files are allowed.";

                    uploadMessage.style.color =
                        "red";

                }

                return;

            }


            // -----------------------------------------
            // CREATE FORM DATA
            // -----------------------------------------

            const formData =
                new FormData();


            formData.append(
                "resume",
                file
            );


            console.log(
                "FormData created."
            );


            // -----------------------------------------
            // SHOW LOADING
            // -----------------------------------------

            if (uploadMessage) {

                uploadMessage.textContent =
                    "Uploading resume...";

                uploadMessage.style.color =
                    "black";

            }


            uploadButton.disabled =
                true;


            try {

                console.log(
                    "Sending resume to Flask..."
                );


                const response =
                    await fetch(
                        `${API_BASE_URL}/api/resume/upload`,
                        {
                            method: "POST",
                            credentials: "include",
                            body: formData
                        }
                    );


                console.log(
                    "Upload HTTP status:",
                    response.status
                );


                // -------------------------------------
                // GET RESPONSE
                // -------------------------------------

                let data;


                try {

                    data =
                        await response.json();

                }
                catch (jsonError) {

                    console.error(
                        "Response is not valid JSON:",
                        jsonError
                    );


                    if (uploadMessage) {

                        uploadMessage.textContent =
                            "Server returned an invalid response.";

                        uploadMessage.style.color =
                            "red";

                    }

                    return;

                }


                console.log(
                    "Upload response:",
                    data
                );


                // -------------------------------------
                // SERVER ERROR
                // -------------------------------------

                if (!response.ok) {

                    if (uploadMessage) {

                        uploadMessage.textContent =
                            data.message ||
                            "Resume upload failed.";

                        uploadMessage.style.color =
                            "red";

                    }

                    return;

                }


                // -------------------------------------
                // GET EXTRACTED TEXT
                // -------------------------------------

                uploadedResumeText =
                    data.text || "";


                console.log(
                    "Extracted resume text length:",
                    uploadedResumeText.length
                );


                // -------------------------------------
                // CHECK EXTRACTED TEXT
                // -------------------------------------

                if (
                    !uploadedResumeText ||
                    !uploadedResumeText.trim()
                ) {

                    if (resumeText) {

                        resumeText.textContent =
                            "Resume uploaded, but no text was extracted.";

                    }


                    if (uploadMessage) {

                        uploadMessage.textContent =
                            "Resume uploaded, but no readable text was found.";

                        uploadMessage.style.color =
                            "red";

                    }


                    return;

                }


                // -------------------------------------
                // DISPLAY RESUME TEXT
                // -------------------------------------

                if (resumeText) {

                    resumeText.textContent =
                        uploadedResumeText;

                }


                // -------------------------------------
                // SUCCESS
                // -------------------------------------

                if (uploadMessage) {

                    uploadMessage.textContent =
                        "Resume uploaded successfully.";

                    uploadMessage.style.color =
                        "green";

                }


                console.log(
                    "Resume upload successful."
                );


                // -------------------------------------
                // UPDATE ANALYZE BUTTON
                // -------------------------------------

                updateAnalyzeButton();

            }
            catch (error) {

                console.error(
                    "UPLOAD ERROR:",
                    error
                );


                if (uploadMessage) {

                    uploadMessage.textContent =
                        "Unable to connect to the Flask server.";

                    uploadMessage.style.color =
                        "red";

                }

            }
            finally {

                uploadButton.disabled =
                    false;

            }

        }
    );

}


// =====================================================
// JOB DESCRIPTION INPUT
// =====================================================

if (jobDescription) {

    jobDescription.addEventListener(
        "input",
        function () {

            console.log(
                "Job description changed."
            );


            console.log(
                "Job description length:",
                jobDescription.value.length
            );


            updateAnalyzeButton();

        }
    );

}


// =====================================================
// UPDATE ANALYZE BUTTON
// =====================================================

function updateAnalyzeButton() {

    if (!analyzeButton) {

        return;

    }


    const hasResume =
        uploadedResumeText.trim().length > 0;


    const hasJobDescription =
        jobDescription &&
        jobDescription.value.trim().length > 0;


    analyzeButton.disabled =
        !(
            hasResume &&
            hasJobDescription
        );


    console.log(
        "Analyze button:",
        analyzeButton.disabled
            ? "DISABLED"
            : "ENABLED"
    );

}


// =====================================================
// ANALYZE RESUME
// =====================================================

if (analyzeButton) {

    analyzeButton.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();


            console.log(
                "===================================="
            );

            console.log(
                "ANALYZE BUTTON CLICKED"
            );

            console.log(
                "===================================="
            );


            // -----------------------------------------
            // CHECK RESUME
            // -----------------------------------------

            if (
                !uploadedResumeText ||
                !uploadedResumeText.trim()
            ) {

                if (analyzeMessage) {

                    analyzeMessage.textContent =
                        "Please upload your resume first.";

                    analyzeMessage.style.color =
                        "red";

                }

                return;

            }


            // -----------------------------------------
            // GET JOB DESCRIPTION
            // -----------------------------------------

            const jobText =
                jobDescription
                    ? jobDescription.value.trim()
                    : "";


            console.log(
                "Job description:",
                jobText
            );


            // -----------------------------------------
            // CHECK JOB DESCRIPTION
            // -----------------------------------------

            if (!jobText) {

                if (analyzeMessage) {

                    analyzeMessage.textContent =
                        "Please enter a job description.";

                    analyzeMessage.style.color =
                        "red";

                }

                return;

            }


            // -----------------------------------------
            // MINIMUM JOB DESCRIPTION
            // -----------------------------------------

            if (jobText.length < 20) {

                if (analyzeMessage) {

                    analyzeMessage.textContent =
                        "Please enter a complete job description.";

                    analyzeMessage.style.color =
                        "red";

                }

                return;

            }


            // -----------------------------------------
            // REQUEST DATA
            // -----------------------------------------

            const requestData = {

                resume_text:
                    uploadedResumeText,

                job_description:
                    jobText

            };


            console.log(
                "Request data:",
                requestData
            );


            // -----------------------------------------
            // SHOW LOADING
            // -----------------------------------------

            if (analyzeMessage) {

                analyzeMessage.textContent =
                    "Analyzing resume...";

                analyzeMessage.style.color =
                    "black";

            }


            analyzeButton.disabled =
                true;


            try {

                console.log(
                    "Sending analysis request to Flask..."
                );


                const response =
                    await fetch(
                        `${API_BASE_URL}/api/resume/analyze`,
                        {
                            method: "POST",

                            credentials: "include",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    requestData
                                )
                        }
                    );


                console.log(
                    "Analysis HTTP status:",
                    response.status
                );


                // -------------------------------------
                // READ RESPONSE
                // -------------------------------------

                let data;


                try {

                    data =
                        await response.json();

                }
                catch (jsonError) {

                    console.error(
                        "Invalid JSON response:",
                        jsonError
                    );


                    if (analyzeMessage) {

                        analyzeMessage.textContent =
                            "Flask returned an invalid response.";

                        analyzeMessage.style.color =
                            "red";

                    }

                    return;

                }


                console.log(
                    "Analysis response:",
                    data
                );


                // -------------------------------------
                // SERVER ERROR
                // -------------------------------------

                if (!response.ok) {

                    if (analyzeMessage) {

                        analyzeMessage.textContent =
                            data.message ||
                            "Resume analysis failed.";

                        analyzeMessage.style.color =
                            "red";

                    }

                    return;

                }


                // -------------------------------------
                // CHECK SUCCESS
                // -------------------------------------

                if (
                    data.status !== "success"
                ) {

                    if (analyzeMessage) {

                        analyzeMessage.textContent =
                            data.message ||
                            "Analysis failed.";

                        analyzeMessage.style.color =
                            "red";

                    }

                    return;

                }


                // =================================================
                // SAVE RESULT FOR ANALYSIS PAGE
                // =================================================

                sessionStorage.setItem(
                    "analysisResult",
                    JSON.stringify(data)
                );


                console.log(
                    "Analysis result saved to sessionStorage."
                );


                // =================================================
                // GET RESUME FILE NAME
                // =================================================

                let resumeName =
                    "Resume";


                if (
                    resumeFile &&
                    resumeFile.files &&
                    resumeFile.files.length > 0
                ) {

                    resumeName =
                        resumeFile.files[0].name;

                }


                console.log(
                    "Resume name:",
                    resumeName
                );


                // =================================================
                // CREATE HISTORY ITEM
                // =================================================

                const historyItem = {

                    id:
                        Date.now(),

                    resume_name:
                        resumeName,

                    match_score:
                        data.match_score || 0,

                    matched_keywords:
                        Array.isArray(
                            data.matched_keywords
                        )
                            ? data.matched_keywords
                            : [],

                    missing_keywords:
                        Array.isArray(
                            data.missing_keywords
                        )
                            ? data.missing_keywords
                            : [],

                    recommendations:
                        Array.isArray(
                            data.recommendations
                        )
                            ? data.recommendations
                            : [],

                    resume_word_count:
                        data.resume_word_count || 0,

                    job_description_word_count:
                        data.job_description_word_count || 0,

                    job_description:
                        jobText,

                    date:
                        new Date().toLocaleString(),

                    result:
                        data

                };


                console.log(
                    "Created history item:",
                    historyItem
                );


                // =================================================
                // GET OLD HISTORY
                // =================================================

                let history = [];


                try {

                    const savedHistory =
                        localStorage.getItem(
                            "analysisHistory"
                        );


                    if (savedHistory) {

                        history =
                            JSON.parse(
                                savedHistory
                            );

                    }


                    if (
                        !Array.isArray(history)
                    ) {

                        history = [];

                    }

                }
                catch (historyError) {

                    console.error(
                        "HISTORY READ ERROR:",
                        historyError
                    );

                    history = [];

                }


                // =================================================
                // ADD NEW HISTORY
                // =================================================

                history.unshift(
                    historyItem
                );


                // =================================================
                // SAVE HISTORY
                // =================================================

                localStorage.setItem(
                    "analysisHistory",
                    JSON.stringify(history)
                );


                console.log(
                    "===================================="
                );

                console.log(
                    "HISTORY SAVED SUCCESSFULLY"
                );

                console.log(
                    "History count:",
                    history.length
                );

                console.log(
                    history
                );

                console.log(
                    "===================================="
                );


                // =================================================
                // SUCCESS MESSAGE
                // =================================================

                if (analyzeMessage) {

                    analyzeMessage.textContent =
                        "Resume analyzed successfully. Opening results...";

                    analyzeMessage.style.color =
                        "green";

                }


                // =================================================
                // OPEN ANALYSIS PAGE
                // =================================================

                setTimeout(
                    function () {

                        window.location.href =
                            "analysis.html";

                    },
                    500
                );

            }
            catch (error) {

                console.error(
                    "ANALYSIS ERROR:",
                    error
                );


                if (analyzeMessage) {

                    analyzeMessage.textContent =
                        "Could not reach the Flask server.";

                    analyzeMessage.style.color =
                        "red";

                }

            }
            finally {

                analyzeButton.disabled =
                    false;

            }

        }
    );

}


// =====================================================
// LOGOUT
// =====================================================

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        async function (event) {

            event.preventDefault();


            console.log(
                "Logout clicked."
            );


            try {

                await fetch(
                    `${API_BASE_URL}/api/auth/logout`,
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

            }
            catch (error) {

                console.error(
                    "Logout error:",
                    error
                );

            }


            // Only remove current analysis.
            // Do NOT remove analysisHistory.

            sessionStorage.removeItem(
                "analysisResult"
            );


            window.location.href =
                "login.html";

        }
    );

}


// =====================================================
// HISTORY BUTTON
// =====================================================

if (historyButton) {

    historyButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            console.log(
                "History button clicked."
            );


            window.location.href =
                "history.html";

        }
    );

}


// =====================================================
// INITIALIZE DASHBOARD
// =====================================================

loadCurrentUser();

updateAnalyzeButton();


console.log(
    "===================================="
);

console.log(
    "Dashboard initialization completed."
);

console.log(
    "===================================="
);