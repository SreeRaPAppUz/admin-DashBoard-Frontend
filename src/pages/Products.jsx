import { useState, useEffect } from 'react';
import { Table, Button, Form, Card, Row, Col, Image, Container } from 'react-bootstrap';
import api from '../api';
import SearchFilter from '../components/SearchFilter';
import Paginate from '../components/Pagination';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ id: null, name: '', description: '', price: '', stock: 0, image: null });
  const [preview, setPreview] = useState(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Dynamic backend URL
  const BACKEND_URL = import.meta.env.VITE_API_URL.replace('/api', '');

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = e => {
    const { name, value, files } = e.target;
    if (name === 'image' && files?.length > 0) {
      setForm({ ...form, image: files[0] });
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', form.price);
      formData.append('stock', form.stock || 0);
      if (form.image) formData.append('image', form.image);

      if (form.id) {
        await api.put(`/products/${form.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }

      setForm({ id: null, name: '', description: '', price: '', stock: 0, image: null });
      setPreview(null);
      setCurrentPage(1);
      fetchProducts();
    } catch (err) {
      console.error('Error saving product:', err);
      alert('Failed to save product. Please try again.');
    }
  };

  const handleEdit = product => {
    setForm({ ...product, image: null });
    setPreview(product.image ? `${BACKEND_URL}/uploads/${product.image}` : null);
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      console.error('Error deleting product:', err);
      alert('Failed to delete product.');
    }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Container className="my-4">
      <h2 className="mb-4 text-center fw-bold text-primary">🛍️ Product Management</h2>

      <Card className="p-4 shadow-sm border-0 mb-4 bg-light">
        <Card.Title className="fw-semibold mb-3">
          {form.id ? '✏️ Edit Product' : '➕ Add New Product'}
        </Card.Title>

        <Form onSubmit={handleSubmit}>
          <Row className="g-3 align-items-center">
            <Col md={3}>
              <Form.Control
                name="name"
                placeholder="Product Name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </Col>
            <Col md={3}>
              <Form.Control
                name="description"
                placeholder="Description"
                value={form.description}
                onChange={handleChange}
              />
            </Col>
            <Col md={2}>
              <Form.Control
                name="price"
                type="number"
                placeholder="Price (₹)"
                value={form.price}
                onChange={handleChange}
                required
              />
            </Col>
            <Col md={2}>
              <Form.Control
                name="stock"
                type="number"
                placeholder="Stock"
                value={form.stock}
                onChange={handleChange}
              />
            </Col>
            <Col md={2}>
              <Form.Control name="image" type="file" onChange={handleChange} />
            </Col>
          </Row>

          <div className="mt-3 d-flex align-items-center gap-3">
            {preview && <Image src={preview} rounded width="60" height="60" alt="Preview" />}
            <Button type="submit" variant={form.id ? 'warning' : 'success'}>
              {form.id ? 'Update Product' : 'Add Product'}
            </Button>
            {form.id && (
              <Button
                variant="secondary"
                onClick={() => {
                  setForm({ id: null, name: '', description: '', price: '', stock: 0, image: null });
                  setPreview(null);
                }}
              >
                Cancel
              </Button>
            )}
          </div>
        </Form>
      </Card>

      <Card className="p-3 shadow-sm border-0">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-semibold">Product List</h5>
          <SearchFilter value={search} onChange={setSearch} placeholder="Search by product name..." />
        </div>

        <Table striped hover responsive className="align-middle">
          <thead className="table-primary">
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Description</th>
              <th>Price (₹)</th>
              <th>Stock</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length > 0 ? (
              paginated.map((p, index) => (
                <tr key={p.id}>
                  <td>{startIndex + index + 1}</td>
                  <td className="fw-medium">{p.name}</td>
                  <td>{p.description}</td>
                  <td>{p.price}</td>
                  <td>{p.stock}</td>
                  <td>
                    {p.image && (
                      <Image
                        src={`${BACKEND_URL}/uploads/${p.image}`}
                        width="50"
                        height="50"
                        rounded
                        alt="Product"
                      />
                    )}
                  </td>
                  <td>
                    <Button size="sm" variant="outline-primary" onClick={() => handleEdit(p)} className="me-2">
                      Edit
                    </Button>
                    <Button size="sm" variant="outline-danger" onClick={() => handleDelete(p.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center text-muted">
                  No products found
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
