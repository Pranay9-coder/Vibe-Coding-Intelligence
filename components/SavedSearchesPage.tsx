'use client';

import React, { useState, useEffect } from 'react';
import { SavedSearch } from '@/types';
import Button from '@/components/Button';
import { useToast } from '@/components/Toast';
import { Trash2, Play, Plus } from 'lucide-react';
import { getSavedSearches, saveSearch, deleteSavedSearch } from '@/lib/storage';
import { formatDate } from '@/lib/utils';

const SavedSearchesPage: React.FC = () => {
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [newSearchName, setNewSearchName] = useState('');
  const [newSearchQuery, setNewSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    setSearches(getSavedSearches());
  }, []);

  const handleSaveSearch = () => {
    if (!newSearchName.trim() || !newSearchQuery.trim()) {
      addToast('Name and query are required', 'error');
      return;
    }

    const search = saveSearch(newSearchName, newSearchQuery, {});
    setSearches([...searches, search]);
    setNewSearchName('');
    setNewSearchQuery('');
    setShowForm(false);
    addToast('Search saved', 'success');
  };

  const handleDeleteSearch = (id: string) => {
    if (window.confirm('Delete this saved search?')) {
      deleteSavedSearch(id);
      setSearches(searches.filter(s => s.id !== id));
      addToast('Search deleted', 'success');
    }
  };

  const handleRunSearch = (search: SavedSearch) => {
    // In a real app, this would navigate to /companies with the query params
    addToast(`Running search: "${search.query}"`, 'info');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Saved Searches</h1>
            <p className="text-gray-600">Quickly access your favorite searches</p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={18} className="mr-2" />
            Save Search
          </Button>
        </div>

        {/* Save Search Form */}
        {showForm && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Save New Search</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Name
                </label>
                <input
                  type="text"
                  value={newSearchName}
                  onChange={(e) => setNewSearchName(e.target.value)}
                  placeholder="e.g., Series A AI Companies"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Query
                </label>
                <textarea
                  value={newSearchQuery}
                  onChange={(e) => setNewSearchQuery(e.target.value)}
                  placeholder="e.g., AI machine learning"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={2}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="primary" onClick={handleSaveSearch}>
                  Save Search
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowForm(false);
                    setNewSearchName('');
                    setNewSearchQuery('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Searches List */}
        {searches.length > 0 ? (
          <div className="space-y-3">
            {searches.map(search => (
              <div
                key={search.id}
                className="bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between hover:shadow-md transition-shadow"
              >
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{search.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">Query: {search.query}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Saved {formatDate(search.createdAt)}
                  </p>
                </div>

                <div className="flex gap-2 ml-4">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleRunSearch(search)}
                  >
                    <Play size={14} className="mr-1" />
                    Run
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteSearch(search.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500 text-lg mb-4">No saved searches yet</p>
            <Button variant="primary" onClick={() => setShowForm(true)}>
              <Plus size={18} className="mr-2" />
              Save Your First Search
            </Button>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">💡 Tip</h3>
          <p className="text-sm text-blue-800">
            Save frequently used searches to quickly find relevant companies. You can save searches with sectors, stages, and locations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SavedSearchesPage;
