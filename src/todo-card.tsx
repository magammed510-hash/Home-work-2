import type { ChangeEvent } from 'react';
import {
  useAddImagesMutation,
  useDeleteImageMutation,
  useDeletedataMutation,
  usePrefetch,
  useToggleStatusMutation,
} from './to-dos';
import type { Todo } from './usertype';

interface Props {
  item: Todo;
  onEdit: (todo: Todo) => void;
  onOpen: (id: number) => void;
}

const TodoCard = ({ item, onEdit, onOpen }: Props) => {
  const [deletefn] = useDeletedataMutation();
  const [togglefn] = useToggleStatusMutation();
  const [addImagesfn, { isLoading: isUploading }] = useAddImagesMutation();
  const [deleteImagefn] = useDeleteImageMutation();
  const prefetchTodo = usePrefetch('getTodoById');

  const handleDelete = async () => {
    if (!confirm('Delete this todo?')) return;
    await deletefn(item.id);
  };

  const handleAddImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    await addImagesfn({ id: item.id, formData });
    e.target.value = '';
  };

  return (
    <li
      className={item.isCompleted ? 'todo done' : 'todo'}
      onMouseEnter={() => prefetchTodo(item.id)}
    >
      <input
        type="checkbox"
        checked={item.isCompleted}
        onChange={() => togglefn(item.id)}
      />

      <div className="body">
        <span className="title" onClick={() => onOpen(item.id)}>
          {item.name}
        </span>
        <span className={`dot ${item.priority}`} title={item.priority} />
        {item.description && <p className="muted">{item.description}</p>}
        <p className="muted">
          {item.owner?.name}
          {item.dueDate && ` · ${item.dueDate}`}
        </p>

        {item.images.length > 0 && (
          <div className="images">
            {item.images.map((img) => (
              <div key={img.id} className="thumb">
                <img src={img.url} alt="" loading="lazy" />
                <button
                  onClick={() => deleteImagefn({ imageId: img.id, todoId: item.id })}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="actions">
        <button onClick={() => onEdit(item)}>Edit</button>
        <label>
          {isUploading ? '...' : 'Image'}
          <input type="file" multiple accept="image/*" onChange={handleAddImages} hidden />
        </label>
        <button className="delete" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </li>
  );
};

export default TodoCard;
