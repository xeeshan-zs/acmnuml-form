import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { Form } from '../types';
import { Plus, FileText, BarChart2, ExternalLink } from 'lucide-react';

export default function DashboardPage() {
    const { user, userProfile, signOut } = useAuth();
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(true);
    const [showUserMenu, setShowUserMenu] = useState(false);

    useEffect(() => {
        const fetchForms = async () => {
            if (!user || !userProfile) return;

            try {
                // In a real app, we'd filter by orgId or createdBy
                // For now, let's fetch all forms created by the user
                const q = query(
                    collection(db, 'forms'),
                    where('createdBy', '==', user.uid),
                    orderBy('createdAt', 'desc')
                );

                const querySnapshot = await getDocs(q);
                const formsData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as Form[];

                setForms(formsData);
            } catch (error) {
                console.error('Error fetching forms:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchForms();
    }, [user, userProfile]);

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Failed to sign out', error);
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-screen text-gray-500">Loading dashboard...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center gap-2">
                                <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
                                    <FileText size={20} />
                                </div>
                                <span className="font-bold text-xl text-gray-900">ACM Forms</span>
                            </div>
                            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
                                <Link to="/" className="border-indigo-500 text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                                    Dashboard
                                </Link>
                                {userProfile?.role === 'admin' && (
                                    <Link
                                        to="/team"
                                        className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                                    >
                                        Team
                                    </Link>
                                )}
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link
                                to="/create"
                                className="hidden sm:flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm"
                            >
                                <Plus size={18} />
                                Create Form
                            </Link>

                            {/* User Dropdown */}
                            <div className="ml-3 relative">
                                <div>
                                    <button
                                        onClick={() => setShowUserMenu(!showUserMenu)}
                                        className="max-w-xs bg-white flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        id="user-menu-button"
                                        aria-expanded="false"
                                        aria-haspopup="true"
                                    >
                                        <span className="sr-only">Open user menu</span>
                                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                            {userProfile?.displayName?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                    </button>
                                </div>

                                {showUserMenu && (
                                    <div
                                        className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none"
                                        role="menu"
                                        aria-orientation="vertical"
                                        aria-labelledby="user-menu-button"
                                        tabIndex={-1}
                                    >
                                        <div className="px-4 py-2 border-b border-gray-100">
                                            <p className="text-sm font-medium text-gray-900 truncate">{userProfile?.displayName}</p>
                                            <p className="text-xs text-gray-500 truncate">{userProfile?.email}</p>
                                        </div>
                                        <button
                                            onClick={handleSignOut}
                                            className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            role="menuitem"
                                            tabIndex={-1}
                                            id="user-menu-item-2"
                                        >
                                            Sign out
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Your Forms</h2>
                            <p className="mt-1 text-sm text-gray-500">Manage and analyze your forms.</p>
                        </div>
                        <Link
                            to="/create"
                            className="sm:hidden flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm"
                        >
                            <Plus size={18} />
                            New
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {forms.map((form) => (
                            <div key={form.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 group">
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 group-hover:bg-indigo-100 transition-colors">
                                            <FileText size={24} />
                                        </div>
                                        <div className="flex gap-2">
                                            <Link
                                                to={`/forms/${form.id}`}
                                                target="_blank"
                                                className="text-gray-400 hover:text-indigo-600 p-1 transition-colors"
                                                title="View Public Form"
                                            >
                                                <ExternalLink size={18} />
                                            </Link>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate" title={form.title}>{form.title}</h3>
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2 h-10">
                                        {form.description || 'No description provided.'}
                                    </p>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <span className="text-xs text-gray-500">
                                            {form.createdAt?.seconds ? new Date(form.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                                        </span>
                                        <Link
                                            to={`/analytics/${form.id}`}
                                            className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                                        >
                                            <BarChart2 size={16} />
                                            Analytics
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {forms.length === 0 && (
                            <div className="col-span-full text-center py-16 bg-white rounded-lg border-2 border-dashed border-gray-300">
                                <div className="mx-auto h-12 w-12 text-gray-400">
                                    <FileText size={48} />
                                </div>
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No forms yet</h3>
                                <p className="mt-1 text-sm text-gray-500">Get started by creating a new form.</p>
                                <div className="mt-6">
                                    <Link
                                        to="/create"
                                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                                        Create Form
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
