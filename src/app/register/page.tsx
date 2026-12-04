import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";

async function RegisterContent() {
  const user = await getCurrentUser();
  if (user) {
    if (!user.profileCompleted || !user.skillsCompleted) {
      redirect("/onboarding");
    }
    redirect("/");
  }

  return <AuthForm mode="register" />;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthForm mode="register" />}>
      <RegisterContent />
    </Suspense>
  );
}
