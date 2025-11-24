import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Form, FormResponse } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Download } from 'lucide-react';

export default function AnalyticsPage() {
    const { formId } = useParams<{ formId: string }>();
    const [form, setForm] = useState<Form | null>(null);
    const [responses, setResponses] = useState<FormResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!formId) return;
            try {
                const formDoc = await getDoc(doc(db, 'forms', formId));
                if (formDoc.exists()) {
                    setForm({ id: formDoc.id, ...formDoc.data() } as Form);
                }

                const responsesQuery = query(
                    collection(db, 'forms', formId, 'responses'),
                    orderBy('submittedAt', 'desc')
                );
                const responsesSnap = await getDocs(responsesQuery);
                const responsesData = responsesSnap.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as FormResponse[];

                setResponses(responsesData);
            } catch (error) {
                console.error('Error fetching analytics data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [formId]);

    const handleExport = async (format: 'csv' | 'xlsx') => {
        setExporting(true);
        try {
            // Prepare data for export
            const exportData = responses.map(response => {
                const row: any = {
                    'Submitted At': response.submittedAt?.seconds
                        ? new Date(response.submittedAt.seconds * 1000).toLocaleString()
                        : 'N/A',
                    'Submitted By': response.submittedBy || 'Anonymous'
                };

                // Add answers for each question
                form?.questions.forEach(q => {
                    const answer = response.answers[q.id];
                    row[q.label] = Array.isArray(answer)
                        ? answer.join(', ')
                        : answer || '-';
                });

                return row;
            });

            if (format === 'csv') {
                // Generate CSV using papaparse
                const Papa = (await import('papaparse')).default;
                const csv = Papa.unparse(exportData);

                // Download CSV
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `${form?.title || 'form'}_responses_${new Date().toISOString().split('T')[0]}.csv`;
                link.click();
            } else {
                // Generate XLSX using xlsx
                const XLSX = await import('xlsx');
                const worksheet = XLSX.utils.json_to_sheet(exportData);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Responses');

                // Download XLSX
                XLSX.writeFile(workbook, `${form?.title || 'form'}_responses_${new Date().toISOString().split('T')[0]}.xlsx`);
            }
        } catch (error) {
            console.error('Export failed:', error);
            alert('Export failed. Please try again.');
        } finally {
            setExporting(false);
        }
    };

    const getChartData = (questionId: string) => {
        const counts: Record<string, number> = {};
        responses.forEach(r => {
            const answer = r.answers[questionId];
            if (Array.isArray(answer)) {
                answer.forEach(a => {
                    counts[a] = (counts[a] || 0) + 1;
                });
            } else if (typeof answer === 'string') {
                counts[answer] = (counts[answer] || 0) + 1;
            }
        });

        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    };

    if (loading) return <div className="p-8 text-center">Loading analytics...</div>;
    if (!form) return <div className="p-8 text-center text-red-500">Form not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <Link to="/" className="flex items-center text-gray-500 hover:text-gray-700 mb-4">
                        <ArrowLeft size={20} className="mr-2" />
                        Back to Dashboard
                    </Link>
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">{form.title}</h1>
                            <p className="text-gray-600 mt-1">{responses.length} responses</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleExport('csv')}
                                disabled={exporting}
                                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                <Download size={18} />
                                {exporting ? 'Exporting...' : 'Export CSV'}
                            </button>
                            <button
                                onClick={() => handleExport('xlsx')}
                                disabled={exporting}
                                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                <Download size={18} />
                                {exporting ? 'Exporting...' : 'Export Excel'}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {form.questions.map((question) => {
                        if (['short_text', 'paragraph', 'file_upload', 'date'].includes(question.type)) {
                            return null; // Skip non-chartable questions for now
                        }

                        const data = getChartData(question.id);
                        if (data.length === 0) return null;

                        return (
                            <div key={question.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">{question.label}</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#4f46e5" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        );
                    })}

                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Responses</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Time
                                        </th>
                                        {form.questions.slice(0, 3).map(q => (
                                            <th key={q.id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                {q.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {responses.slice(0, 10).map((response) => (
                                        <tr key={response.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {response.submittedAt?.seconds ? new Date(response.submittedAt.seconds * 1000).toLocaleString() : 'N/A'}
                                            </td>
                                            {form.questions.slice(0, 3).map(q => (
                                                <td key={q.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {typeof response.answers[q.id] === 'object'
                                                        ? JSON.stringify(response.answers[q.id])
                                                        : String(response.answers[q.id] || '-')}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
