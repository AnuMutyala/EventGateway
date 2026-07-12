import { useEventTrend } from "../hooks/useApi";
import styled from "styled-components";
import { AdminEvent } from "../services/api";
import { formatDate, formatDateTime } from "../lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface Props {
  event: AdminEvent;
  onClose: () => void;
}

export default function TrendModal({ event, onClose }: Props) {
  const { data: trend, isLoading, isError } = useEventTrend(event.uuid);

  return (
    <Overlay>
      <ModalCard>
        <ModalHeader>
          <HeaderText>
            <ModalTitle>{event.name}</ModalTitle>
            <ModalSubTitle>{formatDateTime(event.dateTime)}</ModalSubTitle>
          </HeaderText>
          <CloseButton onClick={onClose}>&times;</CloseButton>
        </ModalHeader>

        <Body>
          <StatsGrid>
            <StatBox
              label="Registered"
              value={`${event.registrationCount} / ${event.capacity}`}
            />
            <StatBox label="Deadline" value={formatDate(event.deadline)} />
            <StatBox label="Handler" value={event.handler.name} />
          </StatsGrid>

          {isLoading && <StateText>Loading trend…</StateText>}
          {isError && <ErrorText>Failed to load trend data.</ErrorText>}

          {trend && trend.length > 0 && (
            <ChartSection>
              <ChartTitle>Registration Trend</ChartTitle>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart
                  data={trend}
                  margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="registrationCount"
                    name="Total"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="newRegistrationCount"
                    name="New"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartSection>
          )}

          {trend?.length === 0 && <EmptyText>No registrations yet.</EmptyText>}
        </Body>

        <Footer>
          <CloseFooterButton onClick={onClose}>Close</CloseFooterButton>
        </Footer>
      </ModalCard>
    </Overlay>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <StatCard>
      <StatLabel>{label}</StatLabel>
      <StatValue>{value}</StatValue>
    </StatCard>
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
  max-width: 42rem;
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

const HeaderText = styled.div``;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
`;

const ModalSubTitle = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #9ca3af;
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

const Body = styled.div`
  padding: 1.25rem 1.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
  text-align: center;
`;

const StateText = styled.p`
  margin: 0;
  padding: 2rem 0;
  text-align: center;
  color: #6b7280;
  font-size: 0.875rem;
`;

const ErrorText = styled(StateText)`
  color: #ef4444;
`;

const EmptyText = styled(StateText)`
  color: #9ca3af;
`;

const ChartSection = styled.div``;

const ChartTitle = styled.h3`
  margin: 0 0 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const Footer = styled.div`
  padding: 0 1.5rem 1rem;
  display: flex;
  justify-content: flex-end;
`;

const CloseFooterButton = styled.button`
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: #ffffff;
  color: #4b5563;
  font-size: 0.875rem;
  padding: 0.5rem 1rem;
  cursor: pointer;

  &:hover {
    background: #f9fafb;
  }
`;

const StatCard = styled.div`
  background: #f9fafb;
  border-radius: 0.375rem;
  padding: 0.75rem;
`;

const StatLabel = styled.p`
  margin: 0 0 0.25rem;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #9ca3af;
`;

const StatValue = styled.p`
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
`;
