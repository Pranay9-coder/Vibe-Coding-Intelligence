'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Company, EnrichedData, ScoringResult, CompanyNote } from '@/types';
import Button from '@/components/Button';
import { Skeleton, SkeletonCard } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import {
  Globe,
  ArrowLeft,
  Zap,
  MessageSquare,
  Share2,
  Loader2
} from 'lucide-react';
import companies from '@/data/companies.json';
import {
  getCompanyNotes,
  saveNote,
  deleteNote,
  addCompanyToList,
  getLists,
  getThesis,
  saveThesis
} from '@/lib/storage';
import { scoreCompanyAgainstThesis, formatDate, generateId } from '@/lib/utils';

interface CompanyDetailPageProps {
  id: string;
}

const CompanyDetailPage: React.FC<CompanyDetailPageProps> = ({ id }) => {
  const [company, setCompany] = useState<Company | null>(null);
  const [enrichedData, setEnrichedData] = useState<EnrichedData | null>(null);
  const [scoringResult, setScoringResult] = useState<ScoringResult | null>(null);
  const [notes, setNotes] = useState<CompanyNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState(false);
  const [lists, setLists] = useState<any[]>([]);
  const [selectedListId, setSelectedListId] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    // Load company
    const typedCompanies: Company[] = companies as Company[];
    const found = typedCompanies.find(c => c.id === id);
    setCompany(found || null);

    // Load related data
    setNotes(getCompanyNotes(id));
    setLists(getLists());
    setLoading(false);
  }, [id]);

  const handleEnrich = async () => {
    if (!company?.website) {
      addToast('No website URL available', 'error');
      return;
    }

    setEnriching(true);
    try {
      console.log('Enriching company:', company.name, company.website);
      
      const response = await fetch('/api/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: company.website })
      });

      console.log('Response status:', response.status, response.statusText);
      
      let data;
      const textResponse = await response.text();
      console.log('Raw response:', textResponse);

      try {
        data = JSON.parse(textResponse);
      } catch (e) {
        console.error('Failed to parse response as JSON:', textResponse);
        throw new Error('Invalid response from server');
      }

      if (!response.ok) {
        const errorMessage = data.message || data.error || `Enrichment failed (${response.status})`;
        console.error('Enrichment error details:', data);
        throw new Error(errorMessage);
      }

      setEnrichedData(data);

      // Score against thesis if available
      const thesis = getThesis();
      if (thesis && data.keywords) {
        const scoring = scoreCompanyAgainstThesis(data.keywords, thesis);
        setScoringResult(scoring);
      }

      addToast('Company enriched successfully', 'success');
    } catch (error) {
      console.error('Enrichment error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to enrich company';
      addToast(errorMessage, 'error');
    } finally {
      setEnriching(false);
    }
  };

  const handleAddNote = () => {
    if (!newNote.trim()) {
      addToast('Note cannot be empty', 'error');
      return;
    }

    const note = saveNote(id, newNote);
    setNotes([...notes, note]);
    setNewNote('');
    addToast('Note added', 'success');
  };

  const handleDeleteNote = (noteId: string) => {
    deleteNote(noteId);
    setNotes(notes.filter(n => n.id !== noteId));
    addToast('Note deleted', 'success');
  };

  const handleAddToList = () => {
    if (!selectedListId) {
      addToast('Please select a list', 'error');
      return;
    }

    addCompanyToList(selectedListId, id);
    addToast('Added to list', 'success');
    setSelectedListId('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto p-6 md:p-8">
          <SkeletonCard />
          <div className="mt-6"><SkeletonCard /></div>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto p-6 md:p-8">
          <Link href="/companies" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6">
            <ArrowLeft size={18} />
            Back to Companies
          </Link>
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-gray-500 text-lg">Company not found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6 md:p-8">
        {/* Back button */}
        <Link href="/companies" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6">
          <ArrowLeft size={18} />
          Back to Companies
        </Link>

        {/* Company Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{company.name}</h1>
              <p className="text-gray-600 text-lg">{company.description}</p>
            </div>
            <span className="px-4 py-2 rounded-full font-medium bg-blue-100 text-blue-800">
              {company.stage}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
            <div>
              <p className="text-sm text-gray-600">Sector</p>
              <p className="font-medium text-gray-900">{company.sector}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-medium text-gray-900">{company.location}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Founded</p>
              <p className="font-medium text-gray-900">{company.founded || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Team Size</p>
              <p className="font-medium text-gray-900">{company.teamSize || 'N/A'}</p>
            </div>
          </div>

          <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Globe size={16} className="mr-2" />
                  Visit Website
                </Button>
              </a>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={handleEnrich}
              loading={enriching}
              disabled={!company.website || enriching}
            >
              <Zap size={16} className="mr-2" />
              {enriching ? 'Enriching...' : 'Enrich'}
            </Button>
          </div>
        </div>

        {/* Enrichment Results */}
        {enrichedData && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Enrichment Results</h2>

            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Summary</h3>
              <p className="text-gray-700">{enrichedData.summary}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">What They Do</h3>
                <ul className="space-y-1">
                  {enrichedData.whatTheyDo.map((item, i) => (
                    <li key={i} className="text-gray-700">• {item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {enrichedData.keywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-800">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Derived Signals</h3>
              <ul className="space-y-1">
                {enrichedData.derivedSignals.map((signal, i) => (
                  <li key={i} className="text-gray-700">• {signal}</li>
                ))}
              </ul>
            </div>

            {scoringResult && (
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-medium text-gray-900 mb-2">Thesis Score</h3>
                <div className="mb-3">
                  <div className="flex items-center gap-2">
                    <div className="text-3xl font-bold text-blue-600">{scoringResult.score}</div>
                    <span className="text-gray-600">/100</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${scoringResult.score}%` }}
                    />
                  </div>
                </div>
                <ul className="text-sm space-y-1">
                  {scoringResult.explanation.map((exp, i) => (
                    <li key={i} className="text-gray-700">• {exp}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Add to List */}
        {lists.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Add to List</h3>
            <div className="flex gap-2">
              <select
                value={selectedListId}
                onChange={(e) => setSelectedListId(e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a list</option>
                {lists.map(list => (
                  <option key={list.id} value={list.id}>{list.name}</option>
                ))}
              </select>
              <Button variant="primary" onClick={handleAddToList}>
                <Share2 size={16} />
              </Button>
            </div>
          </div>
        )}

        {/* Notes Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Notes</h2>

          <div className="mb-4">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note about this company..."
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
            />
            <Button
              variant="primary"
              size="sm"
              onClick={handleAddNote}
              className="mt-2"
            >
              <MessageSquare size={16} className="mr-2" />
              Add Note
            </Button>
          </div>

          {notes.length > 0 ? (
            <div className="space-y-3">
              {notes.map(note => (
                <div key={note.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-sm text-gray-600">{formatDate(note.createdAt)}</p>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-gray-700">{note.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No notes yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyDetailPage;
