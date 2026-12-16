import { useGetTodoByIdQuery } from './to-dos';

interface Props {
  id: number;
  onClose: () => void;
}

const TodoDetail = ({ id, onClose }: Props) => {
  const { data, isLoading, isError } = useGetTodoByIdQuery(id);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {isLoading && <p>Loading...</p>}
        {isError && <p className="error">Error while fetching data</p>}
        {data && (
          <>
            <h2>{data.name}</h2>
            <p>{data.description}</p>
            <p className="muted">
              {data.isCompleted ? 'Completed' : 'Active'} · {data.priority}
              {data.dueDate && ` · due ${data.dueDate}`}
            </p>
            <p className="muted">Owner: {data.owner?.name ?? '-'}</p>
            <p className="muted">Created: {new Date(data.createdAt).toLocaleString()}</p>
            <div className="images">
              {data.images.map((img) => (
                <div key={img.id} className="thumb">
                  <img src={img.url} alt="" />
                </div>
              ))}
            </div>
          </>
        )}
        <div className="row">
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default TodoDetail;
