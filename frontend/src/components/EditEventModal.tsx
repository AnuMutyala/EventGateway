import { useState } from "react";
import styled from "styled-components";
import { useHandlers, useUpdateEvent } from "../hooks/useApi";
import { AdminEvent } from "../services/api";

interface Props {
  event: AdminEvent;
  onClose: () => void;
}

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditEventModal({ event, onClose }: Props) {
  const { data: handlers } = useHandlers();
  const updateEvent = useUpdateEvent();

  const initial = {
    name: event.name,
    dateTime: toDatetimeLocal(event.dateTime),
    postalCode: event.postalCode,
    deadline: toDatetimeLocal(event.deadline),
    capacity: String(event.capacity),
    handlerUuid: event.handler.uuid,
  };

  const [form, setForm] = useState(initial);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError("");

    const hasChanges = (Object.keys(initial) as (keyof typeof initial)[]).some(
      (k) => form[k] !== initial[k],
    );
    if (!hasChanges) {
      onClose();
      return;
    }

    try {
      await updateEvent.mutateAsync({
        uuid: event.uuid,
        data: {
          name: form.name,
          dateTime: form.dateTime,
          postalCode: form.postalCode,
          deadline: form.deadline,
          capacity: Number(form.capacity),
          handlerUuid: form.handlerUuid,
        },
      });
      onClose();
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.errors) {
        setFieldErrors(data.errors);
      } else {
        setSubmitError(data?.message || "Failed to update event.");
      }
    }
  }

  return (
    <Overlay>
      <ModalCard>
        <ModalHeader>
          <ModalTitle>Edit Event</ModalTitle>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </ModalHeader>

        <Form onSubmit={handleSubmit}>
          <Field label="Event Name" error={fieldErrors.name?.[0]}>
            <TextInput
              name="name"
              value={form.name}
              onChange={handleChange}
              $hasError={!!fieldErrors.name}
            />
          </Field>

          <Field label="Date & Time" error={fieldErrors.dateTime?.[0]}>
            <TextInput
              type="datetime-local"
              name="dateTime"
              value={form.dateTime}
              onChange={handleChange}
              $hasError={!!fieldErrors.dateTime}
            />
          </Field>

          <Field label="Postal Code" error={fieldErrors.postalCode?.[0]}>
            <TextInput
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              maxLength={6}
              placeholder="6-digit Singapore postal code"
              $hasError={!!fieldErrors.postalCode}
            />
          </Field>

          <Field
            label="Registration Deadline"
            error={fieldErrors.deadline?.[0]}
          >
            <TextInput
              type="datetime-local"
              name="deadline"
              value={form.deadline}
              onChange={handleChange}
              $hasError={!!fieldErrors.deadline}
            />
          </Field>

          <Field label="Capacity" error={fieldErrors.capacity?.[0]}>
            <TextInput
              type="number"
              name="capacity"
              value={form.capacity}
              onChange={handleChange}
              min={1}
              max={99999}
              $hasError={!!fieldErrors.capacity}
            />
          </Field>

          <Field label="Handler" error={fieldErrors.handlerUuid?.[0]}>
            <TextSelect
              name="handlerUuid"
              value={form.handlerUuid}
              onChange={handleChange}
              $hasError={!!fieldErrors.handlerUuid}
            >
              <option value="">-- Select handler --</option>
              {handlers?.map((h) => (
                <option key={h.uuid} value={h.uuid}>
                  {h.name}
                </option>
              ))}
            </TextSelect>
          </Field>

          {submitError && <ErrorText>{submitError}</ErrorText>}

          <Actions>
            <SecondaryButton type="button" onClick={onClose}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={updateEvent.isPending}>
              {updateEvent.isPending ? "Saving…" : "Save Changes"}
            </PrimaryButton>
          </Actions>
        </Form>
      </ModalCard>
    </Overlay>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <FieldGroup>
      <FieldLabel>{label}</FieldLabel>
      {children}
      {error && <FieldError>{error}</FieldError>}
    </FieldGroup>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 32rem;
  background: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15);
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 1;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
`;

const CloseButton = styled.button`
  border: 0;
  background: transparent;
  font-size: 1.25rem;
  color: #6b7280;
  cursor: pointer;
  line-height: 1;
  &:hover {
    color: #111827;
  }
`;

const Form = styled.form`
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const FieldLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const TextInput = styled.input<{ $hasError?: boolean }>`
  border: 1px solid ${(p) => (p.$hasError ? "#ef4444" : "#d1d5db")};
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  &:focus {
    outline: 2px solid ${(p) => (p.$hasError ? "#ef4444" : "#3b82f6")};
    outline-offset: 0;
    border-color: ${(p) => (p.$hasError ? "#ef4444" : "#3b82f6")};
  }
`;

const TextSelect = styled.select<{ $hasError?: boolean }>`
  border: 1px solid ${(p) => (p.$hasError ? "#ef4444" : "#d1d5db")};
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;
  background: #fff;
  &:focus {
    outline: 2px solid ${(p) => (p.$hasError ? "#ef4444" : "#3b82f6")};
    outline-offset: 0;
  }
`;

const FieldError = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: #ef4444;
`;

const ErrorText = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #ef4444;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 0.5rem;
`;

const PrimaryButton = styled.button`
  border: 0;
  border-radius: 0.375rem;
  background: #2563eb;
  color: #ffffff;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: #1d4ed8;
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SecondaryButton = styled.button`
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: #ffffff;
  color: #374151;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  cursor: pointer;
  &:hover {
    background: #f9fafb;
  }
`;
