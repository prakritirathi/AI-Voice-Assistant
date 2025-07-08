// 'use client';
// import { useEffect, useState } from 'react';
// import { supabase } from '@/lib/supabase';

// export default function Home() {
//   const [tasks, setTasks] = useState([]);

//   useEffect(() => {
//     (async () => {
//       const { data, error } = await supabase.from('tasks').select('*');
//       if (error) console.error(error);
//       else setTasks(data);
//     })();
//   }, []);

//   return (
//     <ul className="p-4">
//       {tasks.map(task => <li key={task.id}>{task.title}</li>)}
//     </ul>
//   );
// }

// import { useRouter } from 'next/navigation';
// import { motion } from 'framer-motion';


// import { Button }   from '@/components/ui/button';
// import { Card,
//          CardContent } from '@/components/ui/card';
// import { Input }    from '@/components/ui/input';

// export default function SignUpPage() {
//   const router = useRouter();

//   const [displayName, setDisplayName] = useState('');
//   const [email,        setEmail]      = useState('');
//   const [password,     setPassword]   = useState('');

//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState(false);

//   const handleSignup = async () => {
//     setLoading(true);

//     const { data, error } = await supabase.auth.signUp({
//       email,
//       password,
//       options: { data: { display_name: displayName } }
//     });

//     if (error) {
//       console.error('Signup failed:', error.message);
//       setLoading(false);
//       return;
//     }

//     // Already‑registered email (identities array empty)
//     if (data.user?.identities?.length === 0) {
//       router.push('/login');
//       setLoading(false);
//       return;
//     }

//     setSuccess(true);
//     setLoading(false);
//   };

//   return (
//     <main className="min-h-screen bg-gray-900 text-white p-6">
//       <motion.div
//         className="max-w-xl mx-auto space-y-6"
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//       >
//         <h1 className="text-4xl font-bold">Create Your EchoPilot Account</h1>

//         <Card>
//           <CardContent className="space-y-4">

//             <label className="text-lg">Display Name</label>
//             <Input
//               placeholder="What should we call you?"
//               value={displayName}
//               onChange={e => setDisplayName(e.target.value)}
//             />

//             <label className="text-lg mt-4">Email</label>
//             <Input
//               type="email"
//               placeholder="you@example.com"
//               value={email}
//               onChange={e => setEmail(e.target.value)}
//             />

//             <label className="text-lg mt-4">Password</label>
//             <Input
//               type="password"
//               placeholder="Create a password"
//               value={password}
//               onChange={e => setPassword(e.target.value)}
//             />

//             {loading && <p>Processing…</p>}
//             {success && (
//               <p className="text-green-400">
//                 Success! Please check your inbox to verify your email.
//               </p>
//             )}

//             <div className="flex flex-col gap-2">
//               <Button onClick={handleSignup} disabled={loading}>
//                 Sign Up
//               </Button>

//               <Button
//                 variant="outline"
//                 onClick={() => router.push('/login')}
//               >
//                 Already have an account? Log In
//               </Button>
//             </div>
//           </CardContent>
//         </Card>
//       </motion.div>
//     </main>
//   );
// }






"use client";

import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
// import { supabase } from "../lib/supabaseClient";
import { supabase } from "@/lib/supabase";
import { useVoiceFeedback } from "../hooks/useVoiceFeedback";

export default function SignUpPage() {
  const router = useRouter();
  const { speak } = useVoiceFeedback();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [spokenFields, setSpokenFields] = useState({
    name: false,
    email: false,
    password: false,
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    speak("Welcome to EchoPilot. Please fill in your display name, email, and password to sign up.");
  }, []);

  // const handleSignup = async () => {
  //   setLoading(true);
  //   speak("Signing you up. Please wait.");

  //   const { data, error } = await supabase.auth.signUp({
  //     email,
  //     password,
  //     options: {
  //       data: {
  //         display_name: displayName,
  //       },
  //     },
  //   });

  //   if (error?.message.includes("already registered")) {
  //     speak("This email is already in use. Redirecting you to login.");
  //     router.push("/login");
  //     setLoading(false);
  //     return;
  //   }

  //   if (error) {
  //     speak("Signup failed. " + error.message);
  //     setLoading(false);
  //     return;
  //   }

  //   speak("Signup successful! Please check your email to confirm.");
  //   setSuccess(true);
  //   setLoading(false);
  // };
  const handleSignup = async () => {
    setLoading(true);
    speak("Signing you up. Please wait.");

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    console.log("SignUp Response:", { data, error });

    if (error) {
      speak("Signup failed. " + error.message);
      setLoading(false);
      return;
    }

    // If no error and user already exists (email confirmed), this block SHOULD NOT RUN
    if (data.user?.identities?.length === 0) {
      speak("This email is already registered. Redirecting to login.");
      router.push("/login");
      setLoading(false);
      return;
    }

    speak("Signup successful! Please check your email to confirm.");
    setSuccess(true);
    setLoading(false);
  };



  return (
    <main className="min-h-screen bg-gray-900 text-white p-6">
      <motion.div
        className="max-w-xl mx-auto space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h1 className="text-4xl font-bold">Create Your EchoPilot Account</h1>

        <Card>
          <CardContent className="space-y-4">
            <label className="text-lg">Display Name</label>
            <Input
              placeholder="What should we call you?"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (!spokenFields.name) {
                  speak("Entering display name.");
                  setSpokenFields((prev) => ({ ...prev, name: true }));
                }
              }}
            />

            <label className="text-lg mt-4">Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (!spokenFields.email) {
                  speak("Entering email.");
                  setSpokenFields((prev) => ({ ...prev, email: true }));
                }
              }}
            />

            <label className="text-lg mt-4">Password</label>
            <Input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (!spokenFields.password) {
                  speak("Entering password.");
                  setSpokenFields((prev) => ({ ...prev, password: true }));
                }
              }}
            />

            {loading && <p>Processing...</p>}
            {success && (
              <p className="text-green-400">
                Success! Please check your inbox to verify your email.
              </p>
            )}

            <div className="flex flex-col gap-2">
              <Button onClick={handleSignup} disabled={loading}>
                Sign Up
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  speak("Redirecting to login page.");
                  router.push("/login");
                }}
              >
                Already have an account? Log in
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}


