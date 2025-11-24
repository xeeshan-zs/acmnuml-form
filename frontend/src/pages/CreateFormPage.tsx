import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormBuilder from '../components/FormBuilder';
import type { Question } from '../types';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

export default function CreateFormPage() {
    const navigate = useNavigate();
    const { user, userProfile } = useAuth();
    const [title, setTitle] = useState('Untitled Form');
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSave = async (questions: Question[]) => {
        if (!user || !userProfile) return;
        setSaving(true);

        try {
            const formData = {
                title,
                description,
                questions,
                orgId: userProfile.orgId,
                createdBy: user.uid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                settings: {
                    isPublic: true,
                    requireSignIn: false,
                }
            };

            const docRef = await addDoc(collection(db, 'forms'), formData);
            navigate(`/forms/${docRef.id}`);
        } catch (error) {
            console.error('Error saving form:', error);
            alert('Failed to save form');
        } finally {
            setSaving(false);
        }
    };

    if (saving) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl text-gray-600">Saving form...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <FormBuilder
                title={title}
                setTitle={setTitle}
                description={description}
                setDescription={setDescription}
                onSave={handleSave}
            />
        </div>
    );
}
