"use client";

import { useAuth } from "react-oidc-context";

export default function LoginPage() {
  const auth = useAuth();

  if (auth.isLoading) {
    return <div>Loading...</div>;
  }

  if (auth.error) {
    return <div>Error: {auth.error.message}</div>;
  }

  if (auth.isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
        <div className="max-w-xl w-full space-y-6">
          <h2 className="text-2xl font-bold text-gray-800 text-center">
            Welcome, {auth.user?.profile.name}
          </h2>

          <div className="bg-white shadow rounded-md p-4 text-black space-y-2 overflow-auto max-h-[50vh]">
            <div>
              <strong>Full Profile:</strong>
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(auth.user?.profile, null, 2)}
              </pre>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => auth.removeUser()}
              className="mt-4 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
        </div>
        <div>
          <button
            onClick={() => auth.signinRedirect()}
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Sign in with Cognito
          </button>
        </div>
      </div>
    </div>
  );
}
