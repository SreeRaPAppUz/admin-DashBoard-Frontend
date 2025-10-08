import { useState, useEffect } from 'react';
import { Table, Button, Card, Container, Badge } from 'react-bootstrap';
import api from '../api';
import SearchFilter from '../components/SearchFilter';
import Paginate from '../components/Pagination';
import './Orders.css';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const fetchOrders = async () => {
    const res = await api.get('/orders');
    setOrders(res.data);
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (id, status) => {
    await api.put(`/orders/${id}`, { status });
    fetchOrders();
  };

  const filtered = orders.filter(
    o => 
      o.username.toLowerCase().includes(search.toLowerCase()) ||
      o.product_name.toLowerCase().includes(search.toLowerCase()) ||
      o.status.toLowerCase().includes(search.toLowerCase())
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

  const getStatusVariant = status => {
    switch(status.toLowerCase()) {
      case 'pending': return 'warning';
      case 'in progress': return 'info';
      case 'completed': return 'success';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  return (
    <Container className="my-4">
      <h2 className="mb-4 text-center fw-bold text-primary">📦 Order Management</h2>

      <Card className="p-3 shadow-sm border-0">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-semibold">Order List</h5>
        </div>

      <div className="mb-3">
        <SearchFilter
          value={search}
          onChange={setSearch}
          placeholder="Search by user, product, or status..."
          className="w-100"
        />
      </div>


        <Table striped hover responsive className="align-middle">
          <thead className="table-primary">
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Total (₹)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length > 0 ? (
              paginated.map((o, index) => (
                <tr key={o.id}>
                  <td>{startIndex + index + 1}</td>
                  <td>{o.username}</td>
                  <td>{o.product_name}</td>
                  <td>{o.quantity}</td>
                  <td>₹ {o.total_price}</td>
                  <td>
                    <Badge bg={getStatusVariant(o.status)} className="me-2">
                      {o.status}
                    </Badge>
                    <select
                      className="form-select mt-1"
                      value={o.status}
                      onChange={e => handleStatusChange(o.id, e.target.value)}
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center text-muted">
                  No orders found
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
