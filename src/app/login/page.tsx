import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

async function LoginContent() {
  const user = await getCurrentUser();
  if (user) {
    if (!user.profileCompleted || !user.skillsCompleted) {
      redirect("/onboarding");
    }
    redirect("/");
  }

  return <AuthForm mode="login" />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <LoginContent />
    </Suspense>
  );
}
