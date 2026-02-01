import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { Plus, Trash2, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';

interface Cow {
    id: number;
    tagNumber: string;
    breed: string;
}

interface MilkingLog {
    id: number;
    date: string;
    time: string;
    quantityLiters: number;
    notes: string;
    cow: Cow;
}

export const Milking = () => {
    const [logs, setLogs] = useState<MilkingLog[]>([]);
    const [cows, setCows] = useState<Cow[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const [formData, setFormData] = useState({
        cowId: '',
        date: new Date().toISOString().split('T')[0],
        time: 'AM',
        quantityLiters: '',
        notes: ''
    });

    const fetchData = async () => {
        try {
            const [logsRes, cowsRes] = await Promise.all([
                api.get<MilkingLog[]>('/milking'),
                api.get<Cow[]>('/cows')
            ]);
            setLogs(logsRes.data);
            setCows(cowsRes.data);
        } catch (error) {
            console.error("Failed to fetch data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/milking', {
                ...formData,
                quantityLiters: Number(formData.quantityLiters),
                cow: { id: Number(formData.cowId) }
            });
            setShowModal(false);
            setFormData({ ...formData, quantityLiters: '', notes: '' });
            fetchData();
        } catch (error) {
            console.error("Failed to create log", error);
            alert("Failed to create log");
        }
    };

    const deleteLog = async (id: number) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/milking/${id}`);
            fetchData();
        } catch (error) {
            console.error("Failed to delete log", error);
        }
    }

    // Process data for chart
    const chartData = logs.reduce((acc: any[], log) => {
        const date = log.date;
        const existing = acc.find(item => item.date === date);
        if (existing) {
            existing.liters += log.quantityLiters;
        } else {
            acc.push({ date, liters: log.quantityLiters });
        }
        return acc;
    }, []).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Milking Logs</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    <span>Log Milk</span>
                </button>
            </div>

            {/* Chart */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Daily Production (Liters)</h2>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="liters" stroke="#2563eb" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Cow Tag</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Time</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Quantity (L)</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Notes</th>
                            <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {logs.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                    No logs found.
                                </td>
                            </tr>
                        ) : (
                            logs.map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-gray-900">{format(parseISO(log.date), 'MMM d, yyyy')}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{log.cow?.tagNumber || 'Unknown'}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${log.time === 'AM' ? 'bg-yellow-100 text-yellow-700' : 'bg-indigo-100 text-indigo-700'
                                            }`}>
                                            {log.time}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-700">{log.quantityLiters} L</td>
                                    <td className="px-6 py-4 text-gray-500 text-sm">{log.notes}</td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => deleteLog(log.id)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900">Log Milking Session</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Cow</label>
                                <select
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    value={formData.cowId}
                                    onChange={(e) => setFormData({ ...formData, cowId: e.target.value })}
                                >
                                    <option value="">-- Select Cow --</option>
                                    {cows.map(cow => (
                                        <option key={cow.id} value={cow.id}>{cow.tagNumber} ({cow.breed})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                    <select
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        value={formData.time}
                                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    >
                                        <option value="AM">AM</option>
                                        <option value="PM">PM</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (Liters)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    value={formData.quantityLiters}
                                    onChange={(e) => setFormData({ ...formData, quantityLiters: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    rows={3}
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md"
                                >
                                    Save Log
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
