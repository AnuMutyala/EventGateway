import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function ThankYou() {
  const navigate = useNavigate();
  const location = useLocation();
  const { eventName, registrationNo } =
    (location.state as {
      eventName?: string;
      registrationNo?: string;
    }) || {};

  return (
    <PageShell>
      <Card>
        <CheckCircleIcon
          style={{ fontSize: 64, color: "#22c55e", marginBottom: "1rem" }}
        />
        <Title>You&apos;re registered!</Title>
        <Message>Your registration has been confirmed.</Message>
        {(eventName || registrationNo) && (
          <InfoBox>
            {eventName && (
              <InfoItem>
                <InfoLabel>Event</InfoLabel>
                <InfoValue>{eventName}</InfoValue>
              </InfoItem>
            )}
            {registrationNo && (
              <InfoItem>
                <InfoLabel>Registration Number</InfoLabel>
                <InfoValue>{registrationNo}</InfoValue>
              </InfoItem>
            )}
          </InfoBox>
        )}
        <HomeButton onClick={() => navigate("/")}>Back to Events</HomeButton>
      </Card>
    </PageShell>
  );
}

const PageShell = styled.div`
  min-height: 100vh;
  background: #f9fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1rem;
`;

const Card = styled.div`
  width: 100%;
  max-width: 28rem;
  background: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
  padding: 2rem;
  text-align: center;
`;

const Title = styled.h1`
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
`;

const Message = styled.p`
  margin: 0 0 1.5rem;
  color: #6b7280;
`;

const InfoBox = styled.div`
  background: #f3f4f6;
  border-radius: 0.375rem;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
`;

const InfoLabel = styled.span`
  color: #6b7280;
  font-size: 0.875rem;
`;

const InfoValue = styled.span`
  color: #111827;
  font-size: 0.875rem;
  font-weight: 600;
`;

const HomeButton = styled.button`
  border: 0;
  border-radius: 0.375rem;
  background: #2563eb;
  color: #ffffff;
  padding: 0.5rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`;
