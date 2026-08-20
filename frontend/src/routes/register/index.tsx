import { createFileRoute } from "@tanstack/react-router";
import type { RegisterRequestDTO } from "../../api/generated";

export const Route = createFileRoute("/register/")({
  component: RegisterPage,
});

function RegisterPage() {
  const registerRequest: RegisterRequestDTO = {
    username: "test",
    password: "test",
    email: "",
  };

  return <div>{JSON.stringify(registerRequest, null, 2)}</div>;
}
