"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import Layout from "@/components/Layout";
import GestionNotesForm from './GestionNotesForm';

export default function GestionNotes() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  return (
    <Layout title="Gestion des Notes">
      <GestionNotesForm />
    </Layout>
  );
} 