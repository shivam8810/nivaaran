'use client';
import { useState, useEffect } from 'react';
import { Users, UserPlus, Settings, LogOut, CheckCircle, AlertTriangle, Trash2, Plus, Grid3x3, Link2, Unlink2 } from 'lucide-react';
import { adminApi, authApi } from '../../lib/api';
import toast from 'react-hot-toast';

const DEPARTMENTS = [
    { id: 'ROADS', name: 'Roads & Pavement', icon: '🛣️', color: 'bg-orange-500' },
    { id: 'WATER', name: 'Water & Drainage', icon: '💧', color: 'bg-blue-500' },
    { id: 'ELECTRICITY', name: 'Street Lighting & Power', icon: '💡', color: 'bg-yellow-500' },
    { id: 'WASTE', name: 'Waste Management', icon: '🗑️', color: 'bg-green-500' },
    { id: 'PARKS', name: 'Parks & Trees', icon: '🌳', color: 'bg-emerald-500' },
    { id: 'TRANSPORT', name: 'Traffic & Signals', icon: '🚦', color: 'bg-red-500' },
    { id: 'BUILDINGS', name: 'Public Buildings', icon: '🏢', color: 'bg-slate-500' },
    { id: 'ENVIRONMENT', name: 'Environment & Noise', icon: '🌍', color: 'bg-cyan-500' },
    { id: 'SAFETY', name: 'Public Safety', icon: '🚨', color: 'bg-purple-500' },
    { id: 'DRAINAGE', name: 'Drainage & Water Works', icon: '🌊', color: 'bg-teal-500' },
    { id: 'OTHER', name: 'Other Issues', icon: '❓', color: 'bg-gray-500' },
];

