import { useGetProfile } from "../api/generated";

export const TestComponent = () => {
  // Zavolá endpoint cez React Query / Orval, ktorý prejde cez náš axios-instance.ts
  const { data, isLoading } = useGetProfile();

  if (isLoading) return <div>Načítavam...</div>;

  return (
    <div>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};
