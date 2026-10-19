import { createFileRoute } from "@tanstack/react-router";
import { StartPage } from "@/features/start/start-page";
import { getStartDashboard } from "@/features/start/api";

export const Route = createFileRoute("/")({
  loader: () => getStartDashboard(),
  component: Home,
});

function Home() {
  const data = Route.useLoaderData();
  return <StartPage data={data} />;
}
