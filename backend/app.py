from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import validates
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash
from datetime import datetime

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///app.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)

## models

# user model
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    employee_id = db.Column(db.String(80), unique=True, nullable=False)
    phone_number = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False)

    # validate immutable values

    @validates('employee_id')
    def validate_employee_id(self, key, value):
        if self.employee_id is not None and self.employee_id != value:
            raise ValueError("Employee ID cannot be modified")
        return value
    
    @validates('role')
    def validate_role(self, key, value):
        if self.role is not None and self.role != value:
            raise ValueError("Role cannot be changed")
        return value


# quiz data model - IMPROVED with timestamp
class QuizResult(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)  # NEW: Added timestamp

with app.app_context():
    db.create_all()
    # Create default users if none exist
    if User.query.count() == 0:
        from werkzeug.security import generate_password_hash
        admin_user = User(
            name="Admin User",
            employee_id="ADMIN001",
            phone_number="0987654321",
            password_hash=generate_password_hash("adminpass"),
            role="admin"
        )
        db.session.add(admin_user)
        employee_user = User(
            name="Test Employee",
            employee_id="EMP001",
            phone_number="1234567890",
            password_hash=generate_password_hash("password"),
            role="employee"
        )
        db.session.add(employee_user)
        db.session.commit()
        print("Default users created: ADMIN001 (admin), EMP001 (employee)")


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Success",
        "status": 200
    }), 200

## admin section

# create employee (user)
@app.route("/api/admin/create-user", methods=["POST"])
def create_user():
    data = request.get_json()

    if not data or not data.get("requester_id"):
        return jsonify({"error": "Unauthorized"}), 401

    requester = User.query.get(data["requester_id"])
    if not requester or requester.role != "admin":
        return jsonify({"error": "Unauthorized"}), 401

    if not data.get("name") or not data.get("employee_id") or not data.get("password") or not data.get("phone_number"):
        return jsonify({"error": "Missing data"}), 400
    
    if User.query.filter_by(employee_id=data["employee_id"]).first():
        return jsonify({"error": "User already exists"}), 409
    
    # can a user have same phone number?? if not remove this code and remove unique=True from model
    if User.query.filter_by(phone_number=data["phone_number"]).first():
        return jsonify({"error": "User already exists"}), 409

    user = User(
        name=data["name"],
        employee_id=data["employee_id"],
        phone_number=data["phone_number"],
        password_hash=generate_password_hash(data["password"]),
        role=data.get("role", "employee")
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User created"})

# see all users
@app.route("/api/admin/users", methods=["GET"])
def get_users():
    requester_id = request.args.get("requester_id")
    if not requester_id:
        return jsonify({"error": "Unauthorized"}), 401

    requester = User.query.get(requester_id)
    if not requester or requester.role != "admin":
        return jsonify({"error": "Unauthorized"}), 401

    users = User.query.all()
    return jsonify([
        {
            "id": u.id,
            "name": u.name,
            "employee_id": u.employee_id,
            "phone_number": u.phone_number,
            "role": u.role
        } for u in users
    ])


# update & delete users
@app.route("/api/admin/users/<int:user_id>", methods=["PUT", "DELETE"])
def update_user(user_id):
    data = request.get_json() if request.method == "PUT" else request.args
    requester_id = data.get("requester_id") if request.method == "PUT" else request.args.get("requester_id")
    if not requester_id:
        return jsonify({"error": "Unauthorized"}), 401

    requester = User.query.get(requester_id)
    if not requester or requester.role != "admin":
        return jsonify({"error": "Unauthorized"}), 401

    if request.method == "PUT":
        user = User.query.get_or_404(user_id)
        data = request.json

        user.name = data.get("name", user.name)
        user.phone_number = data.get("phone_number", user.phone_number)

        if "password" in data:
            user.password_hash = generate_password_hash(data["password"])

        db.session.commit()
        return jsonify({"message": "User updated successfully"})
    
    elif request.method == "DELETE":
        user = User.query.get_or_404(user_id)
        db.session.delete(user)
        db.session.commit()
        return jsonify({"message": "User deleted successfully"})
    
    else:
        return jsonify({
            "message": "Wrong endpoint, URL not found",
            "status": 404
        })

## employee and admin

# user login
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()

    if not data or not data.get("employee_id") or  not data.get("password"):
        return jsonify({"error": "Missing data"}), 400

    user = User.query.filter_by(employee_id=data.get("employee_id")).first()

    if not user or not check_password_hash(user.password_hash, data.get("password")):
        return jsonify({"error": "Invalid credentials"}), 401

    return jsonify({
        "user_id": user.id,
        "name": user.name,
        "employee_id": user.employee_id,
        "phone_number": user.phone_number,
        "role": user.role
    })

# quiz score
@app.route("/api/quiz/submit", methods=["POST"])
def submit_quiz():
    data = request.get_json()

    user_id = data.get("user_id")
    score = data.get("score")

    if user_id is None or score is None:
        return jsonify({"error": "user_id and score required"}), 400

    result = QuizResult(
        user_id=user_id,
        score=score
    )

    db.session.add(result)
    db.session.commit()

    return jsonify({"message": "Quiz score saved"})

# leaderboard - IMPROVED to show only best scores and include timestamps
@app.route("/api/leaderboard", methods=["GET"])
def leaderboard():
    # Get the best score for each user
    subquery = (
        db.session.query(
            QuizResult.user_id,
            db.func.max(QuizResult.score).label('max_score')
        )
        .group_by(QuizResult.user_id)
        .subquery()
    )
    
    # Join to get the full record with timestamp for the best score
    results = (
        db.session.query(
            User.name,
            QuizResult.score,
            QuizResult.timestamp
        )
        .join(QuizResult, User.id == QuizResult.user_id)
        .join(
            subquery,
            db.and_(
                QuizResult.user_id == subquery.c.user_id,
                QuizResult.score == subquery.c.max_score
            )
        )
        .order_by(QuizResult.score.desc(), QuizResult.timestamp.asc())
        .limit(10)
        .all()
    )

    leaderboard_data = [
        {
            "name": name,
            "score": score,
            "timestamp": timestamp.isoformat() if timestamp else None
        }
        for name, score, timestamp in results
    ]

    return jsonify(leaderboard_data)

# NEW: Get quiz history for admin
@app.route("/api/admin/quiz-results", methods=["GET"])
def get_quiz_results():
    requester_id = request.args.get("requester_id")
    if not requester_id:
        return jsonify({"error": "Unauthorized"}), 401

    requester = User.query.get(requester_id)
    if not requester or requester.role != "admin":
        return jsonify({"error": "Unauthorized"}), 401

    results = (
        db.session.query(
            User.name,
            User.employee_id,
            QuizResult.score,
            QuizResult.timestamp
        )
        .join(QuizResult, User.id == QuizResult.user_id)
        .order_by(QuizResult.timestamp.desc())
        .all()
    )

    return jsonify([
        {
            "name": name,
            "employee_id": employee_id,
            "score": score,
            "timestamp": timestamp.isoformat() if timestamp else None
        }
        for name, employee_id, score, timestamp in results
    ])

if __name__ == "__main__":
    app.run(debug=True)