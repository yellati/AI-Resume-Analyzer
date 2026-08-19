// =====================================================
// HISTORY PAGE
// AI RESUME ANALYZER
// =====================================================

console.log("====================================");
console.log("HISTORY JS STARTED");
console.log("====================================");


// =====================================================
// HTML ELEMENTS
// =====================================================

const historyList =
    document.getElementById("historyList");

const dashboardButton =
    document.getElementById("dashboardButton");

const clearHistoryButton =
    document.getElementById("clearHistoryButton");


// =====================================================
// CHECK ELEMENTS
// =====================================================

console.log(
    "historyList:",
    historyList
);

console.log(
    "dashboardButton:",
    dashboardButton
);

console.log(
    "clearHistoryButton:",
    clearHistoryButton
);


// =====================================================
// BACK TO DASHBOARD
// =====================================================

if (dashboardButton) {

    dashboardButton.addEventListener(
        "click",
        function () {

            console.log(
                "Back to dashboard clicked"
            );

            window.location.href =
                "dashboard.html";

        }
    );

}


// =====================================================
// GET HISTORY
// =====================================================

function getHistory() {

    console.log(
        "Reading analysis history..."
    );


    let history = [];


    // =================================================
    // FIRST: LOCAL STORAGE
    // =================================================

    const localData =
        localStorage.getItem(
            "analysisHistory"
        );


    console.log(
        "localStorage:",
        localData
    );


    if (localData) {

        try {

            history =
                JSON.parse(
                    localData
                );

        }
        catch (error) {

            console.error(
                "localStorage JSON error:",
                error
            );

            history = [];

        }

    }


    // =================================================
    // SECOND: SESSION STORAGE
    // =================================================

    if (
        !Array.isArray(history) ||
        history.length === 0
    ) {

        const sessionData =
            sessionStorage.getItem(
                "analysisHistory"
            );


        console.log(
            "sessionStorage:",
            sessionData
        );


        if (sessionData) {

            try {

                history =
                    JSON.parse(
                        sessionData
                    );


                // -----------------------------------------
                // MOVE OLD HISTORY TO LOCAL STORAGE
                // -----------------------------------------

                if (
                    Array.isArray(history) &&
                    history.length > 0
                ) {

                    localStorage.setItem(
                        "analysisHistory",
                        JSON.stringify(history)
                    );


                    console.log(
                        "Old session history moved to localStorage."
                    );

                }

            }
            catch (error) {

                console.error(
                    "sessionStorage JSON error:",
                    error
                );

                history = [];

            }

        }

    }


    // =================================================
    // CHECK ARRAY
    // =================================================

    if (!Array.isArray(history)) {

        history = [];

    }


    console.log(
        "FINAL HISTORY:",
        history
    );


    return history;

}


// =====================================================
// DISPLAY HISTORY
// =====================================================

