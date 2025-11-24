import { useState } from 'react';
import type { Form } from '../../types';
import QuestionRenderer from './QuestionRenderer';

interface FormRendererProps {
    form: Form;
    onSubmit: (answers: Record<string, any>) => Promise<void>;
}

export default function FormRenderer({ form, onSubmit }: FormRendererProps) {
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        let isValid = true;

        form.questions.forEach((q) => {
            if (q.required) {
                const val = answers[q.id];
                if (val === undefined || val === '' || (Array.isArray(val) && val.length === 0)) {
                    newErrors[q.id] = 'This field is required';
                    isValid = false;
                }
            }
        });

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async () => {
        if (!validate()) {
            const firstError = document.querySelector('.border-red-500');
            firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        setSubmitting(true);
        try {
            await onSubmit(answers);
        } catch (error) {
            console.error('Submission error:', error);
            alert('Failed to submit form');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto pb-20">
            <div className="bg-white p-6 rounded-lg shadow mb-6 border-t-8 border-indigo-600">
                <h1 className="text-3xl font-bold mb-2">{form.title}</h1>
                {form.description && (
                    <p className="text-gray-600 whitespace-pre-wrap">{form.description}</p>
                )}
            </div>

            {form.questions.map((question) => (
                <QuestionRenderer
                    key={question.id}
                    question={question}
                    value={answers[question.id]}
                    onChange={(val) => {
                        setAnswers({ ...answers, [question.id]: val });
                        if (errors[question.id]) {
                            setErrors({ ...errors, [question.id]: '' });
                        }
                    }}
                    error={errors[question.id]}
                />
            ))}

            <div className="flex justify-between items-center mt-8">
                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-md font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                >
                    {submitting ? 'Submitting...' : 'Submit'}
                </button>

                <button
                    onClick={() => setAnswers({})}
                    className="text-indigo-600 hover:text-indigo-800 font-medium"
                >
                    Clear form
                </button>
            </div>
        </div>
    );
}
