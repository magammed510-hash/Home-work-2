import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  Todo,
  TodoFilters,
  TodoPageArgs,
  TodoStats,
  PagedResponse,
  UpdateTodoBody,
  User,
} from './usertype';

const api = 'https://to-dos-api.softclub.tj/api';

const cleanParams = (args: object) =>
  Object.fromEntries(
    Object.entries(args).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );

export const todoApi = createApi({
  reducerPath: 'todo',
  baseQuery: fetchBaseQuery({ baseUrl: api }),
  tagTypes: ['todo', 'stats', 'user'],
  keepUnusedDataFor: 120,
  refetchOnReconnect: true,
  endpoints: (build) => ({

    getdata: build.query<PagedResponse<Todo>, TodoPageArgs>({
      query: (args) => ({ url: '/todos', params: cleanParams(args) }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((t) => ({ type: 'todo' as const, id: t.id })),
              { type: 'todo', id: 'LIST' },
            ]
          : [{ type: 'todo', id: 'LIST' }],
    }),

    getTodoFull: build.infiniteQuery<PagedResponse<Todo>, TodoFilters, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _allPages, lastPageParam) => {
          if (!lastPage || lastPageParam >= lastPage.totalPages) return undefined;
          return lastPageParam + 1;
        },
        getPreviousPageParam: (_firstPage, _allPages, firstPageParam) => {
          return firstPageParam > 1 ? firstPageParam - 1 : undefined;
        },
      },
      query({ queryArg, pageParam }) {
        return {
          url: '/todos',
          params: cleanParams({ pageSize: 10, ...queryArg, page: pageParam }),
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.pages.flatMap((page) =>
                page.data.map((t) => ({ type: 'todo' as const, id: t.id }))
              ),
              { type: 'todo', id: 'LIST' },
            ]
          : [{ type: 'todo', id: 'LIST' }],
    }),

    getTodoById: build.query<Todo, number>({
      query: (id) => `/todos/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'todo', id }],
    }),

    getStats: build.query<TodoStats, number | void>({
      query: (userId) => ({
        url: '/todos/stats',
        params: userId ? { userId } : undefined,
      }),
      providesTags: ['stats'],
    }),

    getUsers: build.query<PagedResponse<User>, { page: number; pageSize: number }>({
      query: (args) => ({ url: '/users', params: args }),
      providesTags: ['user'],
      keepUnusedDataFor: 600,
    }),

    addTodo: build.mutation<Todo, FormData>({
      query: (formData) => ({
        url: '/todos',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: [{ type: 'todo', id: 'LIST' }, 'stats'],
    }),

    editTodo: build.mutation<Todo, { id: number; body: UpdateTodoBody }>({
      query: ({ id, body }) => ({
        url: `/todos/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'todo', id },
        { type: 'todo', id: 'LIST' },
        'stats',
      ],
    }),

    toggleStatus: build.mutation<Todo, number>({
      query: (id) => ({
        url: `/todos/${id}/status`,
        method: 'PATCH',
      }),
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        const patches = updateTodoInCache(dispatch, getState, id, (todo) => {
          todo.isCompleted = !todo.isCompleted;
        });
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      invalidatesTags: (_result, _error, id) => [{ type: 'todo', id }, 'stats'],
    }),

    deletedata: build.mutation<void, number>({
      query: (id) => ({
        url: `/todos/${id}`,
        method: 'DELETE',
      }),
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        const patches = removeTodoFromCache(dispatch, getState, id);
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      invalidatesTags: [{ type: 'todo', id: 'LIST' }, 'stats'],
    }),

    addImages: build.mutation<Todo, { id: number; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/todos/${id}/images`,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'todo', id }],
    }),

    deleteImage: build.mutation<void, { imageId: number; todoId: number }>({
      query: ({ imageId }) => ({
        url: `/todos/images/${imageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { todoId }) => [{ type: 'todo', id: todoId }],
    }),
  }),
});

type Dispatch = (action: unknown) => unknown;
type Patch = { undo: () => void };

function updateTodoInCache(
  dispatch: Dispatch,
  getState: () => unknown,
  id: number,
  recipe: (todo: Todo) => void
): Patch[] {
  const patches: Patch[] = [];
  const state = getState() as Parameters<typeof todoApi.util.selectInvalidatedBy>[0];
  const entries = todoApi.util.selectInvalidatedBy(state, [{ type: 'todo', id }]);

  for (const { endpointName, originalArgs } of entries) {
    if (endpointName === 'getTodoFull') {
      patches.push(
        dispatch(
          todoApi.util.updateQueryData('getTodoFull', originalArgs, (draft) => {
            draft.pages.forEach((page) =>
              page.data.forEach((t) => t.id === id && recipe(t))
            );
          })
        ) as Patch
      );
    }
    if (endpointName === 'getdata') {
      patches.push(
        dispatch(
          todoApi.util.updateQueryData('getdata', originalArgs, (draft) => {
            draft.data.forEach((t) => t.id === id && recipe(t));
          })
        ) as Patch
      );
    }
    if (endpointName === 'getTodoById') {
      patches.push(
        dispatch(
          todoApi.util.updateQueryData('getTodoById', originalArgs, (draft) => {
            recipe(draft);
          })
        ) as Patch
      );
    }
  }
  return patches;
}

function removeTodoFromCache(
  dispatch: Dispatch,
  getState: () => unknown,
  id: number
): Patch[] {
  const patches: Patch[] = [];
  const state = getState() as Parameters<typeof todoApi.util.selectInvalidatedBy>[0];
  const entries = todoApi.util.selectInvalidatedBy(state, [{ type: 'todo', id }]);

  for (const { endpointName, originalArgs } of entries) {
    if (endpointName === 'getTodoFull') {
      patches.push(
        dispatch(
          todoApi.util.updateQueryData('getTodoFull', originalArgs, (draft) => {
            draft.pages.forEach((page) => {
              page.data = page.data.filter((t) => t.id !== id);
            });
          })
        ) as Patch
      );
    }
    if (endpointName === 'getdata') {
      patches.push(
        dispatch(
          todoApi.util.updateQueryData('getdata', originalArgs, (draft) => {
            draft.data = draft.data.filter((t) => t.id !== id);
          })
        ) as Patch
      );
    }
  }
  return patches;
}

export const {
  useGetdataQuery,
  useGetTodoFullInfiniteQuery,
  useGetTodoByIdQuery,
  useGetStatsQuery,
  useGetUsersQuery,
  useAddTodoMutation,
  useEditTodoMutation,
  useToggleStatusMutation,
  useDeletedataMutation,
  useAddImagesMutation,
  useDeleteImageMutation,
  usePrefetch,
} = todoApi;
