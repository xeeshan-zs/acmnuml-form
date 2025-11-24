import React from 'react';
import type { Question, QuestionType } from '../../types';
import { Trash2, GripVertical } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface QuestionEditorProps {
    question: Question;
    onChange: (updated: Question) => void;
    onDelete: () => void;
}

export default function QuestionEditor({ question, onChange, onDelete }: QuestionEditorProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: question.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        onChange({ ...question, type: e.target.value as QuestionType });
    };

    const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ ...question, label: e.target.value });
    };

    const handleRequiredChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ ...question, required: e.target.checked });
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...(question.options || [])];
        newOptions[index] = value;
        onChange({ ...question, options: newOptions });
    };

    const addOption = () => {
        onChange({ ...question, options: [...(question.options || []), `Option ${(question.options?.length || 0) + 1}`] });
    };

    const removeOption = (index: number) => {
        const newOptions = [...(question.options || [])];
        newOptions.splice(index, 1);
        onChange({ ...question, options: newOptions });
    };

    return (
        <div ref={setNodeRef} style={style} className="bg-white p-4 rounded-lg shadow mb-4 border border-gray-200">
            <div className="flex items-start gap-4">
                <div {...attributes} {...listeners} className="cursor-move mt-2 text-gray-400 hover:text-gray-600">
                    <GripVertical size={20} />
                </div>

                <div className="flex-1 space-y-4">
                    <div className="flex gap-4">
                        <input
                            type="text"
                            value={question.label}
                            onChange={handleLabelChange}
                            placeholder="Question Title"
                            className="flex-1 p-2 border-b-2 border-gray-200 focus:border-indigo-500 outline-none text-lg font-medium bg-gray-50 focus:bg-white transition-colors"
                        />

                        <select
                            value={question.type}
                            onChange={handleTypeChange}
                            className="p-2 border rounded bg-white"
                        >
                            <option value="short_text">Short Text</option>
                            <option value="paragraph">Paragraph</option>
                            <option value="single_choice">Multiple Choice</option>
                            <option value="multiple_choice">Checkboxes</option>
                            <option value="dropdown">Dropdown</option>
                            <option value="date">Date</option>
                            <option value="file_upload">File Upload</option>
                            <option value="linear_scale">Linear Scale</option>
                        </select>
                    </div>

                    {(question.type === 'single_choice' || question.type === 'multiple_choice' || question.type === 'dropdown') && (
                        <div className="space-y-2 ml-4">
                            {question.options?.map((option, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <div className="w-4 h-4 border border-gray-300 rounded-full" />
                                    <input
                                        type="text"
                                        value={option}
                                        onChange={(e) => handleOptionChange(index, e.target.value)}
                                        className="flex-1 p-1 border-b border-transparent hover:border-gray-200 focus:border-indigo-500 outline-none"
                                    />
                                    <button onClick={() => removeOption(index)} className="text-gray-400 hover:text-red-500">
                                        &times;
                                    </button>
                                </div>
                            ))}
                            <button onClick={addOption} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                                + Add Option
                            </button>
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-100">
                        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={question.required}
                                onChange={handleRequiredChange}
                                className="rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            Required
                        </label>

                        <div className="h-6 w-px bg-gray-300" />

                        <button onClick={onDelete} className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors">
                            <Trash2 size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
