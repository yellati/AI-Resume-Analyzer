from flask import Flask, jsonify, session
from flask_cors import CORS

from backend.config import SECRET_KEY
from backend.database import initialize_database
from backend.routes.auth_routes import auth_bp
from backend.routes.resume_routes import resume_bp


app = Flask(__name__)

app.config["SECRET_KEY"] = SECRET_KEY

# Allow the local frontend to use Flask session cookies
CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ]
)

initialize_database()

app.register_blueprint(auth_bp)
app.register_blueprint(resume_bp)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "success",
        "message": "AI Resume Analyzer Backend Running Successfully!"
    })


@app.route("/api/auth/me", methods=["GET"])
def current_user():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "status": "error",
            "message": "Not logged in."
        }), 401

    return jsonify({
        "status": "success",
        "user": {
            "id": user_id,
            "name": session.get("user_name"),
            "email": session.get("user_email")
        }
    })


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )