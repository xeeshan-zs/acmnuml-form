import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { UserProfile } from '../types';
import { Users, UserPlus, Copy, Check } from 'lucide-react';

export default function TeamPage() {
    const { userProfile } = useAuth();
    const [members, setMembers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState<'admin' | 'editor' | 'viewer'>('editor');
    const [generatingInvite, setGeneratingInvite] = useState(false);
    const [inviteLink, setInviteLink] = useState('');
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMembers();
    }, [userProfile]);

    const fetchMembers = async () => {
        if (!userProfile?.orgId) return;

        try {
            const q = query(
                collection(db, 'users'),
                where('orgId', '==', userProfile.orgId),
                orderBy('createdAt', 'desc')
            );

            const snapshot = await getDocs(q);
            const membersData = snapshot.docs.map(doc => doc.data() as UserProfile);
            setMembers(membersData);
        } catch (err) {
            console.error('Error fetching members:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setGeneratingInvite(true);
        setError('');
        setInviteLink('');

        try {
            const generateInvite = httpsCallable(functions, 'generateInvite');
            const result: any = await generateInvite({
                email: inviteEmail,
                role: inviteRole,
                orgId: userProfile?.orgId
            });

            const link = `${window.location.origin}/join?token=${result.data.token}`;
            setInviteLink(link);
        } catch (err: any) {
            console.error('Error generating invite:', err);
            setError(err.message || 'Failed to generate invite');
        } finally {
            setGeneratingInvite(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(inviteLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) return <div className="p-8 text-center">Loading team...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-indigo-600 text-white p-2 rounded-lg">
                        <Users size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
                        <p className="text-gray-600">Manage members of {userProfile?.orgId}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Member List */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <h2 className="text-lg font-medium text-gray-900">Team Members</h2>
                            </div>
                            <ul className="divide-y divide-gray-200">
                                {members.map((member) => (
                                    <li key={member.uid} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                                                {member.displayName?.charAt(0).toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{member.displayName}</p>
                                                <p className="text-sm text-gray-500">{member.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${member.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                                                }`}>
                                                {member.role}
                                            </span>
                                            {/* Placeholder for remove functionality */}
                                            {/* <button className="text-gray-400 hover:text-red-600">
                                                <Trash2 size={18} />
                                            </button> */}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Invite Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
                            <div className="flex items-center gap-2 mb-4 text-indigo-600">
                                <UserPlus size={24} />
                                <h2 className="text-lg font-medium text-gray-900">Invite New Member</h2>
                            </div>

                            <form onSubmit={handleGenerateInvite} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        value={inviteEmail}
                                        onChange={(e) => setInviteEmail(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="colleague@example.com"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                    <select
                                        value={inviteRole}
                                        onChange={(e) => setInviteRole(e.target.value as any)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="editor">Editor</option>
                                        <option value="viewer">Viewer</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={generatingInvite}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                >
                                    {generatingInvite ? 'Generating Link...' : 'Generate Invite Link'}
                                </button>
                            </form>

                            {error && (
                                <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-md">
                                    {error}
                                </div>
                            )}

                            {inviteLink && (
                                <div className="mt-6 p-4 bg-gray-50 rounded-md border border-gray-200">
                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                                        Share this link
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            readOnly
                                            value={inviteLink}
                                            className="flex-1 text-sm text-gray-600 bg-white border border-gray-300 rounded px-2 py-1"
                                        />
                                        <button
                                            onClick={copyToClipboard}
                                            className="p-2 text-gray-500 hover:text-indigo-600 transition-colors"
                                            title="Copy to clipboard"
                                        >
                                            {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                                        </button>
                                    </div>
                                    <p className="mt-2 text-xs text-gray-500">
                                        Link expires in 7 days.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
