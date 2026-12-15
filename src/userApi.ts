import type { iData, iEditUser, iNewUser } from "./usertype";

const BASE_URL = "https://to-dos-api.softclub.tj/api/users";

export async function getuser(): Promise<iData> {
  const res = await fetch(BASE_URL);
  return res.json();
}

export async function adduser(newuser: iNewUser): Promise<void> {
  await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newuser),
  });
}

export async function edituser(user: iEditUser): Promise<void> {
  await fetch(`${BASE_URL}/${user.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: user.name,
      age: user.age,
      status: user.status,
    }),
  });
}

export async function deleteuser(id: number): Promise<void> {
  await fetch(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}