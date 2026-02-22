'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Company } from '@/types';
import Button from '@/components/Button';
import companies from '@/data/companies.json';
import { ArrowUpDown } from 'lucide-react';

type SortField = 'name' | 'sector' | 'stage' | 'location';
type SortOrder = 'asc' | 'desc';

interface Filters {
  sector?: string;
  stage?: string;
  location?: string;
}

const ITEMS_PER_PAGE = 10;

const CompaniesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<Filters>({});
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const typedCompanies: Company[] = companies as Company[];

  // Extract unique values for filters
  const sectors = Array.from(new Set(typedCompanies.map(c => c.sector))).sort();
  const stages = Array.from(new Set(typedCompanies.map(c => c.stage))).sort();
  const locations = Array.from(new Set(typedCompanies.map(c => c.location))).sort();

  // Filter and sort
  const filteredAndSorted = useMemo(() => {
    let result = typedCompanies.filter(company => {
      const matchesQuery =
        !searchQuery ||
        company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSector = !filters.sector || company.sector === filters.sector;
      const matchesStage = !filters.stage || company.stage === filters.stage;
      const matchesLocation = !filters.location || company.location === filters.location;

      return matchesQuery && matchesSector && matchesStage && matchesLocation;
    });

    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [searchQuery, filters, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCompanies = filteredAndSorted.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const SortHeader: React.FC<{ field: SortField; label: string }> = ({ field, label }) => (
    <th className="px-6 py-3 text-left">
      <button
        onClick={() => toggleSort(field)}
        className="flex items-center gap-2 font-medium text-gray-700 hover:text-gray-900"
      >
        {label}
        <ArrowUpDown size={14} />
      </button>
    </th>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Companies</h1>
          <p className="text-gray-600">Browse and analyze venture-backed companies</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name or description..."
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sector</label>
              <select
                value={filters.sector || ''}
                onChange={(e) => {
                  setFilters({ ...filters, sector: e.target.value || undefined });
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Sectors</option>
                {sectors.map(sector => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stage</label>
              <select
                value={filters.stage || ''}
                onChange={(e) => {
                  setFilters({ ...filters, stage: e.target.value || undefined });
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Stages</option>
                {stages.map(stage => (
                  <option key={stage} value={stage}>{stage}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <select
                value={filters.location || ''}
                onChange={(e) => {
                  setFilters({ ...filters, location: e.target.value || undefined });
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-4">
            Showing {filteredAndSorted.length} result{filteredAndSorted.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Results */}
        {paginatedCompanies.length > 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <SortHeader field="name" label="Company" />
                  <SortHeader field="sector" label="Sector" />
                  <SortHeader field="stage" label="Stage" />
                  <SortHeader field="location" label="Location" />
                  <th className="px-6 py-3 text-left font-medium text-gray-700">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginatedCompanies.map(company => (
                  <tr key={company.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        href={`/companies/${company.id}`}
                        className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        {company.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{company.sector}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {company.stage}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{company.location}</td>
                    <td className="px-6 py-4">
                      <Link href={`/companies/${company.id}`}>
                        <Button size="sm" variant="outline">
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500 text-lg">No companies found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompaniesPage;
