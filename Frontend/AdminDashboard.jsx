import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDash() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        employee_id: '',
        phone_number: '',
        password: '',
        role: 'employee'
    });

    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }
        fetchUsers(user.user_id);
    }, [navigate]);

    const fetchUsers = (requester_id) => {
        fetch(`http://127.0.0.1:5000/api/admin/users?requester_id=${requester_id}`)
            .then(res => {
                if (!res.ok) throw new Error("Unauthorized");
                return res.json();
            })
            .then(data => {
                setUsers(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const admin = JSON.parse(localStorage.getItem('user'));

        fetch('http://127.0.0.1:5000/api/admin/create-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, requester_id: admin.user_id })
        })
        .then(res => res.json())
        .then(data => {
            if (data.message) {
                setFormData({
                    name: '',
                    employee_id: '',
                    phone_number: '',
                    password: '',
                    role: 'employee'
                });
                fetchUsers(admin.user_id);
            } else {
                alert(data.error);
            }
        });
    };

    const handleDelete = (id) => {
        const admin = JSON.parse(localStorage.getItem('user'));
        if (!window.confirm("Delete this user?")) return;

        fetch(`http://127.0.0.1:5000/api/admin/users/${id}?requester_id=${admin.user_id}`, {
            method: 'DELETE'
        })
        .then(res => res.json())
        .then(() => fetchUsers(admin.user_id));
    };

    if (loading) return <div className="h-screen flex items-center justify-center text-white text-xl">Loading…</div>;
    if (error) return <div className="h-screen flex items-center justify-center text-red-200 text-xl">{error}</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8">
            <div className="max-w-7xl mx-auto space-y-10">

                {/* Header */}
                <div className="text-center">
                    <h1 className="text-5xl font-bold text-white drop-shadow-xl">
                        Admin Dashboard
                    </h1>
                    <p className="text-white/80 mt-2">Manage users & permissions</p>
                </div>

                {/* Create User Card */}
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-8 transition hover:scale-[1.01]">
                    <h2 className="text-3xl font-semibold mb-6 text-gray-800">
                        Create New User
                    </h2>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {["name", "employee_id", "phone_number", "password"].map((field) => (
                            <input
                                key={field}
                                type={field === "password" ? "password" : "text"}
                                name={field}
                                placeholder={field.replace("_", " ").toUpperCase()}
                                value={formData[field]}
                                onChange={handleInputChange}
                                required
                                className="p-4 rounded-xl border border-gray-300 focus:ring-4 focus:ring-purple-300 focus:outline-none transition"
                            />
                        ))}

                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleInputChange}
                            className="p-4 rounded-xl border border-gray-300 focus:ring-4 focus:ring-purple-300 focus:outline-none"
                        >
                            <option value="employee">Employee</option>
                            <option value="admin">Admin</option>
                        </select>

                        <button
                            type="submit"
                            className="md:col-span-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl text-lg font-semibold shadow-lg hover:shadow-xl hover:scale-[1.01] transition"
                        >
                            Create User
                        </button>
                    </form>
                </div>

                {/* User Table */}
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-8">
                    <h2 className="text-3xl font-semibold mb-6 text-gray-800">
                        User Management
                    </h2>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-separate border-spacing-y-3">
                            <thead>
                                <tr className="text-gray-600">
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Employee ID</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr
                                        key={user.id}
                                        className="bg-white rounded-xl shadow hover:shadow-lg transition"
                                    >
                                        <td className="p-4">{user.id}</td>
                                        <td className="p-4 font-medium">{user.name}</td>
                                        <td className="p-4">{user.employee_id}</td>
                                        <td className="p-4">{user.phone_number}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold
                                                ${user.role === 'admin'
                                                    ? 'bg-purple-100 text-purple-700'
                                                    : 'bg-green-100 text-green-700'}`}
                                            >
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default AdminDash;
