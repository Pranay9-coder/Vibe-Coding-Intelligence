'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { SavedList } from '@/types';
import Button from '@/components/Button';
import { useToast } from '@/components/Toast';
import { Trash2, Download, Plus } from 'lucide-react';
import { getLists, createList, deleteList, removeCompanyFromList } from '@/lib/storage';
import companies from '@/data/companies.json';
import { Company } from '@/types';

const ListsPage: React.FC = () => {
  const [lists, setLists] = useState<SavedList[]>([]);
  const [newListName, setNewListName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const { addToast } = useToast();
  const typedCompanies: Company[] = companies as Company[];

  useEffect(() => {
    setLists(getLists());
  }, []);

  const handleCreateList = () => {
    if (!newListName.trim()) {
      addToast('List name cannot be empty', 'error');
      return;
    }

    const list = createList(newListName);
    setLists([...lists, list]);
    setNewListName('');
    setShowForm(false);
    addToast('List created', 'success');
  };

  const handleDeleteList = (id: string) => {
    if (window.confirm('Delete this list? This action cannot be undone.')) {
      deleteList(id);
      setLists(lists.filter(l => l.id !== id));
      addToast('List deleted', 'success');
    }
  };

  const handleRemoveCompany = (listId: string, companyId: string) => {
    removeCompanyFromList(listId, companyId);
    setLists(lists.map(l =>
      l.id === listId
        ? { ...l, companyIds: l.companyIds.filter(id => id !== companyId) }
        : l
    ));
    addToast('Company removed', 'success');
  };

  const exportListAsCSV = (list: SavedList) => {
    const listCompanies = list.companyIds
      .map(id => typedCompanies.find(c => c.id === id))
      .filter(Boolean) as Company[];

    const headers = ['Name', 'Sector', 'Stage', 'Location', 'Website'];
    const rows = listCompanies.map(c => [
      c.name,
      c.sector,
      c.stage,
      c.location,
      c.website || ''
    ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${list.name}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    addToast('List exported as CSV', 'success');
  };

  const exportListAsJSON = (list: SavedList) => {
    const listCompanies = list.companyIds
      .map(id => typedCompanies.find(c => c.id === id))
      .filter(Boolean);

    const json = JSON.stringify({ name: list.name, companies: listCompanies }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${list.name}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    addToast('List exported as JSON', 'success');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Lists</h1>
            <p className="text-gray-600">Organize and manage company collections</p>
          </div>
          <Button
            variant="primary"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={18} className="mr-2" />
            New List
          </Button>
        </div>

        {/* Create List Form */}
        {showForm && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New List</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name (e.g., Series A Healthcare)"
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateList();
                }}
              />
              <Button variant="primary" onClick={handleCreateList}>
                Create
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setShowForm(false);
                  setNewListName('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Lists Grid */}
        {lists.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lists.map(list => (
              <div key={list.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{list.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {list.companyIds.length} compan{list.companyIds.length !== 1 ? 'ies' : 'y'}
                  </p>

                  {list.companyIds.length > 0 && (
                    <div className="mb-4 bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                      <ul className="space-y-2">
                        {list.companyIds.slice(0, 5).map(companyId => {
                          const company = typedCompanies.find(c => c.id === companyId);
                          return (
                            <li key={companyId} className="flex items-center justify-between text-sm">
                              <span className="text-gray-700">{company?.name || 'Unknown'}</span>
                              <button
                                onClick={() => handleRemoveCompany(list.id, companyId)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 size={14} />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      {list.companyIds.length > 5 && (
                        <p className="text-xs text-gray-600 mt-2">+{list.companyIds.length - 5} more</p>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2 mb-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => exportListAsCSV(list)}
                      className="flex-1"
                    >
                      <Download size={14} className="mr-1" />
                      CSV
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => exportListAsJSON(list)}
                      className="flex-1"
                    >
                      <Download size={14} className="mr-1" />
                      JSON
                    </Button>
                  </div>

                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteList(list.id)}
                    className="w-full"
                  >
                    <Trash2 size={14} className="mr-2" />
                    Delete List
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500 text-lg mb-4">No lists yet</p>
            <Button variant="primary" onClick={() => setShowForm(true)}>
              <Plus size={18} className="mr-2" />
              Create Your First List
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ListsPage;
