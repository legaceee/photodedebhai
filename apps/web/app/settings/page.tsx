/* eslint-disable @next/next/no-img-element */
"use client";

import { useUserStore } from "../store/useUserStore";
import Link from "next/link";

export default function SettingsPage() {
  const { user, isLoading } = useUserStore();

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-7 sm:py-12">
      <h1 className="mb-6 border-b border-line pb-4 font-editorial text-5xl tracking-[-0.05em]">
        Account settings
      </h1>
      {isLoading ? (
        <p className="text-muted" role="status">
          Loading account...
        </p>
      ) : user ? (
        <section
          className="rounded-lg border border-line bg-surface px-5 py-6 sm:px-7"
          aria-labelledby="profile-heading"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-subtle font-semibold text-accent">
              {user.profilePhotUrl ? (
                <img
                  src={user.profilePhotUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                user.username.slice(0, 2).toUpperCase()
              )}
            </div>
            <h2
              id="profile-heading"
              className="font-editorial text-3xl tracking-tight"
            >
              Profile
            </h2>
          </div>
          <dl className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted">Username</dt>
              <dd className="mt-1 break-words">{user.username}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted">Email address</dt>
              <dd className="mt-1 break-words">{user.email}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <Link
          href="/?tab=login&redirect=%2Fsettings"
          className="button-primary"
        >
          Sign in to view your account
        </Link>
      )}
    </main>
  );
}
