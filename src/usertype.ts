export interface iUser {
  id: number;
  name: string;
  age: number;
  status: boolean;
  createdAt?: string;
}

export interface iData {
  data: iUser[];
}

export type iNewUser = Omit<iUser, "id" | "createdAt">;

export interface iEditUser {
  id: number;
  name: string;
  age: number;
  status: boolean;
}