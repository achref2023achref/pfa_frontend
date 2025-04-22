'use client';

import { Suspense, ReactNode } from 'react';
import Layout from "@/components/Layout";
import GestionNotesForm from './GestionNotesForm';

export default function GestionNotes() {
  const content: ReactNode = (
    <Suspense fallback={<div>Chargement...</div>}>
      <GestionNotesForm />
    </Suspense>
  );

  return (
    <Layout title="Gestion des Notes" children={content} />
  );
} 