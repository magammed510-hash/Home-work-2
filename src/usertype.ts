export type Priority = 'low' | 'medium' | 'high';
export type SortBy = 'createdAt' | 'name' | 'dueDate' | 'priority';
export type SortOrder = 'asc' | 'desc';

export interface TodoImage {
  id: number;
  url: string;
}

export interface TodoOwner {
  id: number;
  name: string;
}

export interface Todo {
  id: number;
  name: string;
  description: string | null;
  isCompleted: boolean;
  priority: Priority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  userId: number | null;
  owner?: TodoOwner | null;
  images: TodoImage[];
}

export interface PagedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface TodoFilters {
  search?: string;
  isCompleted?: boolean;
  priority?: Priority;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
  userId?: number;
  pageSize?: number;
}

export interface TodoPageArgs extends TodoFilters {
  page: number;
}

export interface UpdateTodoBody {
  name: string;
  description: string;
  priority?: Priority;
  dueDate?: string | null;
  userId: number;
}

export interface TodoStats {
  total: number;
  completed: number;
  active: number;
  overdue: number;
  byPriority: {
    low: number;
    medium: number;
    high: number;
  };
}

export interface User {
  id: number;
  name: string;
  age?: number;
  status?: boolean;
  createdAt?: string;
}
