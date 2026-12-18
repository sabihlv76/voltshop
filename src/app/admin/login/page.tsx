import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <LoginForm />
    </div>
  );
}
