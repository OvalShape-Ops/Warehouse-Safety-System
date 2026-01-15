==> flask run

The api's and way to use

GET endpoint:

1. http://127.0.0.1:5000 => returns success messsage
2. http://127.0.0.1:500/api/admin/users => return all users (for admin)
3. http://127.0.0.1:5000/api/leaderboard => scores of user 

POST endpoints:

1. http://127.0.0.1:5000/api/admin/create-user: (Content-Type: application/json)
        data = {
        "name":"Jhon xyz",
        "employee_id": "employee01",
        "phone_number": "1234567890"
        "password": "1234",
        "role": "employee"
        }, where role is optional when passing data
        => return success user creation messsage on success
(this end point is done by admin and will be in admin dashboard)

2. http://127.0.0.1:5000/api/login: (Content-Type: application/json)
        data = {
        "employee_id": "employee01",
        "password": "1234"
        }
        => return user information on success
(base employee user login page)

3. http://127.0.0.1:5000/api/quiz/submit: (Content-Type: application/json)
        data ={
        "user_id": 1,
        "score": 8
        }
        => add data to leaderboard

PUT endpoint:

1. /api/admin/users/<int:user_id>":
        data = {
        "name": "Updated Name",
        "phone_number": "1223323112"
        }

        optionally => "password": "new pasword"

        or any one of the value i.e, {"name": "new name"} or {"phone_number": "123123"}


Delete endpoints:

1. /api/admin/users/<int:user_id> => will delete user based on given id (if exists) else 404
