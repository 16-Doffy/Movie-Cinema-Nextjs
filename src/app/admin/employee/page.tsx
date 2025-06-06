"use client";
import { EditIcon, TrashIcon } from "lucide-react";
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";



interface Employee {
    id: string;
    username: string;
    password: string;
    role_id: number;
    email: string;
    address: string;
    date_of_birth: string;
    gender: boolean;
    identity_card: string;
    image: string;
    phone_number: string;
    status: boolean;
}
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
    const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
    const [form, setForm] = useState<Employee>({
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
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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

    const handleEdit = (emp: typeof initialEmployees[0]) => {
        setForm(emp);
        setEditingId(emp.id);
        setShowForm(true);
    };
    const handleDelete = (id: string) => {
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

        <div className="space-y-8">
            {/* Enhanced Header */}
            <div className="border-b bg-gradient-to-r from-card via-card to-card/95 shadow-lg rounded-lg">
                <div className="px-6 py-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg">
                                <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                    <path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 14c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4Z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                    Employee Management
                                </h1>
                                <p className="text-muted-foreground mt-2 text-lg">
                                    <p className="text-muted-foreground mt-2 text-lg">
                                        Manage employees, add, edit, delete, and view employee information
                                    </p>                                </p>
                                <div className="flex items-center gap-4 mt-3">

                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                            <path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 14c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4Z" />
                                        </svg>
                                        <span>{employees.length} Employees</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleAddClick}
                                className="rounded-xl px-5 py-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
                            >
                                Add Employee
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="overflow-x-auto rounded-2xl bg-[#18181b]">
                <table className="min-w-full bg-white/10 rounded-lg shadow-lg">
                    <thead>
                        <tr className="text-white bg-gradient-to-r from-primary to-primary/90">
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
                                <td className="py-2 px-3">{emp.gender ? "Male" : "Female"}</td>                                <td className="py-2 px-3">{emp.identity_card}</td>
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
                                        className="border border-blue-400 rounded-xl px-4 py-2 bg-transparent text-blue-600 hover:bg-blue-50 transition-all duration-300 shadow-sm flex items-center gap-2"
                                    >
                                        <EditIcon className="h-4 w-4" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(emp.id)}
                                        className="border border-red-400 rounded-xl px-4 py-2 bg-transparent text-red-600 hover:bg-red-50 transition-all duration-300 shadow-sm flex items-center gap-2"
                                    >
                                        <TrashIcon className="h-4 w-4" />
                                        Delete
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
                                <input name="username" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Username" value={form.username} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Password</label>
                                <input name="password" type="password" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Password" value={form.password} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Role ID</label>
                                <input name="role_id" type="number" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Role ID" value={form.role_id} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Email</label>
                                <input name="email" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Email" value={form.email} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Address</label>
                                <input name="address" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Address" value={form.address} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Date of Birth</label>
                                <DatePicker
                                    selected={form.date_of_birth ? new Date(form.date_of_birth) : null}
                                    onChange={date =>
                                        setForm(prev => ({
                                            ...prev,
                                            date_of_birth: date ? date.toISOString().slice(0, 10) : ""
                                        }))
                                    }
                                    dateFormat="yyyy-MM-dd"
                                    className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition"
                                />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Gender</label>
                                <select
                                    name="gender"
                                    className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition"
                                    value={form.gender ? "true" : "false"}
                                    onChange={e =>
                                        setForm(prev => ({
                                            ...prev,
                                            gender: e.target.value === "true"
                                        }))
                                    }
                                >
                                    <option value="true">Male</option>
                                    <option value="false">Female</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Identity Card</label>
                                <input name="identity_card" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Identity Card" value={form.identity_card} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Image URL</label>
                                <input name="image" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Image URL" value={form.image} onChange={handleChange} />
                            </div>
                            <div>
                                <label className="block font-semibold mb-1">Phone Number</label>
                                <input name="phone_number" className="w-full border border-rose-500 focus:border-rose-600 focus:ring focus:ring-rose-200 rounded-lg px-3 py-2 outline-none transition" placeholder="Phone Number" value={form.phone_number} onChange={handleChange} />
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