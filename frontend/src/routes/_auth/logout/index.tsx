import { createFileRoute, redirect } from "@tanstack/react-router";
import { queryClient } from "../../../lib/queryClient";

export const Route = createFileRoute("/_auth/logout/")({
  beforeLoad: () => {
    localStorage.removeItem("token");
    // aby ďalší prihlásený používateľ nevidel dáta z cache
    queryClient.clear();

    throw redirect({
      to: "/",
    });
  },
  component: RouteComponent,
});

function RouteComponent() {
  return null;
}
