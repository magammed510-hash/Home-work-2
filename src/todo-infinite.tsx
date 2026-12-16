import { useEffect, useRef } from 'react';
import { useGetTodoFullInfiniteQuery } from './to-dos';
import TodoCard from './todo-card';
import type { Todo, TodoFilters } from './usertype';

interface Props {
  filters: TodoFilters;
  onEdit: (todo: Todo) => void;
  onOpen: (id: number) => void;
}

const TodoInfinite = ({ filters, onEdit, onOpen }: Props) => {
  const { data, isLoading, isError, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useGetTodoFullInfiniteQuery(filters);

  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) return <p className="center">Loading...</p>;
  if (isError) return <p className="center error">Error while fetching data</p>;

  const todos = data?.pages.flatMap((page) => page.data) || [];

  return (
    <>
      {todos.length === 0 && <p className="center muted">No todos</p>}

      <ul className="list">
        {todos.map((item) => (
          <TodoCard key={item.id} item={item} onEdit={onEdit} onOpen={onOpen} />
        ))}
      </ul>

      <div ref={loaderRef} className="center muted">
        {isFetchingNextPage && 'Loading more...'}
      </div>
    </>
  );
};

export default TodoInfinite;
