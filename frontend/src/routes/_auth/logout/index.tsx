import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth/logout/")({
  beforeLoad: () => {
    localStorage.removeItem("token");

    throw redirect({
      to: "/",
    });
  },
  component: RouteComponent,
});

function RouteComponent() {
  return null;
}
