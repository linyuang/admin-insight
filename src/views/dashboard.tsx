import { useLocalStore } from '@/store/local';
export default function Dashboard() {
  const count = useLocalStore((state) => state.count);
  const addCount = useLocalStore((state) => state.addCount);

  return (
    <>
      <h1>Dashboard</h1>
      <button onClick={() => addCount()}>Add</button>
      <p>Count: {count}</p>
    </>
  )
}