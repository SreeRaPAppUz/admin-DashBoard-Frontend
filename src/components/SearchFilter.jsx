import { Form } from 'react-bootstrap';

export default function SearchFilter({ value, onChange, placeholder }) {
  return (
    <Form className="mb-3">
      <Form.Control
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </Form>
  );
}
