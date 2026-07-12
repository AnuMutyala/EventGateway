import { useNavigate } from "react-router-dom";
import styled from "styled-components";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <PageShell>
      <Card>
        <CodeText>404</CodeText>
        <Message>Page not found.</Message>
        <HomeButton onClick={() => navigate("/")}>Go home</HomeButton>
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
  text-align: center;
`;

const CodeText = styled.h1`
  margin: 0 0 1rem;
  font-size: 3.75rem;
  font-weight: 700;
  color: #d1d5db;
`;

const Message = styled.p`
  margin: 0 0 1.5rem;
  color: #4b5563;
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
