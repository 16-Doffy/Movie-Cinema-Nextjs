"use client";

import { useAuth } from "react-oidc-context";
import { useEffect } from "react";

export default function LoginPage() {
  const auth = useAuth();

  if (auth.isLoading) {
    return <div>Loading...</div>;
  }

  if (auth.error) {
    return <div>Error: {auth.error.message}</div>;
  }
  const logoutHandler = () => {
    auth.removeUser();

    sessionStorage.clear();

    window.location.href = "/";
  };
  if (auth.isAuthenticated) {
    const profile = auth.user.profile;

    const userData = {
      sub: profile.sub,
      email: profile.email,
      phone_number: profile.phone_number,
      name: profile.name || "Unknown",
      birthdate: profile.birthdate,
      gender: profile.gender,
      picture: profile.picture,
    };
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
        <div className="max-w-xl w-full space-y-6">
          <h2 className="text-2xl font-bold text-black text-center">
            Welcome, {auth.user?.profile.name || auth.user?.profile.email || ""}
          </h2>

          {/* Access Token */}
          <div className="bg-yellow-100 shadow rounded-md p-4 text-black break-all">
            <strong>Access Token:</strong>
            <pre>{auth.user?.access_token}</pre>
          </div>

          {/* ID Token */}
          <div className="bg-green-100 shadow rounded-md p-4 text-black break-all">
            <strong>ID Token:</strong>
            <pre className="flex overflow-auto space-y-2">
              {auth.user?.id_token}
            </pre>
          </div>

          {/* Refresh Token */}
          <div className="bg-blue-100 shadow rounded-md p-4 text-black break-all">
            <strong>Refresh Token:</strong>
            <pre>
              {auth.user?.refresh_token ||
                "No refresh token (might be omitted by server)"}
            </pre>
          </div>

<<<<<<< HEAD
            {/* Login Card */}
            <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 animate-fade-in-up animation-delay-200">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-2xl text-center text-foreground">
                  Sign In
                </CardTitle>
                <CardDescription className="text-center">
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Social Login Buttons */}
                <div className="grid gap-4">
                  <Button
                    variant="outline"
                    className="glass-effect hover:glass-effect-strong border-primary/30 hover:border-primary/50 hover:bg-primary/10 transition-all duration-300"
                  >
                    <Chrome className="h-4 w-4 mr-2" />
                    Google
                  </Button>
                </div>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/50"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      Or continue with email
                    </span>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="flex items-center gap-2 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm">{error}</span>
                  </div>
                )}

                {/* Success Message */}
                {success && (
                  <div className="flex items-center gap-2 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600">
                    <CheckCircle className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm">{success}</span>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Username Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="username"
                      className="text-sm font-medium text-foreground"
                    >
                      Username
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="username"
                        type="text"
                        placeholder="Enter your username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="pl-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                        required
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="password"
                      className="text-sm font-medium text-foreground"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-10 h-12 rounded-xl glass-effect hover:glass-effect-strong focus:glass-effect-ultra transition-all duration-300"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <input
                        id="remember"
                        type="checkbox"
                        className="rounded border-border focus:ring-primary focus:ring-2"
                      />
                      <label
                        htmlFor="remember"
                        className="text-sm text-muted-foreground"
                      >
                        Remember me
                      </label>
                    </div>
                    <Link
                      href="/forgot-password"
                      className="text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02] font-medium text-lg"
                    disabled={isLoading}
                    
                  >
                    {isLoading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                        Signing In...
                      </div>
                    ) : (
                      "Sign In"
                    )}
                  </button>
                </form>

                {/* Sign Up Link */}
                <div className="text-center pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/register"
                      className="text-primary hover:text-primary/80 font-medium transition-colors"
                    >
                      Create account
                    </Link>
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Additional Info */}
            <div className="mt-8 text-center">
              <p className="text-xs text-muted-foreground">
                By signing in, you agree to our{" "}
                <Link
                  href="/terms"
                  className="text-primary hover:text-primary/80"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="../member"
                  className="text-primary hover:text-primary/80"
                >
                  Privacy Policy
                </Link>
              </p>
=======
          <div className="bg-white shadow rounded-md p-4 text-black space-y-2 overflow-auto max-h-[50vh]">
            <div>
              <strong>Full Profile:</strong>
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(auth.user?.profile, null, 2)}
              </pre>
>>>>>>> feature/login
            </div>
          </div>
          <pre className="whitespace-pre-wrap text-black break-all">
            {JSON.stringify(userData, null, 2)}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      hi
    </div>
  );
}
