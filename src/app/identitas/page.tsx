"use client";

import { IdentityForm } from "@/components/identity-form";
import { PageHeader } from "@/components/ui";

export default function IdentitasPage() {
  return (
    <>
      <PageHeader
        title="Identitas Kelas & Wali Kelas"
        description="Perubahan di sini langsung tampil di dashboard, menu, dan kop laporan."
      />
      <IdentityForm />
    </>
  );
}
