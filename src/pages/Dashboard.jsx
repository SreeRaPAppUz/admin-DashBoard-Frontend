import { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Badge } from 'react-bootstrap';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { FaUsers, FaBoxOpen, FaShoppingCart, FaRupeeSign } from "react-icons/fa";
import api from '../api';
import './Dashboard.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  PointElement
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, ArcElement, PointElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const u = await api.get('/users');
      const p = await api.get('/products');
      const o = await api.get('/orders');
      setUsers(u.data);
      setProducts(p.data);
      setOrders(o.data);
    };
    fetchData();
  }, []);

  // ✅ Order status categorization
  const completedOrders = orders.filter(o => o.status.toLowerCase() === 'completed');
  const pendingOrders = orders.filter(o => o.status.toLowerCase() === 'pending');
  const inProgressOrders = orders.filter(o => o.status.toLowerCase() === 'in progress');
  const cancelledOrders = orders.filter(o => o.status.toLowerCase() === 'cancelled');

  // ✅ Total Revenue (only completed)
  const totalSales = completedOrders.reduce((acc, o) => acc + parseFloat(o.total_price), 0);
  const recentOrders = orders.slice(-5).reverse();

  // ✅ Sales per Product
  const productSales = products.map(p => {
    const total = completedOrders
      .filter(o => o.product_id === p.id)
      .reduce((a, o) => a + parseFloat(o.total_price), 0);
    return total;
  });

  // ✅ Orders per Month (group by month)
  const monthMap = {};
  orders.forEach(o => {
    const month = new Date(o.created_at).toLocaleString('default', { month: 'short' });
    monthMap[month] = (monthMap[month] || 0) + 1;
  });
  const orderMonths = Object.keys(monthMap);
  const ordersPerMonth = Object.values(monthMap);

  // ✅ Revenue per Month
  const revenueMap = {};
  completedOrders.forEach(o => {
    const month = new Date(o.created_at).toLocaleString('default', { month: 'short' });
    revenueMap[month] = (revenueMap[month] || 0) + parseFloat(o.total_price);
  });
  const revenueMonths = Object.keys(revenueMap);
  const revenueValues = Object.values(revenueMap);

  // ✅ Order status distribution for Pie chart
  const statusData = {
    labels: ['Completed', 'In Progress', 'Pending', 'Cancelled'],
    datasets: [{
      data: [completedOrders.length, inProgressOrders.length, pendingOrders.length, cancelledOrders.length],
      backgroundColor: ['#4caf50', '#29b6f6', '#ffb300', '#e53935']
    }]
  };

  // ✅ ChartJS Data
  const productChartData = {
    labels: products.map(p => p.name),
    datasets: [{
      label: 'Sales per Product',
      data: productSales,
      backgroundColor: 'rgba(79, 195, 247, 0.7)',
      borderRadius: 5
    }]
  };

  const orderChartData = {
    labels: orderMonths,
    datasets: [{
      label: 'Orders per Month',
      data: ordersPerMonth,
      backgroundColor: '#42a5f5'
    }]
  };

  const revenueChartData = {
    labels: revenueMonths,
    datasets: [{
      label: 'Revenue Trend (₹)',
      data: revenueValues,
      fill: true,
      borderColor: '#66bb6a',
      backgroundColor: 'rgba(102, 187, 106, 0.2)',
      tension: 0.4
    }]
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return <Badge bg="warning">{status}</Badge>;
      case 'In Progress': return <Badge bg="info">{status}</Badge>;
      case 'Completed': return <Badge bg="success">{status}</Badge>;
      case 'Cancelled': return <Badge bg="danger">{status}</Badge>;
      default: return <Badge bg="secondary">{status}</Badge>;
    }
  };

  // Top Customers calculation
  const topCustomers = users.map(u => {
    const userOrders = completedOrders.filter(o => o.user_id === u.id);
    const totalSpent = userOrders.reduce((acc, o) => acc + parseFloat(o.total_price), 0);
    return {
      id: u.id,
      username: u.username,
      ordersCount: userOrders.length,
      totalSpent
    };
  })
  .sort((a, b) => b.totalSpent - a.totalSpent) // sort by total spent
  .slice(0, 5); // top 5 customers


  return (
    <div className="dashboard-container">
      <h2 className="mb-4 fw-bold text-primary text-center">📊 Dashboard</h2>

      {/* 🔹 Metrics */}
      <Row className="mb-4">
        <Col md={3}>
          <div className="metric-card users">
            <FaUsers />
            <h5>Total Users</h5>
            <h3>{users.length}</h3>
          </div>
        </Col>
        <Col md={3}>
          <div className="metric-card products">
            <FaBoxOpen />
            <h5>Products</h5>
            <h3>{products.length}</h3>
          </div>
        </Col>
        <Col md={3}>
          <div className="metric-card orders">
            <FaShoppingCart />
            <h5>Total Orders</h5>
            <h3>{orders.length}</h3>
          </div>
        </Col>
        <Col md={3}>
          <div className="metric-card revenue">
            <FaRupeeSign />
            <h5>Revenue</h5>
            <h3>₹{totalSales.toLocaleString()}</h3>
          </div>
        </Col>
      </Row>

      {/* 🔹 Status Cards */}
      <Row className="mb-4">
        <Col md={3}><div className="status-card completed"><h6>✅ Completed Orders</h6><h4>{completedOrders.length}</h4></div></Col>
        <Col md={3}><div className="status-card inprogress"><h6>⚙️ In Progress</h6><h4>{inProgressOrders.length}</h4></div></Col>
        <Col md={3}><div className="status-card pending"><h6>⏳ Pending</h6><h4>{pendingOrders.length}</h4></div></Col>
        <Col md={3}><div className="status-card cancelled"><h6>❌ Cancelled</h6><h4>{cancelledOrders.length}</h4></div></Col>
      </Row>

      {/* 🔹 Analytics Section */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="p-3 shadow-sm border-0">
            <h5>📅 Orders per Month</h5>
            <Bar data={orderChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </Card>
        </Col>
        <Col md={6}>
          <Card className="p-3 shadow-sm border-0">
            <h5>💵 Revenue Trend</h5>
            <Line data={revenueChartData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card className="p-3 shadow-sm border-0">
            <h5>🥧 Order Status Distribution</h5>
            <Pie data={statusData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
          </Card>
        </Col>
        <Col md={6}>
          <Card className="p-3 shadow-sm border-0">
            <h5>🍽️ Top Selling Products</h5>
            <Bar data={productChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        {/* Recent Orders */}
        <Col md={6} className="mb-4">
          <Card className="p-3 shadow-sm border-0 h-100">
            <h5>🧾 Recent Orders</h5>
            <Table hover size="sm" className="table-glass">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Product</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.username}</td>
                    <td>{o.product_name}</td>
                    <td>₹ {parseFloat(o.total_price).toLocaleString()}</td>
                    <td>{getStatusBadge(o.status)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>

        {/* Top Customers */}
        <Col md={6} className="mb-4">
          <Card className="p-3 shadow-sm border-0 h-100">
            <h5>🏆 Top Customers</h5>
            <Table hover size="sm" className="table-glass">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Orders</th>
                  <th>Total Spent (₹)</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((c, index) => (
                  <tr key={c.id}>
                    <td>{index + 1}</td>
                    <td>{c.username}</td>
                    <td>{c.ordersCount}</td>
                    <td>₹ {c.totalSpent.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>


    </div>
  );
}
