"use client";

import { useState } from "react";
import type { RecordCreate, RecordOut } from "../../types/api";

interface CandidateFormProps {
  initialRecord?: RecordOut;
  submitLabel: string;
  onSubmit: (record: RecordCreate) => Promise<void>;
}

interface CandidateFormValues {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string;
  cv_url: string;
  experience_years: string;
}

export function CandidateForm({
  initialRecord,
  submitLabel,
  onSubmit,
}: CandidateFormProps) {
  const [values, setValues] = useState<CandidateFormValues>({
    full_name: initialRecord?.full_name ?? "",
    email: initialRecord?.email ?? "",
    phone: initialRecord?.phone ?? "",
    position: initialRecord?.position ?? "",
    linkedin_url: initialRecord?.linkedin_url ?? "",
    cv_url: initialRecord?.cv_url ?? "",
    experience_years: initialRecord ? String(initialRecord.experience_years) : "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CandidateFormValues, string>>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateField(field: keyof CandidateFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof CandidateFormValues, string>> = {};

    if (!values.full_name.trim()) nextErrors.full_name = "El nombre completo es obligatorio.";
    if (!values.email.trim()) nextErrors.email = "El email es obligatorio.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = "Ingresa un email válido.";
    if (!values.phone.trim()) nextErrors.phone = "El teléfono es obligatorio.";
    if (!values.position.trim()) nextErrors.position = "El puesto es obligatorio.";

    if (values.linkedin_url.trim()) {
      try {
        const linkedinUrl = new URL(values.linkedin_url);
        if (!["http:", "https:"].includes(linkedinUrl.protocol)) {
          nextErrors.linkedin_url = "Ingresa una URL LinkedIn válida.";
        }
      } catch {
        nextErrors.linkedin_url = "Ingresa una URL LinkedIn válida.";
      }
    }

    if (values.cv_url.trim()) {
      try {
        const cvUrl = new URL(values.cv_url);
        if (!["http:", "https:"].includes(cvUrl.protocol)) {
          nextErrors.cv_url = "Ingresa una URL de CV válida.";
        }
      } catch {
        nextErrors.cv_url = "Ingresa una URL de CV válida.";
      }
    }

    const experience = Number(values.experience_years);
    if (values.experience_years.trim() === "" || !Number.isFinite(experience)) {
      nextErrors.experience_years = "Los años de experiencia son obligatorios.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setMessage("Revisa los campos marcados.");
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      await onSubmit({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        position: values.position.trim(),
        linkedin_url: values.linkedin_url.trim() || null,
        cv_url: values.cv_url.trim() || null,
        experience_years: experience,
      });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la candidatura. Los datos introducidos se conservan.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-lg border-2 border-nexova-primary bg-white p-5 shadow-sm sm:p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <FormField
          id="full_name"
          label="Nombre completo"
          value={values.full_name}
          error={errors.full_name}
          onChange={(value) => updateField("full_name", value)}
          required
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          value={values.email}
          error={errors.email}
          onChange={(value) => updateField("email", value)}
          required
        />
        <FormField
          id="phone"
          label="Teléfono"
          type="tel"
          value={values.phone}
          error={errors.phone}
          onChange={(value) => updateField("phone", value)}
          required
        />
        <FormField
          id="position"
          label="Puesto"
          value={values.position}
          error={errors.position}
          onChange={(value) => updateField("position", value)}
          required
        />
        <FormField
          id="linkedin_url"
          label="LinkedIn"
          type="url"
          value={values.linkedin_url}
          error={errors.linkedin_url}
          onChange={(value) => updateField("linkedin_url", value)}
        />
        <FormField
          id="cv_url"
          label="Enlace al CV"
          type="url"
          value={values.cv_url}
          error={errors.cv_url}
          onChange={(value) => updateField("cv_url", value)}
        />
        <FormField
          id="experience_years"
          label="Años de experiencia"
          type="number"
          value={values.experience_years}
          error={errors.experience_years}
          onChange={(value) => updateField("experience_years", value)}
          required
        />
      </div>

      {message ? (
        <p role="status" className="mt-5 text-sm text-nexova-text-secondary">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="mt-6 block min-h-11 w-full rounded-md bg-nexova-accent px-5 py-3 text-sm font-semibold text-white hover:bg-nexova-accent-hover disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
      >
        {saving ? "Guardando..." : submitLabel}
      </button>
    </form>
  );
}

function FormField({
  id,
  label,
  value,
  error,
  type = "text",
  required = false,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  type?: "text" | "email" | "tel" | "url" | "number";
  required?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="grid gap-2 text-sm font-semibold text-nexova-primary">
      {label}{required ? " *" : ""}
      <input
        id={id}
        type={type}
        value={value}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-md border-2 border-nexova-primary bg-white px-3 py-2 font-normal text-nexova-primary placeholder:text-nexova-text-secondary"
      />
      {error ? (
        <span id={`${id}-error`} role="alert" className="text-xs font-medium text-nexova-error">
          {error}
        </span>
      ) : null}
    </label>
  );
}