function loadHistory() {

    console.log(
        "Loading history..."
    );


    if (!historyList) {

        console.error(
            "ERROR: historyList not found."
        );

        return;

    }


    const history =
        getHistory();


    // =================================================
    // NO HISTORY
    // =================================================

    if (history.length === 0) {

        historyList.innerHTML = `

            <div class="empty-history">

                <h3>
                    No analysis history found.
                </h3>

                <p>
                    Analyze a resume first,
                    then your result will appear here.
                </p>

            </div>

        `;

        console.log(
            "No history found."
        );

        return;

    }


    // =================================================
    // CLEAR PAGE
    // =================================================

    historyList.innerHTML = "";


    // =================================================
    // DISPLAY EACH RESULT
    // =================================================

    history.forEach(
        function (item, index) {

            console.log(
                "Displaying history item:",
                item
            );


            // =========================================
            // CARD
            // =========================================

            const card =
                document.createElement("div");


            card.className =
                "history-item";


            // =========================================
            // RESUME NAME
            // =========================================

            const title =
                document.createElement("h3");


            title.textContent =
                item.resume_name ||
                item.filename ||
                "Resume";


            card.appendChild(
                title
            );


            // =========================================
            // SCORE
            // =========================================

            const score =
                document.createElement("p");


            const matchScore =
                item.match_score ??
                item.score ??
                0;


            score.textContent =
                `${matchScore}%`;


            score.className =
                "history-score";


            card.appendChild(
                score
            );


            // =========================================
            // DATE
            // =========================================

            const date =
                document.createElement("p");


            date.textContent =
                item.date ||
                item.created_at ||
                "Date not available";


            card.appendChild(
                date
            );


            // =========================================
            // JOB DESCRIPTION
            // =========================================

            const job =
                document.createElement("p");


            const jobDescription =
                item.job_description ||
                item.job_description_preview ||
                "Not available";


            job.textContent =
                "Job Description: " +
                jobDescription;


            card.appendChild(
                job
            );


            // =========================================
            // MATCHED KEYWORDS
            // =========================================

            const matchedTitle =
                document.createElement("strong");


            matchedTitle.textContent =
                "Matched Skills: ";


            card.appendChild(
                matchedTitle
            );


            const matchedContainer =
                document.createElement("span");


            let matched =
                item.matched_keywords ||
                item.matched_skills ||
                [];


            if (!Array.isArray(matched)) {

                matched = [];

            }


            if (matched.length === 0) {

                matchedContainer.textContent =
                    "None";

            }
            else {

                matchedContainer.textContent =
                    matched.join(", ");

            }


            card.appendChild(
                matchedContainer
            );


            // =========================================
            // MISSING KEYWORDS
            // =========================================

            let missing =
                item.missing_keywords ||
                item.missing_skills ||
                [];


            if (!Array.isArray(missing)) {

                missing = [];

            }


            if (missing.length > 0) {

                const missingParagraph =
                    document.createElement("p");


                missingParagraph.textContent =
                    "Missing Keywords: " +
                    missing.join(", ");


                card.appendChild(
                    missingParagraph
                );

            }


            // =========================================
            // BUTTON CONTAINER
            // =========================================

            const buttons =
                document.createElement("div");


            buttons.className =
                "history-buttons";


            // =========================================
            // VIEW RESULT
            // =========================================

            const viewButton =
                document.createElement("button");


            viewButton.type =
                "button";


            viewButton.textContent =
                "View Result";


            viewButton.className =
                "view-button";


            viewButton.addEventListener(
                "click",
                function () {

                    console.log(
                        "Opening history result:",
                        item
                    );


                    // ---------------------------------
                    // GET ORIGINAL RESULT
                    // ---------------------------------

                    const result =
                        item.result ||
                        item;


                    // ---------------------------------
                    // SAVE FOR ANALYSIS PAGE
                    // ---------------------------------

                    sessionStorage.setItem(
                        "analysisResult",
                        JSON.stringify(result)
                    );


                    // ---------------------------------
                    // OPEN ANALYSIS PAGE
                    // ---------------------------------

                    window.location.href =
                        "analysis.html";

                }
            );


            // =========================================
            // DELETE
            // =========================================

            const deleteButton =
                document.createElement("button");


            deleteButton.type =
                "button";


            deleteButton.textContent =
                "Delete";


            deleteButton.className =
                "delete-button";


            deleteButton.addEventListener(
                "click",
                function () {

                    deleteHistory(index);

                }
            );


            // =========================================
            // ADD BUTTONS
            // =========================================

            buttons.appendChild(
                viewButton
            );


            buttons.appendChild(
                deleteButton
            );


            card.appendChild(
                buttons
            );


            // =========================================
            // ADD CARD
            // =========================================

            historyList.appendChild(
                card
            );

        }
    );


    console.log(
        "History displayed successfully."
    );

}


// =====================================================
// DELETE ONE HISTORY ITEM
// =====================================================

function deleteHistory(index) {

    console.log(
        "Delete history:",
        index
    );


    const confirmDelete =
        confirm(
            "Are you sure you want to delete this analysis?"
        );


    if (!confirmDelete) {

        return;

    }


    const history =
        getHistory();


    if (
        index < 0 ||
        index >= history.length
    ) {

        return;

    }


    // Remove item

    history.splice(
        index,
        1
    );


    // Save updated history

    localStorage.setItem(
        "analysisHistory",
        JSON.stringify(history)
    );


    // Also update old session storage

    sessionStorage.setItem(
        "analysisHistory",
        JSON.stringify(history)
    );


    console.log(
        "History deleted."
    );


    loadHistory();

}


// =====================================================
// CLEAR ALL HISTORY
// =====================================================

if (clearHistoryButton) {

    clearHistoryButton.addEventListener(
        "click",
        function () {

            console.log(
                "Clear History clicked."
            );


            const history =
                getHistory();


            if (history.length === 0) {

                alert(
                    "No analysis history to clear."
                );

                return;

            }


            const confirmClear =
                confirm(
                    "Are you sure you want to clear all history?"
                );


            if (!confirmClear) {

                return;

            }


            // -----------------------------------------
            // REMOVE LOCAL STORAGE
            // -----------------------------------------

            localStorage.removeItem(
                "analysisHistory"
            );


            // -----------------------------------------
            // REMOVE SESSION STORAGE
            // -----------------------------------------

            sessionStorage.removeItem(
                "analysisHistory"
            );


            console.log(
                "All analysis history cleared."
            );


            // -----------------------------------------
            // DISPLAY EMPTY PAGE
            // -----------------------------------------

            loadHistory();

        }
    );

}


// =====================================================
// START
// =====================================================

loadHistory();


console.log(
    "===================================="
);

console.log(
    "HISTORY PAGE READY"
);

console.log(
    "===================================="
);