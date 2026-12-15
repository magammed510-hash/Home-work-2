import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adduser, deleteuser, edituser, getuser } from "./userApi";
import type { iUser } from "./usertype";
import "./crud.css";

const All = () => {
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [status, setStatus] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data } = useQuery({
    queryKey: ["users"],
    queryFn: getuser,
  });

  const resetForm = () => {
    setName("");
    setAge("");
    setStatus(true);
    setEditingId(null);
  };

  const { mutateAsync: addUser, isPending: isAdding } = useMutation({
    mutationFn: adduser,
    onSuccess: async () => {
      resetForm();
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const { mutateAsync: updateUser, isPending: isEditing } = useMutation({
    mutationFn: edituser,
    onSuccess: async () => {
      resetForm();
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const { mutateAsync: deleteUser, isPending: isDeleting } = useMutation({
    mutationFn: deleteuser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      age: Number(age),
      status,
    };

    editingId !== null
      ? await updateUser({ id: editingId, ...payload })
      : await addUser(payload);
  };

  const handleStartEdit = (user: iUser) => {
    setEditingId(user.id);
    setName(user.name);
    setAge(String(user.age));
    setStatus(Boolean(user.status));
  };

  return (
    <div className="container">
      <div className="top-bar">
        <h2>Users CRUD</h2>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          className="input"
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="input age-input"
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          min={1}
          required
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={status}
            onChange={(e) => setStatus(e.target.checked)}
          />
          Active
        </label>

        <button
          className="btn primary"
          type="submit"
          disabled={isAdding || isEditing}
        >
          {editingId !== null
            ? isEditing
              ? "Saving..."
              : "Save"
            : isAdding
            ? "Adding..."
            : "Add"}
        </button>

        {editingId !== null && (
          <button className="btn" type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Age</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.data?.map((el) => (
              <tr key={el.id}>
                <td>{el.id}</td>
                <td>{el.name}</td>
                <td>{el.age}</td>
                <td>
                  <span className={el.status ? "badge active" : "badge inactive"}>
                    {el.status ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="actions">
                  <button
                    className="btn small"
                    onClick={() => handleStartEdit(el)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn small danger"
                    disabled={isDeleting}
                    onClick={() => deleteUser(el.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default All;