import { useState } from "react";
import styled from "styled-components";
import { usePublicEvents, useRegister } from "../hooks/useApi";
import { useNavigate } from "react-router-dom";
import { formatDateTime } from "../lib/utils";
import AppHeader from "../components/AppHeader";

export default function Public() {
  const { data: events, isLoading, isError } = usePublicEvents();
  const register = useRegister();
  const navigate = useNavigate();

  const [selectedEvent, setSelectedEvent] = useState<string>("");
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState("");
  const selectedEventData = events?.find((e) => e.uuid === selectedEvent);

  console.log("selectedEventData: ", selectedEventData);
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError("");

    try {
      const result = await register.mutateAsync({
        eventUuid: selectedEvent,
        emailAddress: email,
      });
      navigate("/thank-you", {
        state: {
          eventName: selectedEventData?.name,
          registrationNo: result.registrationNo,
        },
      });
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.errors) {
        setFieldErrors(data.errors);
      } else {
        setSubmitError(
          data?.message || "Registration failed. Please try again.",
        );
      }
    }
  }

  return (
    <PageShell>
      <AppHeader
        maxWidth="56rem"
        linkTo="/admin"
        linkLabel="Employee Portal →"
      />

      <Content>
        <PageTitle>Event Registration</PageTitle>
        <PageSubtitle>Register for an upcoming event below.</PageSubtitle>

        {isLoading && <StatusText>Loading events…</StatusText>}
        {isError && <ErrorText>Failed to load events.</ErrorText>}

        {events && (
          <FormCard onSubmit={handleSubmit}>
            <FieldGroup>
              <FieldLabel>Select Event</FieldLabel>
              <FieldSelect
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
              >
                <option value="">-- Choose an event --</option>
                {events.map((ev) => (
                  <option key={ev.uuid} value={ev.uuid}>
                    {ev.name} — {formatDateTime(ev.dateTime)}
                  </option>
                ))}
              </FieldSelect>
              {fieldErrors.eventUuid && (
                <InlineErrorText>{fieldErrors.eventUuid[0]}</InlineErrorText>
              )}
            </FieldGroup>

            {selectedEventData && (
              <EventDetailsCard>
                <EventDetailsTitle>Selected Event Details</EventDetailsTitle>
                <EventDetailsGrid>
                  <DetailItem>
                    <DetailLabel>Event Name</DetailLabel>
                    <DetailValue>{selectedEventData.name}</DetailValue>
                  </DetailItem>
                  <DetailItem>
                    <DetailLabel>Date & Time</DetailLabel>
                    <DetailValue>
                      {formatDateTime(selectedEventData.dateTime)}
                    </DetailValue>
                  </DetailItem>
                  <DetailItem>
                    <DetailLabel>Address</DetailLabel>
                    <DetailValue>{selectedEventData.address}</DetailValue>
                  </DetailItem>
                  <DetailItem>
                    <DetailLabel>Registration Deadline</DetailLabel>
                    <DetailValue>
                      {formatDateTime(selectedEventData.deadline)}
                    </DetailValue>
                  </DetailItem>
                </EventDetailsGrid>
              </EventDetailsCard>
            )}

            <FieldGroup>
              <FieldLabel>Email Address</FieldLabel>
              <FieldInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              {fieldErrors.emailAddress && (
                <InlineErrorText>{fieldErrors.emailAddress[0]}</InlineErrorText>
              )}
            </FieldGroup>

            {submitError && <InlineErrorText>{submitError}</InlineErrorText>}

            <SubmitButton type="submit" disabled={register.isPending}>
              {register.isPending ? "Registering…" : "Register"}
            </SubmitButton>
          </FormCard>
        )}

        {events?.length === 0 && (
          <EmptyText>No open events at this time.</EmptyText>
        )}
      </Content>
    </PageShell>
  );
}

const PageShell = styled.div`
  min-height: 100vh;
  background: #f9fafb;
`;

const Content = styled.div`
  max-width: 42rem;
  margin: 0 auto;
  padding: 3rem 1rem;
`;

const PageTitle = styled.h1`
  margin: 0 0 0.5rem;
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
`;

const PageSubtitle = styled.p`
  margin: 0 0 2rem;
  color: #6b7280;
`;

const StatusText = styled.p`
  color: #6b7280;
`;

const ErrorText = styled.p`
  color: #ef4444;
`;

const FormCard = styled.form`
  background: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

const FieldGroup = styled.div``;

const FieldLabel = styled.label`
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const sharedFieldStyles = `
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.875rem;

  &:focus {
    outline: 2px solid #3b82f6;
    outline-offset: 0;
    border-color: #3b82f6;
  }
`;

const FieldSelect = styled.select`
  ${sharedFieldStyles}
`;

const FieldInput = styled.input`
  ${sharedFieldStyles}
`;

const EventDetailsCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: #f8fafc;
  padding: 0.875rem 1rem;
`;

const EventDetailsTitle = styled.h2`
  margin: 0 0 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
`;

const EventDetailsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
`;

const DetailItem = styled.div``;

const DetailLabel = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: #6b7280;
`;

const DetailValue = styled.p`
  margin: 0.125rem 0 0;
  font-size: 0.875rem;
  color: #111827;
  font-weight: 500;
`;

const InlineErrorText = styled.p`
  margin: 0.25rem 0 0;
  font-size: 0.875rem;
  color: #ef4444;
`;

const SubmitButton = styled.button`
  width: 100%;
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
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EmptyText = styled.p`
  margin-top: 1rem;
  font-size: 0.875rem;
  color: #6b7280;
`;
