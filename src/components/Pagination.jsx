import { Pagination } from 'react-bootstrap';

export default function Paginate({ totalItems, itemsPerPage, currentPage, setPage }) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) return null;

  const pages = [...Array(totalPages).keys()].map(x => x + 1);

  return (
    <Pagination>
      {pages.map(p => (
        <Pagination.Item key={p} active={p === currentPage} onClick={() => setPage(p)}>
          {p}
        </Pagination.Item>
      ))}
    </Pagination>
  );
}