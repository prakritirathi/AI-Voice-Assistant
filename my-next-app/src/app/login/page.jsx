
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { useVoiceFeedback } from "../../hooks/useVoiceFeedback";

export default function LoginPage() {
  const router = useRouter();
  const { speak } = useVoiceFeedback();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [spoken, setSpoken] = useState({ email: false, pw: false });

  const handleLogin = async () => {
    setLoading(true);
    setErrorMsg("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      speak("Login failed. Please try again.");
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    const displayName = data.user?.user_metadata?.display_name;

    if (displayName) {
      speak("Welcome back, Redirecting to your documents.");
      router.push("/legacy");
    } else {
      speak("Login successful. Redirecting to your documents.");
    }

    setLoading(false);
    router.push("/legacy");
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-6 flex items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-3xl font-bold text-center">Log in to EchoPilot</h1>

        <Card>
          <CardContent className="space-y-4">
            <label>Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (!spoken.email) {
                  speak("Email field active");
                  setSpoken((s) => ({ ...s, email: true }));
                }
              }}
            />

            <label>Password</label>
            <Input
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (!spoken.pw) {
                  speak("Password field active");
                  setSpoken((s) => ({ ...s, pw: true }));
                }
              }}
            />

            {errorMsg && <p className="text-red-400 text-sm">{errorMsg}</p>}
            {loading && <p className="text-sm">Signing in…</p>}

            <Button className="w-full" onClick={handleLogin} disabled={loading}>
              {loading ? "Loading…" : "Log In"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}