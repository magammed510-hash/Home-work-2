import { useState } from 'react';
import { useGetdataQuery } from './to-dos';
import TodoCard from './todo-card';
import type { Todo, TodoFilters } from './usertype';

interface Props {
  filters: TodoFilters;
  onEdit: (todo: Todo) => void;
  onOpen: (id: number) => void;
}

const TodoPages = ({ filters, onEdit, onOpen }: Props) => {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching } = useGetdataQuery({
    ...filters,
    page,
    pageSize: 10,
  });

  if (isLoading) return <p className="center">Loading...</p>;
  if (isError) return <p className="center error">Error while fetching data</p>;

  const todos = data?.data || [];
  const totalPages = data?.totalPages || 1;

  return (
    <>
      {todos.length === 0 && <p className="center muted">No todos</p>}

      <ul className="list" style={{ opacity: isFetching ? 0.5 : 1 }}>
        {todos.map((item) => (
          <TodoCard key={item.id} item={item} onEdit={onEdit} onOpen={onOpen} />
        ))}
      </ul>

      <div className="pagination">
        <button onClick={() => setPage(page - 1)} disabled={page <= 1}>
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>
            {p}
          </button>
        ))}
        <button onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
          Next
        </button>
      </div>
    </>
  );
};

export default TodoPages;
