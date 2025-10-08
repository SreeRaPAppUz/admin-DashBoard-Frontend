import { Nav } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import './Layout.css';

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="layout-container">
      <Navbar username="Admin"/>
      <div className="sidebar">
        {/* <h3 className="sidebar-title">Admin Dashboard</h3> */}
        <Nav className="flex-column">
          <Nav.Link
            as={Link}
            to="/"
            className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
          >
            Dashboard
          </Nav.Link>
          <Nav.Link
            as={Link}
            to="/users"
            className={`nav-item ${location.pathname === '/users' ? 'active' : ''}`}
          >
            Users
          </Nav.Link>
          <Nav.Link
            as={Link}
            to="/products"
            className={`nav-item ${location.pathname === '/products' ? 'active' : ''}`}
          >
            Products
          </Nav.Link>
          <Nav.Link
            as={Link}
            to="/orders"
            className={`nav-item ${location.pathname === '/orders' ? 'active' : ''}`}
          >
            Orders
          </Nav.Link>
        </Nav>
      </div>
      <div className="main-content">{children}</div>
    </div>
  );
}
