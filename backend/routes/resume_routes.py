from flask import Blueprint, jsonify, request
from werkzeug.utils import secure_filename

from backend.services.resume_parser import extract_resume_text
from backend.services.skill_extractor import analyze_skills

from backend.config import UPLOAD_FOLDER

import os
import re


# =========================================================
# BLUEPRINT
# =========================================================

resume_bp = Blueprint(
    "resume",
    __name__,
    url_prefix="/api/resume"
)


# =========================================================
# ALLOWED FILE TYPES
# =========================================================

ALLOWED_EXTENSIONS = {
    ".pdf",
    ".docx"
}


# =========================================================
# UPLOAD RESUME
# =========================================================

@resume_bp.route("/upload", methods=["POST"])
def upload_resume():

    if "resume" not in request.files:

        return jsonify({
            "status": "error",
            "message": "Please upload a resume file."
        }), 400


    file = request.files["resume"]


    if file.filename == "":

        return jsonify({
            "status": "error",
            "message": "No file selected."
        }), 400


    filename = secure_filename(
        file.filename
    )


    extension = os.path.splitext(
        filename
    )[1].lower()


    if extension not in ALLOWED_EXTENSIONS:

        return jsonify({
            "status": "error",
            "message": "Only PDF and DOCX files are allowed."
        }), 400


    os.makedirs(
        UPLOAD_FOLDER,
        exist_ok=True
    )


    file_path = os.path.join(
        UPLOAD_FOLDER,
        filename
    )


    file.save(file_path)


    # =====================================================
    # EXTRACT RESUME TEXT
    # =====================================================

    try:

        extracted_text = extract_resume_text(
            file_path
        )

    except Exception as error:

        if os.path.exists(file_path):

            os.remove(file_path)


        return jsonify({

            "status": "error",

            "message":
                "Unable to extract text from the resume.",

            "error":
                str(error)

        }), 500


    # =====================================================
    # CHECK EXTRACTED TEXT
    # =====================================================

    if (
        not extracted_text
        or
        not extracted_text.strip()
    ):

        return jsonify({

            "status": "error",

            "message":
                "No readable text was found in the resume."

        }), 400


    # =====================================================
    # SUCCESS
    # =====================================================

    return jsonify({

        "status":
            "success",

        "message":
            "Resume uploaded successfully.",

        "filename":
            filename,

        "text":
            extracted_text

    }), 200


# =========================================================
# ANALYZE RESUME
# =========================================================

