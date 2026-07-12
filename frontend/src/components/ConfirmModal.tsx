import styled from "styled-components";

interface Props {
  title: string;
  message: string;
  /** If provided, shows Cancel + Confirm buttons. If absent, shows only an OK button. */
  confirmLabel?: string;
  variant?: "warning" | "danger";
  onConfirm?: () => void;
  onClose: () => void;
}

export default function ConfirmModal({
  title,
  message,
  confirmLabel,
  variant = "danger",
  onConfirm,
  onClose,
}: Props) {
  const isInfoOnly = !onConfirm;

  return (
    <Overlay onClick={onClose}>
      <Card onClick={(e) => e.stopPropagation()}>
        <Header $variant={variant}>
          <Title>{title}</Title>
        </Header>

        <Body>
          <Message>{message}</Message>
        </Body>

        <Footer>
          {isInfoOnly ? (
            <OkButton onClick={onClose}>OK</OkButton>
          ) : (
            <>
              <CancelButton onClick={onClose}>Cancel</CancelButton>
              <ConfirmButton $variant={variant} onClick={onConfirm}>
                {confirmLabel ?? "Confirm"}
              </ConfirmButton>
            </>
          )}
        </Footer>
      </Card>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
  padding: 1rem;
`;

const Card = styled.div`
  width: 100%;
  max-width: 24rem;
  background: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
  overflow: hidden;
`;

const Header = styled.div<{ $variant: "warning" | "danger" }>`
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e7eb;
  background: ${(p) => (p.$variant === "warning" ? "#fffbeb" : "#fef2f2")};
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
`;

const Body = styled.div`
  padding: 1.25rem;
`;

const Message = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #374151;
  line-height: 1.5;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid #f3f4f6;
`;

const CancelButton = styled.button`
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: #ffffff;
  color: #374151;
  padding: 0.4rem 0.875rem;
  font-size: 0.875rem;
  cursor: pointer;

  &:hover {
    background: #f9fafb;
  }
`;

const OkButton = styled(CancelButton)``;

const ConfirmButton = styled.button<{ $variant: "warning" | "danger" }>`
  border: 0;
  border-radius: 0.375rem;
  background: ${(p) => (p.$variant === "warning" ? "#d97706" : "#dc2626")};
  color: #ffffff;
  padding: 0.4rem 0.875rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: ${(p) => (p.$variant === "warning" ? "#b45309" : "#b91c1c")};
  }
`;
