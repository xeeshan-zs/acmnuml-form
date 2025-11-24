import type { Question } from '../../types';
import { supabase } from '../../lib/supabase';

interface QuestionRendererProps {
    question: Question;
    value: any;
    onChange: (value: any) => void;
    error?: string;
}

export default function QuestionRenderer({ question, value, onChange, error }: QuestionRendererProps) {
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `uploads/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('acm-forms-media')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('acm-forms-media')
                .getPublicUrl(filePath);

            onChange({
                url: publicUrl,
                path: filePath,
                name: file.name,
                type: file.type,
            });
        } catch (err) {
            console.error('Upload failed:', err);
            alert('Upload failed');
        }
    };

    return (
        <div className={`bg-white p-6 rounded-lg shadow mb-4 border-l-4 ${error ? 'border-red-500' : 'border-transparent'}`}>
            <label className="block text-lg font-medium text-gray-900 mb-2">
                {question.label}
                {question.required && <span className="text-red-500 ml-1">*</span>}
            </label>

            {question.description && (
                <p className="text-gray-500 text-sm mb-4">{question.description}</p>
            )}

            <div className="mt-2">
                {question.type === 'short_text' && (
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Your answer"
                    />
                )}

                {question.type === 'paragraph' && (
                    <textarea
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                        rows={3}
                        placeholder="Your answer"
                    />
                )}

                {question.type === 'single_choice' && (
                    <div className="space-y-2">
                        {question.options?.map((option) => (
                            <label key={option} className="flex items-center space-x-3">
                                <input
                                    type="radio"
                                    name={question.id}
                                    value={option}
                                    checked={value === option}
                                    onChange={(e) => onChange(e.target.value)}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                />
                                <span className="text-gray-700">{option}</span>
                            </label>
                        ))}
                    </div>
                )}

                {question.type === 'multiple_choice' && (
                    <div className="space-y-2">
                        {question.options?.map((option) => (
                            <label key={option} className="flex items-center space-x-3">
                                <input
                                    type="checkbox"
                                    value={option}
                                    checked={(value || []).includes(option)}
                                    onChange={(e) => {
                                        const current = value || [];
                                        if (e.target.checked) {
                                            onChange([...current, option]);
                                        } else {
                                            onChange(current.filter((v: string) => v !== option));
                                        }
                                    }}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                />
                                <span className="text-gray-700">{option}</span>
                            </label>
                        ))}
                    </div>
                )}

                {question.type === 'dropdown' && (
                    <select
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                    >
                        <option value="">Select an option</option>
                        {question.options?.map((option) => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                )}

                {question.type === 'file_upload' && (
                    <div>
                        <input
                            type="file"
                            onChange={handleFileUpload}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {value && (
                            <div className="mt-2 text-sm text-green-600">
                                File uploaded: <a href={value.url} target="_blank" rel="noopener noreferrer" className="underline">{value.name}</a>
                            </div>
                        )}
                    </div>
                )}

                {question.type === 'date' && (
                    <input
                        type="date"
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        className="p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                    />
                )}
            </div>

            {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
        </div>
    );
}