@resume_bp.route(
    "/analyze",
    methods=["POST"]
)
def analyze_resume():

    try:

        print("\n===================================")
        print("RESUME ANALYSIS STARTED")
        print("===================================")


        # =================================================
        # GET JSON
        # =================================================

        data = request.get_json(
            silent=True
        )


        if not data:

            return jsonify({

                "status":
                    "error",

                "message":
                    "No analysis data received."

            }), 400


        resume_text = data.get(
            "resume_text",
            ""
        )


        job_description = data.get(
            "job_description",
            ""
        )


        # =================================================
        # VALIDATION
        # =================================================

        if not isinstance(
            resume_text,
            str
        ):

            resume_text = str(
                resume_text
            )


        if not isinstance(
            job_description,
            str
        ):

            job_description = str(
                job_description
            )


        if not resume_text.strip():

            return jsonify({

                "status":
                    "error",

                "message":
                    "Resume text is empty."

            }), 400


        if not job_description.strip():

            return jsonify({

                "status":
                    "error",

                "message":
                    "Job description is empty."

            }), 400


        print(
            "Resume characters:",
            len(resume_text)
        )

        print(
            "Job description characters:",
            len(job_description)
        )


        # =================================================
        # STEP 1 - EXTRACT SKILLS
        # =================================================

        print(
            "Extracting skills..."
        )


        skill_result = analyze_skills(

            resume_text,

            job_description

        )


        resume_skills = (
            skill_result["resume_skills"]
        )


        job_skills = (
            skill_result["job_skills"]
        )


        matched_skills = (
            skill_result["matched_skills"]
        )


        missing_skills = (
            skill_result["missing_skills"]
        )


        skill_match_score = (
            skill_result["skill_match_score"]
        )


        print(
            "Resume skills:",
            resume_skills
        )


        print(
            "Job skills:",
            job_skills
        )


        print(
            "Matched skills:",
            matched_skills
        )


        print(
            "Missing skills:",
            missing_skills
        )


        print(
            "Skill score:",
            skill_match_score
        )


        # =================================================
        # STEP 2 - WORD ANALYSIS
        # =================================================

        resume_words = set(

            re.findall(

                r"[a-zA-Z][a-zA-Z0-9+#.-]*",

                resume_text.lower()

            )

        )


        job_words = set(

            re.findall(

                r"[a-zA-Z][a-zA-Z0-9+#.-]*",

                job_description.lower()

            )

        )


        # =================================================
        # STOP WORDS
        # =================================================

        stop_words = {

            "the",
            "and",
            "for",
            "with",
            "this",
            "that",
            "from",
            "are",
            "you",
            "your",
            "have",
            "has",
            "will",
            "our",
            "their",
            "they",
            "about",
            "into",
            "using",
            "use",
            "job",
            "work",
            "role",
            "required",
            "requirements",
            "a",
            "an",
            "to",
            "of",
            "in",
            "on",
            "is",
            "be",
            "as",
            "at",
            "or",
            "we",
            "it",
            "can",
            "should"

        }


        resume_words -= stop_words

        job_words -= stop_words


        # =================================================
        # WORD MATCHING
        # =================================================

        matched_words = (
            resume_words
            .intersection(job_words)
        )


        missing_words = (
            job_words
            - resume_words
        )


        # =================================================
        # LIMIT WORD RESULTS
        # =================================================

        matched_words = sorted(
            matched_words
        )[:50]


        missing_words = sorted(
            missing_words
        )[:30]


        # =================================================
        # RECOMMENDATIONS
        # =================================================

        recommendations = []


        # -------------------------------------------------
        # SKILL SCORE RECOMMENDATION
        # -------------------------------------------------

        if skill_match_score < 40:

            recommendations.append(
                "Your resume has a low skill match with the job description."
            )

            recommendations.append(
                "Add relevant skills from the job description if you genuinely have those skills."
            )


        elif skill_match_score < 70:

            recommendations.append(
                "Your resume has a moderate skill match with the job description."
            )

            recommendations.append(
                "Improve your resume by highlighting relevant technical skills and projects."
            )


        else:

            recommendations.append(
                "Your resume has a strong skill match with the job description."
            )

            recommendations.append(
                "Keep your resume focused on the requirements of the target role."
            )


        # -------------------------------------------------
        # MISSING SKILLS
        # -------------------------------------------------

        if missing_skills:

            recommendations.append(

                "Consider adding these missing skills if you have experience with them: "
                + ", ".join(missing_skills[:10])
                + "."

            )


        else:

            recommendations.append(
                "No major skills are missing from the detected job requirements."
            )


        # =================================================
        # FINAL RESPONSE
        # =================================================

        result = {

            "status":
                "success",


            "message":
                "Resume analyzed successfully.",


            # ---------------------------------------------
            # MAIN SCORE
            # ---------------------------------------------

            "match_score":
                skill_match_score,


            "skill_match_score":
                skill_match_score,


            # ---------------------------------------------
            # SKILLS
            # ---------------------------------------------

            "resume_skills":
                resume_skills,


            "job_skills":
                job_skills,


            "matched_skills":
                matched_skills,


            "missing_skills":
                missing_skills,


            # ---------------------------------------------
            # OLD KEYWORDS
            # ---------------------------------------------

            "matched_keywords":
                matched_skills,


            "missing_keywords":
                missing_skills,


            # ---------------------------------------------
            # RECOMMENDATIONS
            # ---------------------------------------------

            "recommendations":
                recommendations,


            # ---------------------------------------------
            # WORD COUNTS
            # ---------------------------------------------

            "resume_word_count":
                len(resume_words),


            "job_description_word_count":
                len(job_words),


            # ---------------------------------------------
            # ADDITIONAL WORD MATCHING
            # ---------------------------------------------

            "matched_words":
                matched_words,


            "missing_words":
                missing_words

        }


        print(
            "Analysis completed successfully."
        )


        print(
            "Final score:",
            skill_match_score,
            "%"
        )


        print(
            "===================================\n"
        )


        return jsonify(
            result
        ), 200


    # =====================================================
    # ERROR HANDLING
    # =====================================================

    except Exception as error:

        print(
            "\n==================================="
        )

        print(
            "ANALYZE ERROR:"
        )

        print(
            error
        )

        print(
            "===================================\n"
        )


        return jsonify({

            "status":
                "error",

            "message":
                "Unable to analyze the resume.",

            "error":
                str(error)

        }), 500