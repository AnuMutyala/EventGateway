import styled from "styled-components";

type AppHeaderProps = {
  title?: string;
  linkTo: string;
  linkLabel: string;
  maxWidth?: string;
};

export default function AppHeader({
  title = "Event Registration",
  linkTo,
  linkLabel,
  maxWidth = "72rem",
}: AppHeaderProps) {
  return (
    <Header>
      <Wrapper $maxWidth={maxWidth}>
        <Title>{title}</Title>
        <HeaderLink href={linkTo}>{linkLabel}</HeaderLink>
      </Wrapper>
    </Header>
  );
}

const Header = styled.header`
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
`;

const Wrapper = styled.div<{ $maxWidth: string }>`
  width: 100%;
  max-width: ${(props) => props.$maxWidth};
  margin: 0 auto;
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #4338ca;
`;

const HeaderLink = styled.a`
  font-size: 0.875rem;
  font-weight: 600;
  color: #4f46e5;
  text-decoration: none;

  &:hover {
    color: #3730a3;
  }
`;
