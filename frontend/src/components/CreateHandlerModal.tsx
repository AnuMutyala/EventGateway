import { useState } from "react";
import styled from "styled-components";
import { useCreateHandler } from "../hooks/useApi";

interface Props {
  onClose: () => void;
}

export default function CreateHandlerModal({ onClose }: Props) {
  const createHandler = useCreateHandler();
  const [form, setForm] = useState({ name: "", email: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError("");

    try {
      await createHandler.mutateAsync({ name: form.name, email: form.email });
      onClose();
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.errors) {
        setFieldErrors(data.errors);
      } else {
        setSubmitError(data?.message || "Failed to create admin.");
      }
    }
  }

  return (
    <Overlay>
      <ModalCard>
        <ModalHeader>
          <ModalTitle>Create Admin</ModalTitle>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </ModalHeader>

        <Form onSubmit={handleSubmit}>
          <FieldGroup>
            <FieldLabel>Full Name</FieldLabel>
            <TextInput
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Alice Johnson"
              $hasError={!!fieldErrors.name}
            />
            {fieldErrors.name && <FieldError>{fieldErrors.name[0]}</FieldError>}
          </FieldGroup>

          <FieldGroup>
            <FieldLabel>Email Address</FieldLabel>
            <TextInput
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. alice@example.com"
              $hasError={!!fieldErrors.email}
            />
            {fieldErrors.email && (
              <FieldError>{fieldErrors.email[0]}</FieldError>
            )}
          </FieldGroup>

          {submitError && <ErrorText>{submitError}</ErrorText>}

          <Actions>
            <SecondaryButton type="button" onClick={onClose}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={createHandler.isPending}>
              {createHandler.isPending ? "Creating…" : "Create Admin"}
            </PrimaryButton>
          </Actions>
        </Form>
      </ModalCard>
    </Overlay>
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
  max-width: 28rem;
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
