import { useEffect, useState } from 'react';
import TodoDetail from './todo-detail';
import TodoForm from './todo-form';
import TodoInfinite from './todo-infinite';
import TodoPages from './todo-pages';
import TodoStats from './todo-stats';
import type { Priority, Todo, TodoFilters } from './usertype';
import './todo.css';

const ReduxA = () => {
  const [mode, setMode] = useState<'infinite' | 'pages'>('infinite');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editTodo, setEditTodo] = useState<Todo | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const filters: TodoFilters = {
    search: search || undefined,
    isCompleted: status === '' ? undefined : status === 'true',
    priority: (priority as Priority) || undefined,
  };

  const openForm = (todo: Todo | null) => {
    setEditTodo(todo);
    setFormOpen(true);
  };

  return (
    <div className="app">
      <div className="header">
        <h2>Todos</h2>
        <button className="primary" onClick={() => openForm(null)}>
          + Add
        </button>
      </div>

      <TodoStats />

      <div className="toolbar">
        <input
          placeholder="Search..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option value="false">Active</option>
          <option value="true">Completed</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">Any priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button onClick={() => setMode(mode === 'infinite' ? 'pages' : 'infinite')}>
          {mode === 'infinite' ? 'Scroll' : 'Pages'}
        </button>
      </div>

      {mode === 'infinite' ? (
        <TodoInfinite filters={filters} onEdit={openForm} onOpen={setOpenId} />
      ) : (
        <TodoPages
          key={JSON.stringify(filters)}
          filters={filters}
          onEdit={openForm}
          onOpen={setOpenId}
        />
      )}

      {formOpen && (
        <TodoForm key={editTodo?.id ?? 'new'} todo={editTodo} onClose={() => setFormOpen(false)} />
      )}
      {openId !== null && <TodoDetail id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
};

export default ReduxA;
