import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createItem,
  editItem,
  getList,
  getUserList,
  removeItem,
} from "./store";
import "./App.css";

function getPhoto(item: any) {
  if (Array.isArray(item.images)) {
    return item.images[0]?.url || item.images[0]?.imageUrl;
  }
  if (item.images && typeof item.images === "object") {
    return item.images.url || item.images.imageUrl;
  }
  return "";
}

function App() {
  const dispatch: any = useDispatch();
  const list = useSelector((state: any) => state.todo.list);
  const users = useSelector((state: any) => state.todo.users);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<any>(null);
  const [current, setCurrent] = useState<any>(null);

  useEffect(() => {
    dispatch(getList());
    dispatch(getUserList());
  }, [dispatch]);

  async function onSubmit(e: any) {
    e.preventDefault();
    if (!title.trim()) return;

    const fallbackUserId = users[0]?.id ?? 298;

    try {
      if (current) {
        await dispatch(
          editItem({
            id: current.id,
            title,
            desc: desc || current.description || "Todo",
            isCompleted: current.isCompleted ?? false,
            priority: current.priority || "medium",
            dueDate: current.dueDate || null,
            userId: current.userId ?? current.owner?.id ?? fallbackUserId,
          })
        ).unwrap();
      } else {
        await dispatch(
          createItem({
            title,
            desc,
            file,
            userId: String(fallbackUserId),
          })
        ).unwrap();
      }

      setCurrent(null);
      setTitle("");
      setDesc("");
      setFile(null);
      dispatch(getList());
    } catch (err) {
      console.log("Error:", err);
    }
  }

  function startEdit(item: any) {
    setCurrent(item);
    setTitle(item.name);
    setDesc(item.description || "");
    setFile(null);
  }

  async function onDelete(id: any) {
    await dispatch(removeItem(id)).unwrap();
    dispatch(getList());
  }

  return (
    <div className="page">
      <form className="form" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Enter name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Enter description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        {!current && (
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        )}
        <button type="submit">{current ? "Update" : "Add"}</button>
        {current && (
          <button
            type="button"
            className="btn-cancel"
            onClick={() => {
              setCurrent(null);
              setTitle("");
              setDesc("");
              setFile(null);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <div className="grid">
        {list.map((item: any) => {
          const photo = getPhoto(item);

          return (
            <div className="card" key={item.id}>
              {photo && <img src={photo} alt={item.name} />}
              <h3>{item.name}</h3>
              <div className="actions">
                <button
                  type="button"
                  className="btn-edit"
                  onClick={() => startEdit(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => onDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;