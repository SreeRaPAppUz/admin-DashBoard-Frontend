import { useState, useEffect } from "react";
import { Table, Button, Form, Card, Row, Col, Container } from "react-bootstrap";
import { FaUserPlus, FaTrashAlt, FaUserShield } from "react-icons/fa";
import api from "../api";
import SearchFilter from "../components/SearchFilter";
import Paginate from "../components/Pagination";
import "./Users.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
    is_admin: false,
  });
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // ✅ Fetch users with error handling
  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
      alert("Failed to fetch users. Please try again later.");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ Handle form submission with error handling
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password) return;

    try {
      await api.post("/users", form);
      setForm({ username: "", email: "", password: "", phone: "", is_admin: false });
      fetchUsers();
    } catch (err) {
      console.error("Error adding user:", err);
      alert("Failed to add user. Please check your input or try again later.");
    }
  };

  // ✅ Handle delete with error handling
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user. Please try again later.");
    }
  };

  // 🔍 Filtering and pagination
  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Container className="my-4">
      <h2 className="mb-4 text-center fw-bold text-primary">👥 User Management</h2>

      {/* Form Card */}
      <Card className="p-4 shadow-sm border-0 mb-4 bg-light">
        <Card.Title className="fw-semibold mb-3">➕ Add New User</Card.Title>
        <Form onSubmit={handleSubmit}>
          <Row className="g-3 align-items-center">
            <Col md={2}>
              <Form.Control
                placeholder="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </Col>
            <Col md={3}>
              <Form.Control
                placeholder="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </Col>
            <Col md={2}>
              <Form.Control
                placeholder="Password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </Col>
            <Col md={2}>
              <Form.Control
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Col>
            <Col md={2}>
              <Form.Check
                type="checkbox"
                label="Admin"
                checked={form.is_admin}
                onChange={(e) => setForm({ ...form, is_admin: e.target.checked })}
              />
            </Col>
            <Col md={1}>
              <Button type="submit" variant="success" className="w-100">
                <FaUserPlus className="me-1" /> Add
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* Table Card */}
      <Card className="p-3 shadow-sm border-0">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-semibold">User List</h5>
          <SearchFilter
            value={search}
            onChange={setSearch}
            placeholder="Search by username or email..."
          />
        </div>

        <Table striped hover responsive className="align-middle">
          <thead className="table-primary">
            <tr>
              <th>#</th>
              <th>Username</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length > 0 ? (
              paginated.map((u, index) => (
                <tr key={u.id}>
                  <td>{startIndex + index + 1}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    {u.is_admin ? (
                      <span className="badge bg-primary">
                        <FaUserShield className="me-1" /> Admin
                      </span>
                    ) : (
                      <span className="badge bg-secondary">User</span>
                    )}
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleDelete(u.id)}
                    >
                      <FaTrashAlt />
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center text-muted">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        <div className="d-flex justify-content-center mt-3">
          <Paginate
            totalItems={filtered.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setPage={setCurrentPage}
          />
        </div>
      </Card>
    </Container>
  );
}
