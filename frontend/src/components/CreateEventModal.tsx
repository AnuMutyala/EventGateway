import { useState } from "react";
import styled from "styled-components";
import { useHandlers, useCreateEvent } from "../hooks/useApi";

interface Props {
  onClose: () => void;
}

export default function CreateEventModal({ onClose }: Props) {
  const { data: handlers } = useHandlers();
  const createEvent = useCreateEvent();

  const [form, setForm] = useState({
    name: "",
    dateTime: "",
    postalCode: "",
    deadline: "",
    capacity: "",
    handlerUuid: "",
  });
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

    try {
      await createEvent.mutateAsync({
        name: form.name,
        dateTime: form.dateTime,
        postalCode: form.postalCode,
        deadline: form.deadline,
        capacity: Number(form.capacity),
        handlerUuid: form.handlerUuid,
      });
      onClose();
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.errors) {
        setFieldErrors(data.errors);
      } else {
        setSubmitError(data?.message || "Failed to create event.");
      }
    }
  }

  return (
    <Overlay>
      <ModalCard>
        <ModalHeader>
          <ModalTitle>Create Event</ModalTitle>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </ModalHeader>

        <Form onSubmit={handleSubmit}>
          <Field label="Event Name" error={fieldErrors.name?.[0]}>
            <TextInput
              name="name"
              value={form.name}
              onChange={handleChange}
              $hasError={!!fieldErrors.name}
              placeholder="e.g. Tech Conference 2026"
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
              placeholder="Max attendees"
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
            <PrimaryButton type="submit" disabled={createEvent.isPending}>
              {createEvent.isPending ? "Creating…" : "Create Event"}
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
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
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
  color: #9ca3af;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;

  &:hover {
    color: #4b5563;
  }
`;

const Form = styled.form`
  padding: 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FieldGroup = styled.div``;

const FieldLabel = styled.label`
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const sharedControlStyles = `
  width: 100%;
  border: 1px solid ${(props: { $hasError?: boolean }) =>
    props.$hasError ? "#f87171" : "#d1d5db"};
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;

  &:focus {
    outline: 2px solid #3b82f6;
    outline-offset: 0;
    border-color: #3b82f6;
  }
`;

const TextInput = styled.input<{ $hasError?: boolean }>`
  ${sharedControlStyles}
`;

const TextSelect = styled.select<{ $hasError?: boolean }>`
  ${sharedControlStyles}
`;

const FieldError = styled.p`
  margin: 0.25rem 0 0;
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
  gap: 0.75rem;
  padding-top: 0.5rem;
`;

const BaseButton = styled.button`
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  border-radius: 0.375rem;
  cursor: pointer;
`;

const SecondaryButton = styled(BaseButton)`
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #4b5563;

  &:hover {
    background: #f9fafb;
  }
`;

const PrimaryButton = styled(BaseButton)`
  border: 0;
  background: #2563eb;
  color: #ffffff;

  &:hover:not(:disabled) {
    background: #1d4ed8;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
