import { useState, useEffect } from "react";
import styled from "styled-components";
import { useAdminEvents, useCloseEvent, useDeleteEvent } from "../hooks/useApi";
import { AdminEvent } from "../services/api";
import { formatDateTime, formatDate } from "../lib/utils";
import CreateEventModal from "../components/CreateEventModal";
import CreateHandlerModal from "../components/CreateHandlerModal";
import ConfirmModal from "../components/ConfirmModal";
import TrendModal from "../components/TrendModal";
import AppHeader from "../components/AppHeader";

const PAGE_SIZE = 10;

export default function Admin() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showCreateHandler, setShowCreateHandler] = useState(false);
  const [trendEvent, setTrendEvent] = useState<AdminEvent | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmLabel?: string;
    variant?: "warning" | "danger";
    onConfirm?: () => void;
  } | null>(null);

  const closeEvent = useCloseEvent();
  const deleteEvent = useDeleteEvent();

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isError } = useAdminEvents({
    page,
    search,
    open: openOnly || undefined,
  });

  function handleToggleOpen() {
    setOpenOnly((v) => !v);
    setPage(1);
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <PageShell>
      <AppHeader linkTo="/" linkLabel="Public Registration →" />

      <Content>
        <TopBar>
          <TopBarText>
            <PageTitle>Admin — Events</PageTitle>
            <PageMeta>{data ? `${data.total} events` : ""}</PageMeta>
          </TopBarText>
          <TopBarButtons>
            <CreateButton onClick={() => setShowCreateHandler(true)}>
              + Add Admin
            </CreateButton>
            <CreateButton onClick={() => setShowCreate(true)}>
              + Add Event
            </CreateButton>
          </TopBarButtons>
        </TopBar>

        <FiltersRow>
          <SearchForm>
            <SearchInput
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, address or handler…"
            />
            {searchInput && (
              <ClearButton type="button" onClick={() => setSearchInput("")}>
                Clear
              </ClearButton>
            )}
          </SearchForm>
          <OpenOnlyLabel>
            <OpenOnlyCheckbox
              type="checkbox"
              checked={openOnly}
              onChange={handleToggleOpen}
            />
            Open events only
          </OpenOnlyLabel>
        </FiltersRow>

        {isLoading && <StatusText>Loading…</StatusText>}
        {isError && <ErrorText>Failed to load events.</ErrorText>}

        {data && (
          <>
            <TableCard>
              <EventsTable>
                <TableHead>
                  <tr>
                    <HeaderCell>Event Name</HeaderCell>
                    <HeaderCell>Created On</HeaderCell>
                    <HeaderCell>Event Date / Time</HeaderCell>
                    <HeaderCell>Address</HeaderCell>
                    <HeaderCell>Registration Deadline</HeaderCell>
                    <HeaderCell>Handler</HeaderCell>
                    <HeaderCell $align="center">Capacity</HeaderCell>
                    <HeaderCell $align="center">No. of Registration</HeaderCell>
                    <HeaderCell $align="center">Status</HeaderCell>
                    <HeaderCell $align="right" />
                  </tr>
                </TableHead>
                <TableBody>
                  {data.events.length === 0 && (
                    <tr>
                      <EmptyCell colSpan={10}>No events found.</EmptyCell>
                    </tr>
                  )}
                  {data.events.map((ev) => {
                    const isOpen =
                      new Date(ev.deadline) >= new Date() &&
                      ev.registrationCount < ev.capacity;
                    return (
                      <BodyRow key={ev.uuid}>
                        <BodyCell $emphasis>{ev.name}</BodyCell>
                        <BodyCell>{formatDate(ev.createdAt)}</BodyCell>
                        <BodyCell>{formatDateTime(ev.dateTime)}</BodyCell>
                        <BodyCell>{ev.address}</BodyCell>
                        <BodyCell>{formatDate(ev.deadline)}</BodyCell>
                        <BodyCell>{ev.handler.name}</BodyCell>
                        <BodyCell $align="center">{ev.capacity}</BodyCell>
                        <BodyCell $align="center">
                          {ev.registrationCount}
                        </BodyCell>
                        <BodyCell $align="center">
                          <StatusBadge $isOpen={isOpen}>
                            {isOpen ? "Open" : "Closed"}
                          </StatusBadge>
                        </BodyCell>
                        <BodyCell $align="right">
                          <ActionGroup>
                            <TrendButton onClick={() => setTrendEvent(ev)}>
                              Trend
                            </TrendButton>
                            {isOpen && (
                              <CloseEventButton
                                onClick={() =>
                                  setConfirmModal({
                                    title: "Close Event",
                                    message: `Close "${ev.name}"? No new registrations will be accepted.`,
                                    confirmLabel: "Close Event",
                                    variant: "warning",
                                    onConfirm: () => {
                                      closeEvent.mutate(ev.uuid);
                                      setConfirmModal(null);
                                    },
                                  })
                                }
                              >
                                Close
                              </CloseEventButton>
                            )}
                            <DeleteButton
                              onClick={() => {
                                if (ev.registrationCount > 0) {
                                  setConfirmModal({
                                    title: "Cannot Delete Event",
                                    message: `"${ev.name}" has ${ev.registrationCount} registration(s) and cannot be deleted.`,
                                    variant: "danger",
                                  });
                                  return;
                                }
                                setConfirmModal({
                                  title: "Delete Event",
                                  message: `Delete "${ev.name}"? This cannot be undone.`,
                                  confirmLabel: "Delete",
                                  variant: "danger",
                                  onConfirm: () => {
                                    deleteEvent.mutate(ev.uuid);
                                    setConfirmModal(null);
                                  },
                                });
                              }}
                            >
                              Delete
                            </DeleteButton>
                          </ActionGroup>
                        </BodyCell>
                      </BodyRow>
                    );
                  })}
                </TableBody>
              </EventsTable>
            </TableCard>

            <PaginationRow>
              <PageText>
                Page {page} of {totalPages}
              </PageText>
              <PaginationActions>
                <PageButton
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </PageButton>
                <PageButton
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </PageButton>
              </PaginationActions>
            </PaginationRow>
          </>
        )}
      </Content>

      {showCreate && <CreateEventModal onClose={() => setShowCreate(false)} />}
      {showCreateHandler && (
        <CreateHandlerModal onClose={() => setShowCreateHandler(false)} />
      )}
      {confirmModal && (
        <ConfirmModal
          title={confirmModal.title}
          message={confirmModal.message}
          confirmLabel={confirmModal.confirmLabel}
          variant={confirmModal.variant}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}
      {trendEvent && (
        <TrendModal event={trendEvent} onClose={() => setTrendEvent(null)} />
      )}
    </PageShell>
  );
}

