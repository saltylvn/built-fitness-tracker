"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn text-base"
      onClick={async () => {
        if (!window.confirm("Sign out of Built?")) return;
        await authClient.signOut();
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
