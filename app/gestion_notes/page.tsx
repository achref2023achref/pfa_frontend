import { Suspense } from 'react';
import Layout from "@/components/Layout";
import GestionNotesForm from './GestionNotesForm';

export default function GestionNotes() {
  return (
    <Layout title="Gestion des Notes">
      <Suspense fallback={<div>Chargement...</div>}>
        <GestionNotesForm />
      </Suspense>
    </Layout>
  );
} 