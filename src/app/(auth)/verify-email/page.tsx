"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Mail, CheckCircle, ArrowRight, RefreshCw, LogOut } from "lucide-react";

export default function VerifyEmailPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();

  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    // If not logged in, redirect to login
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    
    // If already verified, redirect home
    if (session?.user?.emailVerified === true) {
       router.push("/");
       return;
    }

    // Auto-send OTP on first load if not sent recently (simplified logic)
    // For now, let user click "Send" or auto-trigger
    if (status === "authenticated" && !sent) {
       sendOtp();
    }
  }, [status, session, router]);

  const sendOtp = async () => {
    try {
      setIsSending(true);
      await axios.post("/api/auth/otp/send");
      setSent(true);
      toast.success("Verification code sent to your terminal (Dev Mode)");
    } catch (error) {
      toast.error("Failed to send code");
    } finally {
      setIsSending(false);
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 6) return;

    try {
      setIsLoading(true);
      await axios.post("/api/auth/otp/verify", { otp });
      
      toast.success("Email verified successfully!");
      
      // Force session update to reflect new status
      await update();
      
      // Redirect to home/profile
      router.refresh(); // Refresh middleware state
      router.push("/profile");
      
    } catch (error) {
      toast.error("Invalid or expired code");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading") {
      return <div className="h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600"/></div>
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden p-8 text-center">
        
        <div className="mx-auto h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
           <Mail className="h-8 w-8" />
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify your email</h2>
        <p className="text-gray-500 mb-8">
           We've sent a 6-digit code to <span className="font-medium text-gray-900">{session?.user?.email}</span>.
           <br/>
           <span className="text-xs text-yellow-600">(Check your server terminal for the code)</span>
        </p>

        <div className="space-y-4">
           <div>
              <input
                type="text"
                placeholder="000000"
                className="w-full text-center text-3xl font-mono tracking-widest border-2 border-gray-200 rounded-xl py-3 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
              />
           </div>

           <button
             onClick={handleVerify}
             disabled={isLoading || otp.length !== 6}
             className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
           >
             {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Verify Account <ArrowRight className="h-4 w-4" /></>}
           </button>

           <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button 
                onClick={sendOtp} 
                disabled={isSending}
                className="text-sm text-gray-600 hover:text-blue-600 flex items-center gap-1 font-medium"
              >
                 <RefreshCw className={`h-3 w-3 ${isSending ? "animate-spin" : ""}`} /> Resend Code
              </button>

              <button 
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="text-sm text-gray-400 hover:text-red-500 flex items-center gap-1"
              >
                 <LogOut className="h-3 w-3" /> Sign Out
              </button>
           </div>
        </div>

      </div>
    </div>
  );
}
