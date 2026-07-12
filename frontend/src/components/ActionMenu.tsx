import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styled from "styled-components";

interface Props {
  isEventOpen: boolean;
  canEdit: boolean;
  onTrend: () => void;
  onEdit: () => void;
  onCloseEvent: () => void;
  onDelete: () => void;
}

export default function ActionMenu({
  isEventOpen,
  canEdit,
  onTrend,
  onEdit,
  onCloseEvent,
  onDelete,
}: Props) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function toggle() {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY + 4,
        right: window.innerWidth - rect.right,
      });
    }
    setOpen((v) => !v);
  }

  function act(fn: () => void) {
    setOpen(false);
    fn();
  }

  return (
    <Wrapper>
      <DotsButton
        ref={btnRef}
        aria-label="Actions"
        aria-expanded={open}
        onClick={toggle}
      >
        ⋯
      </DotsButton>

      {open &&
        createPortal(
          <Dropdown
            style={{ top: coords.top, right: coords.right }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <MenuItem onClick={() => act(onTrend)}>
              <Icon>📊</Icon> Trend
            </MenuItem>

            {canEdit && (
              <MenuItem onClick={() => act(onEdit)}>
                <Icon>✏️</Icon> Edit
              </MenuItem>
            )}

            {isEventOpen && (
              <MenuItem $variant="warning" onClick={() => act(onCloseEvent)}>
                <Icon>🔒</Icon> Close
              </MenuItem>
            )}

            <MenuItem $variant="danger" onClick={() => act(onDelete)}>
              <Icon>🗑️</Icon> Delete
            </MenuItem>
          </Dropdown>,
          document.body,
        )}
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: inline-block;
`;

const DotsButton = styled.button`
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  background: #fff;
  color: #6b7280;
  font-size: 1rem;
  line-height: 1;
  padding: 0.2rem 0.5rem;
  cursor: pointer;
  letter-spacing: 0.05em;

  &:hover {
    background: #f3f4f6;
    color: #111827;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  min-width: 9rem;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  z-index: 9999;
  overflow: hidden;
`;

const MenuItem = styled.button<{ $variant?: "warning" | "danger" }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 0.5rem 0.875rem;
  font-size: 0.8125rem;
  text-align: left;
  cursor: pointer;
  color: ${(p) =>
    p.$variant === "danger"
      ? "#dc2626"
      : p.$variant === "warning"
        ? "#d97706"
        : "#374151"};

  &:hover {
    background: ${(p) =>
      p.$variant === "danger"
        ? "#fef2f2"
        : p.$variant === "warning"
          ? "#fffbeb"
          : "#f9fafb"};
  }

  & + & {
    border-top: 1px solid #f3f4f6;
  }
`;

const Icon = styled.span`
  font-size: 0.875rem;
  line-height: 1;
`;
