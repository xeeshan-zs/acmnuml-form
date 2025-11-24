import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Form } from '../types';
import FormRenderer from '../components/FormRenderer';
import { useAuth } from '../contexts/AuthContext';

export default function FormResponsePage() {
    const { formId } = useParams<{ formId: string }>();
    const { user } = useAuth();
    const [form, setForm] = useState<Form | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        const fetchForm = async () => {
            if (!formId) return;
            try {
                const docRef = doc(db, 'forms', formId);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setForm({ id: docSnap.id, ...docSnap.data() } as Form);
                } else {
                    setError('Form not found');
                }
            } catch (err) {
                console.error('Error fetching form:', err);
                setError('Failed to load form');
            } finally {
                setLoading(false);
            }
        };

        fetchForm();
    }, [formId]);

    const handleSubmit = async (answers: Record<string, any>) => {
        if (!formId) return;

        try {
            await addDoc(collection(db, 'forms', formId, 'responses'), {
                answers,
                submittedAt: serverTimestamp(),
                submittedBy: user?.uid || null,
            });
            setSubmitted(true);
        } catch (err) {
            console.error('Error submitting response:', err);
            throw err;
        }
    };

    if (loading) return <div className="text-center mt-20">Loading form...</div>;
    if (error) return <div className="text-center mt-20 text-red-500">{error}</div>;
    if (submitted) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Response Recorded</h2>
                    <p className="text-gray-600 mb-6">Your response has been successfully submitted.</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                        Submit another response
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
            {form && <FormRenderer form={form} onSubmit={handleSubmit} />}
        </div>
    );
}
