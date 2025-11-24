import { useState } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Question } from '../../types';
import QuestionEditor from './QuestionEditor';
import { Plus, Save } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface FormBuilderProps {
    initialQuestions?: Question[];
    onSave: (questions: Question[]) => void;
    title: string;
    setTitle: (title: string) => void;
    description: string;
    setDescription: (desc: string) => void;
}

export default function FormBuilder({ initialQuestions = [], onSave, title, setTitle, description, setDescription }: FormBuilderProps) {
    const [questions, setQuestions] = useState<Question[]>(initialQuestions);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setQuestions((items) => {
                const oldIndex = items.findIndex((q) => q.id === active.id);
                const newIndex = items.findIndex((q) => q.id === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const addQuestion = () => {
        const newQuestion: Question = {
            id: uuidv4(),
            type: 'short_text',
            label: '',
            required: false,
            options: ['Option 1'],
        };
        setQuestions([...questions, newQuestion]);
    };

    const updateQuestion = (updated: Question) => {
        setQuestions(questions.map((q) => (q.id === updated.id ? updated : q)));
    };

    const deleteQuestion = (id: string) => {
        setQuestions(questions.filter((q) => q.id !== id));
    };

    return (
        <div className="max-w-3xl mx-auto pb-20">
            <div className="bg-white p-6 rounded-lg shadow mb-6 border-t-8 border-indigo-600">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Form Title"
                    className="w-full text-3xl font-bold border-b-2 border-transparent hover:border-gray-200 focus:border-indigo-500 outline-none mb-2 py-2 transition-colors"
                />
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Form Description"
                    className="w-full text-gray-600 border-b-2 border-transparent hover:border-gray-200 focus:border-indigo-500 outline-none resize-none py-2 transition-colors"
                    rows={2}
                />
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={questions.map(q => q.id)} strategy={verticalListSortingStrategy}>
                    {questions.map((question) => (
                        <QuestionEditor
                            key={question.id}
                            question={question}
                            onChange={updateQuestion}
                            onDelete={() => deleteQuestion(question.id)}
                        />
                    ))}
                </SortableContext>
            </DndContext>

            <div className="fixed bottom-8 right-8 flex flex-col gap-4">
                <button
                    onClick={addQuestion}
                    className="bg-white p-4 rounded-full shadow-lg hover:shadow-xl text-indigo-600 transition-all transform hover:scale-105"
                    title="Add Question"
                >
                    <Plus size={24} />
                </button>
                <button
                    onClick={() => onSave(questions)}
                    className="bg-indigo-600 p-4 rounded-full shadow-lg hover:shadow-xl text-white transition-all transform hover:scale-105"
                    title="Save Form"
                >
                    <Save size={24} />
                </button>
            </div>
        </div>
    );
}
