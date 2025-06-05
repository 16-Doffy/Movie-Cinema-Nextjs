"use client";
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


const initialEmployees = [
    {
        id: "1",
        username: "john_doe",
        password: "******",
        role_id: 1,
        email: "john@example.com",
        address: "123 Main St",
        date_of_birth: "1990-01-01",
        gender: true,
        identity_card: "123456789",
        image: "",
        phone_number: "0123456789",
        status: true,
    },
];

export default function EmployeeManagement() {
    const [employees, setEmployees] = useState(initialEmployees);
    const [form, setForm] = useState({
        id: "",
        username: "",
        password: "",
        role_id: 1,
        email: "",
        address: "",
        date_of_birth: "",
        gender: true,
        identity_card: "",
        image: "",
        phone_number: "",
        status: true,
    });
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [search, setSearch] = useState("");
    const filteredEmployees = employees.filter(emp =>
        emp.username.toLowerCase().includes(search.toLowerCase()) ||
        emp.email.toLowerCase().includes(search.toLowerCase()) ||
        emp.address.toLowerCase().includes(search.toLowerCase())
    );




    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingId) {
            setEmployees((prev) =>
                prev.map((emp) =>
                    emp.id === editingId ? { ...form, id: editingId } : emp
                )
            );
            setEditingId(null);
        } else {
            setEmployees((prev) => [...prev, { ...form, id: Date.now().toString() }]);
        }
        setForm({
            id: "",
            username: "",
            password: "",
            role_id: 1,
            email: "",
            address: "",
            date_of_birth: "",
            gender: true,
            identity_card: "",
            image: "",
            phone_number: "",
            status: true,
        });
        setShowForm(false);
    };

    const handleEdit = (emp) => {
        setForm(emp);
        setEditingId(emp.id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    };
    const handleAddClick = () => {
        setForm({
            id: "",
            username: "",
            password: "",
            role_id: 1,
            email: "",
            address: "",
            date_of_birth: "",
            gender: true,
            identity_card: "",
            image: "",
            phone_number: "",
            status: true,
        });
        setEditingId(null);
        setShowForm(true);
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
    };

    return (

        <div className="max-w-6xl mx-auto py-10 px-4 relative">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        Employee Management
                    </h2>
                    <div className="flex items-center gap-4">

                        <button
                            onClick={handleAddClick}
                            className="rounded-xl px-5 py-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group"
                        >
                            <span className="relative z-10">Add Employee</span>
                            <span className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                        </button>
                    </div>
                </div>

            </div>
            <div className="overflow-x-auto transition-all duration-300">
                <table className="min-w-full bg-white/10 rounded-lg shadow-lg">
                    <thead>
                        <tr className="bg-pink-600 text-white">
                            <th className="py-2 px-3">ID</th>
                            <th className="py-2 px-3">Username</th>
                            <th className="py-2 px-3">Role</th>
                            <th className="py-2 px-3">Email</th>
                            <th className="py-2 px-3">Address</th>
                            <th className="py-2 px-3">DOB</th>
                            <th className="py-2 px-3">Gender</th>
                            <th className="py-2 px-3">Identity Card</th>
                            <th className="py-2 px-3">Image</th>
                            <th className="py-2 px-3">Phone</th>
                            <th className="py-2 px-3">Status</th>
                            <th className="py-2 px-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map((emp) => (
                            <tr key={emp.id} className="even:bg-white/5 hover:bg-pink-50/20 transition">
                                <td className="py-2 px-3">{emp.id}</td>
                                <td className="py-2 px-3">{emp.username}</td>
                                <td className="py-2 px-3">{emp.role_id}</td>
                                <td className="py-2 px-3">{emp.email}</td>
                                <td className="py-2 px-3">{emp.address}</td>
                                <td className="py-2 px-3">{emp.date_of_birth}</td>
                                <td className="py-2 px-3">{emp.gender === "false" || emp.gender === false ? "Female" : "Male"}</td>
                                <td className="py-2 px-3">{emp.identity_card}</td>
                                <td className="py-2 px-3">
                                    {emp.image
                                        ? <img src={emp.image} alt="avatar" className="w-10 h-10 object-cover rounded-full mx-auto" />
                                        : <span className="text-gray-400 italic">No image</span>
                                    }
                                </td>
                                <td className="py-2 px-3">{emp.phone_number}</td>
                                <td className="py-2 px-3">{emp.status ? "Active" : "Inactive"}</td>
                                <td className="py-2 px-3 flex gap-2">
                                    <button
                                        onClick={() => handleEdit(emp)}
                                        className="relative overflow-hidden px-3 py-1 rounded text-sm text-white bg-blue-500 hover:bg-blue-600 transition group"
                                    >
                                        <span className="relative z-10">Edit</span>
                                        <span className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                                    </button>
                                    <button
                                        onClick={() => handleDelete(emp.id)}
                                        className="relative overflow-hidden px-3 py-1 rounded text-sm text-white bg-red-500 hover:bg-red-600 transition group"
                                    >
                                        <span className="relative z-10">Delete</span>
                                        <span className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {employees.length === 0 && (
                            <tr>
                                <td colSpan={12} className="text-center py-4 text-gray-400">No employees found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Employee Form as Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
                    {/* Modal */}
                    <div className="relative bg-gray shadow-lg rounded-lg p-8 max-w-3xl w-full mx-4 z-10">
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block font-semibold mb-1">Username</label>
                                <input name="username" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Username" value={form.username} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Password</label>
                                <input name="password" type="password" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Password" value={form.password} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Role ID</label>
                                <input name="role_id" type="number" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Role ID" value={form.role_id} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Email</label>
                                <input name="email" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Email" value={form.email} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Address</label>
                                <input name="address" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Address" value={form.address} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Date of Birth</label>
                                <DatePicker
                                    selected={form.date_of_birth ? new Date(form.date_of_birth) : null}
                                    onChange={date => setForm(prev => ({ ...prev, date_of_birth: date.toISOString().slice(0, 10) }))}
                                    dateFormat="yyyy-MM-dd"
                                    className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition"
                                />                     </div>
                            <div>
                                <label className="block font-semibold mb-1">Gender</label>
                                <select name="gender" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" value={form.gender} onChange={handleChange}>
                                    <option value={true}>Male</option>
                                    <option value={false}>Female</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Identity Card</label>
                                <input name="identity_card" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Identity Card" value={form.identity_card} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Image URL</label>
                                <input name="image" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Image URL" value={form.image} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Phone Number</label>
                                <input name="phone_number" className="w-full border border-pink-500 focus:border-pink-600 focus:ring focus:ring-pink-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Phone Number" value={form.phone_number} onChange={handleChange} />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="font-semibold">Status</label>
                                <input name="status" type="checkbox" checked={form.status} onChange={handleChange} />
                            </div>
                            <div className="md:col-span-2 flex gap-4">
                                <button type="submit" className="rounded-xl px-5 py-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 relative overflow-hidden group">
                                    {editingId ? "Update Employee" : "Add Employee"}
                                </button>
                                <button type="button" onClick={handleCancel} className="rounded-xl px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold transition">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}