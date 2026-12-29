import { redirect } from "next/navigation";
import { AuthScreen } from "@/components/AuthScreen";
import { getCurrentUser, safeRedirectPath } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = safeRedirectPath(nextParam);
  const user = await getCurrentUser();

  if (user) {
    redirect(next);
  }

  return <AuthScreen mode="signup" next={next} user={null} />;
}
