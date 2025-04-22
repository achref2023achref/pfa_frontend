'use client';

/// <reference types="react" />
/// <reference types="react-dom" />

import React, { useState, FormEvent, ChangeEvent } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface FormData {
  nom: string;
  prenom: string;
  note: number;
}

interface FormData {
  year: string;
  notes: {
    trimestre1: string;
    trimestre2: string;
    trimestre3: string;
  };
}

interface FormEvent {
  preventDefault(): void;
}

interface ChangeEvent {
  target: {
    name: string;
    value: string;
  };
}

export default function GestionNotesForm() {
  const [formData, setFormData] = useState<FormData>({
    year: '',
    notes: {
      trimestre1: '',
      trimestre2: '',
      trimestre3: ''
    }
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            mutation UpdateNotes($matricule: String!, $year: String!, $notes: NotesInput!) {
              updateNotes(matricule: $matricule, year: $year, notes: $notes) {
                success
                message
              }
            }
          `,
          variables: {
            matricule: '123456', // TODO: Replace with actual matricule
            year: formData.year,
            notes: formData.notes
          }
        })
      });

      const result = await response.json();
      if (!result.data?.updateNotes?.success) {
        throw new Error(result.data?.updateNotes?.message || 'Erreur lors de la mise à jour des notes');
      }

      setFormData({
        year: '',
        notes: {
          trimestre1: '',
          trimestre2: '',
          trimestre3: ''
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent) => {
    const { name, value } = e.target;
    if (name.startsWith('trimestre')) {
      setFormData((prev: FormData) => ({
        ...prev,
        notes: {
          ...prev.notes,
          [name]: value
        }
      }));
    } else {
      setFormData((prev: FormData) => ({
        ...prev,
        [name]: value
      }));
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Gestion des Notes</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="year" className="block text-sm font-medium text-gray-700">
            Année
          </label>
          <input
            type="text"
            id="year"
            name="year"
            value={formData.year}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label htmlFor="trimestre1" className="block text-sm font-medium text-gray-700">
            Notes - Trimestre 1
          </label>
          <input
            type="text"
            id="trimestre1"
            name="trimestre1"
            value={formData.notes.trimestre1}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="trimestre2" className="block text-sm font-medium text-gray-700">
            Notes - Trimestre 2
          </label>
          <input
            type="text"
            id="trimestre2"
            name="trimestre2"
            value={formData.notes.trimestre2}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="trimestre3" className="block text-sm font-medium text-gray-700">
            Notes - Trimestre 3
          </label>
          <input
            type="text"
            id="trimestre3"
            name="trimestre3"
            value={formData.notes.trimestre3}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-md">
            {error}
          </div>
        )}
      </form>
    </div>
  );
} 