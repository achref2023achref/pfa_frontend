'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { gql, useMutation, ApolloProvider } from '@apollo/client';
import { client } from './apollo-client';

const SET_NOTE_CARRIERE = gql`
  query SetNoteCarriere(
    $idt_matag: String!
    $annee: String!
    $noteAnn: Float!
    $noteAnnTr1: Float!
    $noteAnnTr2: Float!
    $noteAnnTr3: Float!
    $noteAnnTr4: Float!
  ) {
    SetNoteCarriere(
      idt_matag: $idt_matag
      annee: $annee
      noteAnn: $noteAnn
      noteAnnTr1: $noteAnnTr1
      noteAnnTr2: $noteAnnTr2
      noteAnnTr3: $noteAnnTr3
      noteAnnTr4: $noteAnnTr4
    ) {
      Status
      Message
    }
  }
`;

function GestionNotesForm() {
  const { data: session } = useSession();
  const [formData, setFormData] = useState({
    annee: '',
    noteAnn: '',
    noteAnnTr1: '',
    noteAnnTr2: '',
    noteAnnTr3: '',
    noteAnnTr4: '',
  });

  const [setNoteCarriere, { loading, error }] = useMutation(SET_NOTE_CARRIERE);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await setNoteCarriere({
        variables: {
          idt_matag: session?.user?.matricule,
          annee: formData.annee,
          noteAnn: parseFloat(formData.noteAnn),
          noteAnnTr1: parseFloat(formData.noteAnnTr1),
          noteAnnTr2: parseFloat(formData.noteAnnTr2),
          noteAnnTr3: parseFloat(formData.noteAnnTr3),
          noteAnnTr4: parseFloat(formData.noteAnnTr4),
        },
      });

      if (data?.SetNoteCarriere?.Status) {
        alert('Notes mises à jour avec succès');
        setFormData({
          annee: '',
          noteAnn: '',
          noteAnnTr1: '',
          noteAnnTr2: '',
          noteAnnTr3: '',
          noteAnnTr4: '',
        });
      } else {
        alert('Erreur lors de la mise à jour des notes');
      }
    } catch (err) {
      console.error('Erreur:', err);
      alert('Une erreur est survenue');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Gestion des Notes</h1>
      
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="annee">
              Année
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="annee"
              name="annee"
              type="text"
              value={formData.annee}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="noteAnn">
              Note Annuelle
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="noteAnn"
              name="noteAnn"
              type="number"
              step="0.01"
              value={formData.noteAnn}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="noteAnnTr1">
              Note Trimestre 1
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="noteAnnTr1"
              name="noteAnnTr1"
              type="number"
              step="0.01"
              value={formData.noteAnnTr1}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="noteAnnTr2">
              Note Trimestre 2
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="noteAnnTr2"
              name="noteAnnTr2"
              type="number"
              step="0.01"
              value={formData.noteAnnTr2}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="noteAnnTr3">
              Note Trimestre 3
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="noteAnnTr3"
              name="noteAnnTr3"
              type="number"
              step="0.01"
              value={formData.noteAnnTr3}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="noteAnnTr4">
              Note Trimestre 4
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="noteAnnTr4"
              name="noteAnnTr4"
              type="number"
              step="0.01"
              value={formData.noteAnnTr4}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>

        {error && (
          <div className="mt-4 text-red-500">
            Une erreur est survenue lors de l'enregistrement des notes.
          </div>
        )}
      </form>
    </div>
  );
}

export default function GestionNotes() {
  return (
    <ApolloProvider client={client}>
      <GestionNotesForm />
    </ApolloProvider>
  );
} 