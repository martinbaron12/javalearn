import { createFileRoute } from "@tanstack/react-router";
import PaymentOrder from "../../PaymentOrder";

export const Route = createFileRoute("/login/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <PaymentOrder />;
}
