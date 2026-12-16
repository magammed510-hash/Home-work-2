import { useGetStatsQuery } from './to-dos';

const TodoStats = () => {
  const { data } = useGetStatsQuery();

  if (!data) return null;

  return (
    <p className="stats">
      {data.total} total · {data.completed} completed · {data.active} active · {data.overdue} overdue
    </p>
  );
};

export default TodoStats;