export default function AdminDashboard() {
    const [activeView, setActiveView] = useState('assignment');
    const [users, setUsers] = useState<any[]>([]);
    const [removedOfficers, setRemovedOfficers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', departmentName: 'ROADS' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [selectedOfficerAuditLogs, setSelectedOfficerAuditLogs] = useState<any[]>([]);
    const [expandedOfficerId, setExpandedOfficerId] = useState<string | null>(null);
    const [selectedDept, setSelectedDept] = useState('ROADS');
    const [authError, setAuthError] = useState<string | null>(null);
    const [authChecked, setAuthChecked] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const timeout = setTimeout(() => {
            if (!cancelled && !authChecked) {
                setAuthError('Backend not responding. Start it with: cd backend && npm run dev. Then log in as Admin (admin@civic.gov) and try again.');
                setAuthChecked(true);
            }
        }, 2500);

        authApi.me()
            .then(res => {
                if (cancelled) return;
                setAuthChecked(true);
                if (res.data?.user?.role !== 'ADMIN') {
                    window.location.href = '/citizen';
                    return;
                }
                setIsAdmin(true);
                fetchUsers();
            })
            .catch(() => {
                if (cancelled) return;
                setAuthChecked(true);
                setAuthError('Not logged in or session expired. Log in as Admin (admin@civic.gov) to continue.');
            });

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getUsers();
            setUsers(res.data.users);
        } catch (err) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const fetchRemovedOfficers = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getRemovedOfficers();
            setRemovedOfficers(res.data.removedOfficers);
        } catch (err) {
            toast.error('Failed to load removed officers');
        } finally {
            setLoading(false);
        }
    };

    const fetchOfficerAuditLogs = async (officerId: string) => {
        try {
            const res = await adminApi.getOfficerAuditLogs(officerId);
            setSelectedOfficerAuditLogs(res.data.auditLogs);
            setExpandedOfficerId(expandedOfficerId === officerId ? null : officerId);
        } catch (err) {
            toast.error('Failed to load audit logs');
        }
    };

    const handleCreateOfficer = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await adminApi.createOfficer(formData);
            toast.success('Officer account created successfully');
            setFormData({ name: '', email: '', password: '', departmentName: 'ROADS' });
            setActiveView('officers');
            fetchUsers();
        } catch (err: any) {
            if (err?.response?.data?.errors) {
                toast.error(err.response.data.errors[0].msg);
            } else {
                toast.error(err?.response?.data?.error || 'Failed to create officer');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteOfficer = async (userId: string) => {
        try {
            // Delete via admin API
            await adminApi.deleteOfficer(userId);
            toast.success('Officer account deleted');
            fetchUsers();
            setDeleteConfirm(null);
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Failed to delete officer');
        }
    };

    const handleUpdateOfficerDepartment = async (officerId: string, newDepartmentName: string | null) => {
        try {
            await adminApi.updateOfficerDepartment(officerId, newDepartmentName);
            toast.success(newDepartmentName ? `Officer assigned to ${newDepartmentName}` : 'Officer unassigned');
            fetchUsers();
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Failed to update officer department');
        }
    };

    if (!isAdmin) {
        return (
            <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
                <div style={{ textAlign: 'center', maxWidth: 440 }}>
                    <p style={{ color: '#334155', marginBottom: 16, lineHeight: 1.5 }}>
                        {authError || 'Loading Admin Control...'}
                    </p>
                    <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>Backend: run <code style={{ background: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>cd backend && npm run dev</code>. Then log in as admin@civic.gov</p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                        <a
                            href="/auth/login"
                            style={{ padding: '12px 24px', background: '#1a205a', color: 'white', borderRadius: 8, textDecoration: 'none', fontWeight: 600 }}
                        >
                            Go to Login
                        </a>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            style={{ padding: '12px 24px', border: '1px solid #94a3b8', color: '#475569', borderRadius: 8, background: '#fff', fontWeight: 600, cursor: 'pointer' }}
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const stats = {
        totalUsers: users.length,
        officers: users.filter(u => u.role === 'OFFICER').length,
        citizens: users.filter(u => u.role === 'CITIZEN').length,
        departments: DEPARTMENTS.length,
    };

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Sidebar */}
            <div className="w-72 bg-gradient-to-b from-slate-900 to-slate-950 text-white flex flex-col">
                <div className="p-6 border-b border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center"><Settings size={20} /></div>
                        <div>
                            <div className="font-bold text-base">Admin Console</div>
                            <div className="text-xs text-slate-400">System Management</div>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    {[
                        { id: 'assignment', label: '🔗 Officer Assignment', icon: <Link2 size={16} /> },
                        { id: 'add_officer', label: '➕ Create Officer', icon: <UserPlus size={16} /> },
                        { id: 'officers', label: '👮 All Officers', icon: <Users size={16} /> },
                        { id: 'users', label: '👥 All Users', icon: <Users size={16} /> },
                        { id: 'dashboard', label: '📊 Dashboard', icon: <Grid3x3 size={16} /> },
                        { id: 'categories', label: '📋 Categories', icon: <Grid3x3 size={16} /> },
                        { id: 'removed', label: '🗑️ Removed Officers', icon: <Trash2 size={16} /> },
                    ].map(item => (
                        <button key={item.id} onClick={() => {
                            setActiveView(item.id);
                            if (item.id === 'removed') {
                                fetchRemovedOfficers();
                            }
                        }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${activeView === item.id ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}>
                            {item.icon} {item.label}
                        </button>
                    ))}
                </nav>
                <div className="p-4 border-t border-slate-700">
                    <button onClick={() => { localStorage.removeItem('token'); window.location.href = '/auth/login'; }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-slate-800 transition-colors">
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <div className="p-8 max-w-7xl mx-auto">
                    {/* Officer Assignment View */}
                    {activeView === 'assignment' && (
                        <div>
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold text-slate-900">🔗 Officer Assignment</h1>
                                <p className="text-slate-600 mt-1">Assign officers to departments - Issues will automatically go to the assigned officer</p>
                            </div>

                            <div className="grid grid-cols-3 gap-6">
                                {/* Department Selector */}
                                <div className="col-span-1 bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                                    <h2 className="font-semibold text-slate-900 mb-4">Categories</h2>
                                    <div className="space-y-2">
                                        {DEPARTMENTS.map(dept => (
                                            <button
                                                key={dept.id}
                                                onClick={() => setSelectedDept(dept.id)}
                                                className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center gap-2 ${selectedDept === dept.id
                                                        ? 'bg-purple-100 border-2 border-purple-500 text-purple-900'
                                                        : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                                                    }`}
                                            >
                                                <span className="text-xl">{dept.icon}</span>
                                                <div>
                                                    <div className="font-medium text-sm">{dept.name}</div>
                                                    <div className="text-xs text-slate-500">{dept.id}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Assigned Officers */}
                                <div className="col-span-2">
                                    {(() => {
                                        const currentDept = DEPARTMENTS.find(d => d.id === selectedDept);
                                        const assignedOfficers = users.filter(
                                            u => u.role === 'OFFICER' && u.department?.name === selectedDept
                                        );
                                        const availableOfficers = users.filter(
                                            u => u.role === 'OFFICER' && (!u.department || u.department.name !== selectedDept)
                                        );

                                        return (
                                            <div className="space-y-6">
                                                {/* Current Assignments */}
                                                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                                                    <div className="flex items-center gap-2 mb-4">
                                                        <span className="text-2xl">{currentDept?.icon}</span>
                                                        <div>
                                                            <h2 className="font-semibold text-slate-900">{currentDept?.name}</h2>
                                                            <p className="text-xs text-slate-500">Currently assigned officers</p>
                                                        </div>
                                                    </div>

                                                    {loading ? (
                                                        <div className="text-center py-8 text-slate-500">Loading...</div>
                                                    ) : assignedOfficers.length === 0 ? (
                                                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-800 text-sm">
                                                            ⚠️ No officers assigned to this category. Issues will not be routed to anyone!
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-2">
                                                            {assignedOfficers.map(officer => (
                                                                <div key={officer.id} className="flex items-center justify-between bg-gradient-to-r from-purple-50 to-transparent p-4 rounded-lg border border-purple-200">
                                                                    <div>
                                                                        <div className="font-medium text-slate-900">{officer.name}</div>
                                                                        <div className="text-sm text-slate-600">{officer.email}</div>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => handleUpdateOfficerDepartment(officer.id, null)}
                                                                        className="text-red-600 hover:text-red-700 text-xs font-medium flex items-center gap-1 px-3 py-1.5 rounded hover:bg-red-50"
                                                                    >
                                                                        <Unlink2 size={14} /> Unassign
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Available Officers */}
                                                {availableOfficers.length > 0 && (
                                                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                                                        <h3 className="font-semibold text-slate-900 mb-4">Available Officers</h3>
                                                        <div className="space-y-2">
                                                            {availableOfficers.map(officer => (
                                                                <div key={officer.id} className="flex items-center justify-between bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                                    <div>
                                                                        <div className="font-medium text-slate-900">{officer.name}</div>
                                                                        <div className="text-sm text-slate-600">{officer.email}</div>
                                                                        {officer.department && (
                                                                            <div className="text-xs text-slate-500 mt-1">Currently: {officer.department.name}</div>
                                                                        )}
                                                                    </div>
                                                                    <button
                                                                        onClick={() => handleUpdateOfficerDepartment(officer.id, selectedDept)}
                                                                        className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1 px-3 py-1.5 rounded hover:bg-blue-50"
                                                                    >
                                                                        <Link2 size={14} /> Assign
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Dashboard View */}
                    {activeView === 'dashboard' && (
                        <div>
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                                <p className="text-slate-600 mt-1">Monitor and manage your Nivaaran system</p>
                            </div>
                            <div className="grid grid-cols-4 gap-6 mb-8">
                                {[
                                    { label: 'Total Users', value: stats.totalUsers, color: 'bg-blue-500' },
                                    { label: 'Officers', value: stats.officers, color: 'bg-purple-500' },
                                    { label: 'Citizens', value: stats.citizens, color: 'bg-green-500' },
                                    { label: 'Categories', value: stats.departments, color: 'bg-orange-500' },
                                ].map((stat, i) => (
                                    <div key={i} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                                        <div className={`w-12 h-12 ${stat.color} rounded-lg mb-4`} />
                                        <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
                                        <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Officers View */}
                    {activeView === 'officers' && (
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 mb-6">Authority Officers</h1>
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-3 font-medium text-slate-600">Name</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Email</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Department</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Status</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {loading ? (
                                                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
                                            ) : users.filter(u => u.role === 'OFFICER').length === 0 ? (
                                                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No officers yet. Create one!</td></tr>
                                            ) : users.filter(u => u.role === 'OFFICER').map(user => (
                                                <tr key={user.id} className="hover:bg-slate-50">
                                                    <td className="px-6 py-4 font-medium text-slate-900">{user.name}</td>
                                                    <td className="px-6 py-4 text-slate-600">{user.email}</td>
                                                    <td className="px-6 py-4 text-slate-600">{user.department?.name || '—'}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2.5 py-0.5 rounded-full">
                                                            <CheckCircle size={12} /> Active
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {deleteConfirm === user.id ? (
                                                            <div className="flex gap-2 text-xs">
                                                                <button onClick={() => handleDeleteOfficer(user.id)} className="text-red-600 hover:text-red-700 font-medium">Confirm</button>
                                                                <button onClick={() => setDeleteConfirm(null)} className="text-slate-500 hover:text-slate-600">Cancel</button>
                                                            </div>
                                                        ) : (
                                                            <button onClick={() => setDeleteConfirm(user.id)} className="text-red-600 hover:text-red-700 text-xs font-medium flex items-center gap-1">
                                                                <Trash2 size={14} /> Remove
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* All Users View */}
                    {activeView === 'users' && (
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 mb-6">All Users</h1>
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-3 font-medium text-slate-600">Name</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Email</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Role</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Department</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {loading ? (
                                                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
                                            ) : users.map(user => (
                                                <tr key={user.id} className="hover:bg-slate-50">
                                                    <td className="px-6 py-4 font-medium text-slate-900">{user.name}</td>
                                                    <td className="px-6 py-4 text-slate-600">{user.email}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : user.role === 'OFFICER' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600">{user.department?.name || '—'}</td>
                                                    <td className="px-6 py-4">
                                                        {user.isActive ? (
                                                            <span className="flex items-center gap-1 text-xs font-medium text-green-700"><CheckCircle size={12} /> Active</span>
                                                        ) : (
                                                            <span className="flex items-center gap-1 text-xs font-medium text-red-700"><AlertTriangle size={12} /> Inactive</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Categories View */}
                    {activeView === 'categories' && (
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 mb-6">Issue Categories</h1>
                            <div className="grid grid-cols-3 gap-4">
                                {DEPARTMENTS.map(dept => (
                                    <div key={dept.id} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="text-3xl mb-3">{dept.icon}</div>
                                        <div className="font-semibold text-slate-900">{dept.name}</div>
                                        <div className="text-xs text-slate-500 mt-2">ID: {dept.id}</div>
                                        <button className="mt-4 w-full text-xs text-red-600 hover:text-red-700 py-1.5 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                                            Remove Category
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button className="mt-6 w-full border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center gap-2 text-slate-500 hover:border-purple-400 hover:text-purple-600 transition-colors">
                                <Plus size={32} />
                                <span className="font-medium">Add New Category</span>
                            </button>
                        </div>
                    )}

                    {/* Removed Officers View */}
                    {activeView === 'removed' && (
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 mb-6">Removed Officers Archive</h1>
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-6 py-3 font-medium text-slate-600">Name</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Email</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Department</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Removed Date</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Last Activity</th>
                                                <th className="px-6 py-3 font-medium text-slate-600">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {loading ? (
                                                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">Loading...</td></tr>
                                            ) : removedOfficers.length === 0 ? (
                                                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500">No removed officers yet</td></tr>
                                            ) : removedOfficers.map(officer => (
                                                <tr key={officer.id} className="hover:bg-slate-50">
                                                    <td className="px-6 py-4 font-medium text-slate-900">{officer.name}</td>
                                                    <td className="px-6 py-4 text-slate-600">{officer.email}</td>
                                                    <td className="px-6 py-4 text-slate-600">{officer.department?.name || '—'}</td>
                                                    <td className="px-6 py-4 text-slate-600">
                                                        {new Date(officer.deletedAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600">
                                                        {officer.auditLogs && officer.auditLogs[0]
                                                            ? new Date(officer.auditLogs[0].timestamp).toLocaleDateString()
                                                            : '—'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <button
                                                            onClick={() => fetchOfficerAuditLogs(officer.id)}
                                                            className="text-blue-600 hover:text-blue-700 text-xs font-medium">
                                                            {expandedOfficerId === officer.id ? 'Hide Logs' : 'View Logs'}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Audit Logs Detail View */}
                                {expandedOfficerId && selectedOfficerAuditLogs.length > 0 && (
                                    <div className="bg-slate-50 border-t border-slate-200 p-6">
                                        <h3 className="font-semibold text-slate-900 mb-4">Activity History</h3>
                                        <div className="space-y-3 max-h-96 overflow-y-auto">
                                            {selectedOfficerAuditLogs.map((log, idx) => (
                                                <div key={idx} className="flex gap-4 p-3 bg-white rounded border border-slate-200">
                                                    <div className="flex-1">
                                                        <div className="font-medium text-slate-900">{log.action}</div>
                                                        <div className="text-xs text-slate-500 mt-1">
                                                            {new Date(log.timestamp).toLocaleString()}
                                                        </div>
                                                        <div className="text-xs text-slate-600 mt-2">
                                                            Entity: {log.entity} ({log.entityId})
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Add Officer View */}
                    {activeView === 'add_officer' && (
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 mb-6">Create New Officer</h1>
                            <div className="max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                                <form onSubmit={handleCreateOfficer} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                                        <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="e.g., John Smith" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Email (Login ID)</label>
                                        <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="e.g., officer@civic.gov" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Temporary Password</label>
                                        <input required type="text" minLength={6} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                                            placeholder="Min. 6 characters" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">Assigned Category</label>
                                        <select value={formData.departmentName} onChange={e => setFormData({ ...formData, departmentName: e.target.value })}
                                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
                                            {DEPARTMENTS.map(dept => (
                                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button type="submit" disabled={isSubmitting}
                                        className="w-full bg-purple-600 text-white rounded-lg py-2.5 font-medium hover:bg-purple-700 transition-colors disabled:opacity-70 mt-6">
                                        {isSubmitting ? 'Creating Account...' : 'Create Officer Account'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
