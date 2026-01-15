from app import app, db, User
from werkzeug.security import generate_password_hash

with app.app_context():
    db.create_all()
    users = User.query.all()
    if users:
        print("Existing users:")
        for u in users:
            print(f"ID: {u.employee_id}, Name: {u.name}, Role: {u.role}")
    else:
        print("No users in database. You need to create some users first.")
        # Create an admin user
        admin_user = User(
            name="Admin User",
            employee_id="AABA",
            phone_number="0987654321",
            password_hash=generate_password_hash("Kayoreos@000"),
            role="admin"
        )
        db.session.add(admin_user)
        # Create a test employee user
        test_user = User(
            name="Test Employee",
            employee_id="EMP001",
            phone_number="1234567890",
            password_hash=generate_password_hash("password"),
            role="employee"
        )
        db.session.add(test_user)
        db.session.commit()
        print("Created admin user: ADMIN001, password: adminpass")
        print("Created test user: EMP001, password: password")
