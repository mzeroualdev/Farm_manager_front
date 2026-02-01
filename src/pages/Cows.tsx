import React, { useEffect, useState, useMemo } from 'react';
import api from '../api/client';
import { Plus, Trash2, Edit2, X, Search, Filter, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface Cow {
    id: number;
    tagNumber: string;
    breed: string;
    age: number;
    healthStatus: string;
    entryDate: string;
}

export const Cows = () => {
    const [cows, setCows] = useState<Cow[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCow, setEditingCow] = useState<Cow | null>(null);

    // Filter & Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [healthFilter, setHealthFilter] = useState('All');

    // Delete Modal State
    const [deleteId, setDeleteId] = useState<number | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        tagNumber: '',
        breed: '',
        age: '',
        healthStatus: 'Healthy'
    });

    const fetchCows = async () => {
        try {
            const response = await api.get<Cow[]>('/cows');
            setCows(response.data);
        } catch (error) {
            console.error("Failed to fetch cows", error);
            toast.error("Failed to fetch cows");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCows();
    }, []);

    const filteredCows = useMemo(() => {
        return cows.filter(cow => {
            const matchesSearch = cow.tagNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cow.breed.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFilter = healthFilter === 'All' || cow.healthStatus === healthFilter;
            return matchesSearch && matchesFilter;
        });
    }, [cows, searchTerm, healthFilter]);

    const confirmDelete = async () => {
        if (!deleteId) return;
        try {
            await api.delete(`/cows/${deleteId}`);
            toast.success("Cow deleted successfully");
            fetchCows();
        } catch (error) {
            console.error("Failed to delete cow", error);
            toast.error("Failed to delete cow");
        } finally {
            setDeleteId(null);
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                age: Number(formData.age)
            };

            if (editingCow) {
                await api.put(`/cows/${editingCow.id}`, payload);
                toast.success("Cow updated successfully");
            } else {
                await api.post('/cows', payload);
                toast.success("Cow added successfully");
            }

            closeModal();
            fetchCows();
        } catch (error) {
            console.error(editingCow ? "Failed to update cow" : "Failed to create cow", error);
            toast.error(editingCow ? "Failed to update cow" : "Failed to create cow");
        }
    };

    const handleEdit = (cow: Cow) => {
        setEditingCow(cow);
        setFormData({
            tagNumber: cow.tagNumber,
            breed: cow.breed,
            age: cow.age.toString(),
            healthStatus: cow.healthStatus
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCow(null);
        setFormData({ tagNumber: '', breed: '', age: '', healthStatus: 'Healthy' });
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Cow Inventory</h1>
                    <p className="text-gray-500 mt-1">Manage your herd, track health, and monitor productivity.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg flex items-center justify-center space-x-2 transition-all shadow-sm hover:shadow-md"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add New Cow</span>
                </button>
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by Tag Number or Breed..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="relative w-full md:w-48">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all appearance-none bg-white"
                        value={healthFilter}
                        onChange={(e) => setHealthFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="Healthy">Healthy</option>
                        <option value="Sick">Sick</option>
                        <option value="Pregnant">Pregnant</option>
                        <option value="Dry">Dry</option>
                    </select>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tag Number</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Breed</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Age (Years)</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Health Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            <AnimatePresence mode="popLayout">
                                {filteredCows.length === 0 ? (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <div className="p-3 bg-gray-100 rounded-full">
                                                    <Search className="w-6 h-6 text-gray-400" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-900">No cows found</p>
                                                <p className="text-sm">Try adjusting your search or filter</p>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ) : (
                                    filteredCows.map((cow) => (
                                        <motion.tr
                                            key={cow.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="hover:bg-gray-50 transition-colors group"
                                        >
                                            <td className="px-6 py-4 font-medium text-gray-900 bg-transparent">{cow.tagNumber}</td>
                                            <td className="px-6 py-4 text-gray-600">{cow.breed}</td>
                                            <td className="px-6 py-4 text-gray-600">{cow.age}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-xs font-medium rounded-full inline-flex items-center gap-1.5
                                                    ${cow.healthStatus === 'Healthy' ? 'bg-green-100 text-green-700' :
                                                        cow.healthStatus === 'Sick' ? 'bg-red-100 text-red-700' :
                                                            cow.healthStatus === 'Pregnant' ? 'bg-purple-100 text-purple-700' :
                                                                'bg-orange-100 text-orange-700'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cow.healthStatus === 'Healthy' ? 'bg-green-500' :
                                                            cow.healthStatus === 'Sick' ? 'bg-red-500' :
                                                                cow.healthStatus === 'Pregnant' ? 'bg-purple-500' :
                                                                    'bg-orange-500'
                                                        }`}></span>
                                                    {cow.healthStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleEdit(cow)}
                                                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteId(cow.id)}
                                                        className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeModal}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-lg relative z-10 overflow-hidden"
                        >
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                                <h2 className="text-xl font-bold text-gray-900">{editingCow ? 'Edit Cow' : 'Add New Cow'}</h2>
                                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Tag Number</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                            value={formData.tagNumber}
                                            onChange={(e) => setFormData({ ...formData, tagNumber: e.target.value })}
                                            placeholder="e.g. 101"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Breed</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                            value={formData.breed}
                                            onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                                            placeholder="e.g. Holstein"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Age (Years)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="0.1"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                        value={formData.age}
                                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Health Status</label>
                                    <div className="relative">
                                        <select
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all appearance-none bg-white"
                                            value={formData.healthStatus}
                                            onChange={(e) => setFormData({ ...formData, healthStatus: e.target.value })}
                                        >
                                            <option value="Healthy">Healthy</option>
                                            <option value="Sick">Sick</option>
                                            <option value="Pregnant">Pregnant</option>
                                            <option value="Dry">Dry</option>
                                        </select>
                                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-500">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors font-medium shadow-sm hover:shadow"
                                    >
                                        {editingCow ? 'Save Changes' : 'Add Cow'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {deleteId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setDeleteId(null)}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-md relative z-10 overflow-hidden p-6 text-center"
                        >
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Cow?</h3>
                            <p className="text-gray-500 mb-6">
                                Are you sure you want to delete this cow? This action cannot be undone.
                            </p>
                            <div className="flex justify-center space-x-3">
                                <button
                                    onClick={() => setDeleteId(null)}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors font-medium shadow-sm hover:shadow"
                                >
                                    Delete Cow
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
