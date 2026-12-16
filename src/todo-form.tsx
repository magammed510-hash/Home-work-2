import { useState, type FormEvent } from 'react';
import { useAddTodoMutation, useEditTodoMutation, useGetUsersQuery } from './to-dos';
import type { Priority, Todo } from './usertype';

interface Props {
  todo?: Todo | null;
  onClose: () => void;
}

const TodoForm = ({ todo, onClose }: Props) => {
  const isEdit = !!todo;

  const [name, setName] = useState(todo?.name ?? '');
  const [description, setDescription] = useState(todo?.description ?? '');
  const [priority, setPriority] = useState<Priority>(todo?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(todo?.dueDate ?? '');
  const [userId, setUserId] = useState(todo?.userId ? String(todo.userId) : '');
  const [images, setImages] = useState<FileList | null>(null);
  const [error, setError] = useState('');

  const { data: users } = useGetUsersQuery({ page: 1, pageSize: 100 });
  const [addfn, { isLoading: isAdding }] = useAddTodoMutation();
  const [editfn, { isLoading: isEditing }] = useEditTodoMutation();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name || !description || !userId) {
      setError('Name, description and owner are required');
      return;
    }
    if (!isEdit && !images?.length) {
      setError('Select at least one image');
      return;
    }

    try {
      if (isEdit) {
        await editfn({
          id: todo.id,
          body: { name, description, priority, dueDate: dueDate || null, userId: Number(userId) },
        }).unwrap();
      } else {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('priority', priority);
        formData.append('userId', userId);
        if (dueDate) formData.append('dueDate', dueDate);
        Array.from(images!).forEach((file) => formData.append('images', file));
        await addfn(formData).unwrap();
      }
      onClose();
    } catch {
      setError('Error while saving');
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h2>{isEdit ? 'Edit todo' : 'New todo'}</h2>

        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <select value={userId} onChange={(e) => setUserId(e.target.value)}>
          <option value="">Select owner</option>
          {users?.data.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
        {!isEdit && (
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} />
        )}

        {error && <p className="error">{error}</p>}

        <div className="row">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary" disabled={isAdding || isEditing}>
            {isEdit ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TodoForm;