const PageShell = styled.div`
  min-height: 100vh;
  background: #f9fafb;
`;

const Content = styled.div`
  max-width: 72rem;
  margin: 0 auto;
  padding: 2.5rem 1rem;
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;

const TopBarText = styled.div``;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
`;

const PageMeta = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
`;

const CreateButton = styled.button`
  border: 0;
  border-radius: 0.375rem;
  background: #2563eb;
  color: #ffffff;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`;

const TopBarButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const FiltersRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
`;

const SearchForm = styled.form`
  display: flex;
  gap: 0.5rem;
`;

const SearchInput = styled.input`
  width: 18rem;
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

const ClearButton = styled.button`
  border: 0;
  background: transparent;
  color: #6b7280;
  font-size: 0.875rem;
  padding: 0.5rem;
  cursor: pointer;

  &:hover {
    color: #374151;
  }
`;

const OpenOnlyLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #4b5563;
  cursor: pointer;
`;

const OpenOnlyCheckbox = styled.input`
  border-radius: 0.25rem;
`;

const StatusText = styled.p`
  color: #6b7280;
`;

const ErrorText = styled.p`
  color: #ef4444;
`;

const TableCard = styled.div`
  background: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  overflow: hidden;
`;

const EventsTable = styled.table`
  width: 100%;
  font-size: 0.875rem;
  border-collapse: collapse;
`;

const TableHead = styled.thead`
  background: #f3f4f6;
  color: #4b5563;
  text-transform: uppercase;
  font-size: 0.75rem;
`;

const HeaderCell = styled.th<{ $align?: "left" | "center" | "right" }>`
  padding: 0.75rem 1rem;
  text-align: ${(props) => props.$align ?? "left"};
`;

const TableBody = styled.tbody`
  tr + tr {
    border-top: 1px solid #f3f4f6;
  }
`;

const BodyRow = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const BodyCell = styled.td<{
  $align?: "left" | "center" | "right";
  $emphasis?: boolean;
}>`
  padding: 0.75rem 1rem;
  color: ${(props) => (props.$emphasis ? "#111827" : "#4b5563")};
  font-weight: ${(props) => (props.$emphasis ? 500 : 400)};
  text-align: ${(props) => props.$align ?? "left"};
`;

const EmptyCell = styled.td`
  padding: 2rem 1rem;
  text-align: center;
  color: #9ca3af;
`;

const StatusBadge = styled.span<{ $isOpen: boolean }>`
  display: inline-block;
  border-radius: 999px;
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: ${(props) => (props.$isOpen ? "#15803d" : "#6b7280")};
  background: ${(props) => (props.$isOpen ? "#dcfce7" : "#f3f4f6")};
`;

const TrendButton = styled.button`
  border: 0;
  background: transparent;
  color: #2563eb;
  font-size: 0.75rem;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
`;

const CloseEventButton = styled.button`
  border: 0;
  background: transparent;
  color: #d97706;
  font-size: 0.75rem;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const DeleteButton = styled.button`
  border: 0;
  background: transparent;
  color: #dc2626;
  font-size: 0.75rem;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const PaginationRow = styled.div`
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const PageText = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #4b5563;
`;

const PaginationActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const PageButton = styled.button`
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: #ffffff;
  padding: 0.25rem 0.75rem;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #f3f4f6;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
