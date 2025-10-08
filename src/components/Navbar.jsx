import { Navbar, Container, Nav } from 'react-bootstrap';
import './Navbar.css';

export default function TopNavbar({ username = "Admin", onLogout }) {
  return (
    <Navbar expand="lg" fixed="top" className="top-navbar shadow-sm">
      <Container fluid>
        <Navbar.Brand className="fw-bold">
            <h3 className="Navbar-title">Admin Dashboard</h3>
        </Navbar.Brand>
        <Nav className="ms-auto align-items-center">
          <span className="me-3">Hi, {username}</span>
          <Nav.Link className="text-danger">
            Logout
          </Nav.Link>
        </Nav>
      </Container>
    </Navbar>
  );
}