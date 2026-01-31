"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Check, X, Eye, FileText } from "lucide-react";

// --- Types ---
interface PendingVerification {
  id: string;
  studentIdNumber: string;
  studentIdFrontUrl: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    year: number;
    school: {
      name: string;
    };
  };
}

// --- Components ---
const Button = ({ children, className, disabled, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "success" | "destructive" | "outline" | "ghost" }) => {
  const baseStyles = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2";
  const variants = {
    primary: "bg-gray-900 text-white hover:bg-gray-800",
    success: "bg-green-600 text-white hover:bg-green-700",
    destructive: "bg-red-600 text-white hover:bg-red-700",
    outline: "border border-gray-200 bg-white hover:bg-gray-100 hover:text-gray-900",
    ghost: "hover:bg-gray-100 hover:text-gray-900",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default function VerificationsPage() {
  const [verifications, setVerifications] = useState<PendingVerification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Modal State for Image View
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchVerifications = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/admin/verifications");
      setVerifications(response.data);
    } catch (error) {
      toast.error("Failed to load verifications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleAction = async (userId: string, action: "APPROVE" | "REJECT") => {
    try {
      setProcessingId(userId);
      await axios.post("/api/admin/verifications", {
        userId,
        action,
      });
      
      toast.success(action === "APPROVE" ? "User Approved" : "User Rejected");
      
      // Remove from list locally
      setVerifications(prev => prev.filter(v => v.user.id !== userId));
      
    } catch (error) {
      toast.error("Action failed");
    } finally {
        setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
       {/* Image Modal */}
       {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setSelectedImage(null)}>
          <img src={selectedImage} alt="ID Card" className="max-h-[90vh] max-w-full rounded-lg shadow-2xl" />
          <button className="absolute top-4 right-4 text-white hover:text-gray-300">
            <X className="h-8 w-8" />
          </button>
        </div>
      )}

      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Pending Verifications</h1>
            <p className="text-sm text-gray-500">Review student ID cards and approve accounts.</p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b bg-gray-50/50">
                <tr className="border-b transition-colors">
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">Student</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">Details</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">ID Proof</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {isLoading ? (
                  <tr><td colSpan={4} className="h-24 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400"/></td></tr>
                ) : verifications.length === 0 ? (
                   <tr><td colSpan={4} className="h-24 text-center text-gray-500">No pending verifications.</td></tr>
                ) : (
                  verifications.map((v) => (
                    <tr key={v.id} className="border-b transition-colors hover:bg-gray-50/50">
                      <td className="p-4 align-middle">
                        <div className="font-medium text-gray-900">{v.user.name}</div>
                        <div className="text-gray-500 text-xs">{v.user.email}</div>
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex flex-col gap-1">
                           <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded w-fit">{v.user.school.name}</span>
                           <span className="text-xs text-gray-500">Year {v.user.year} • ID: {v.studentIdNumber}</span>
                        </div>
                      </td>
                        <Button variant="outline" className="h-8 gap-2" onClick={() => setSelectedImage(v.studentIdFrontUrl)}>
                            <Eye className="h-3 w-3" /> View ID
                        </Button>
                      <td className="p-4 align-middle text-right">
                        <div className="flex justify-end gap-2">
                             <Button 
                                variant="success" 
                                className="h-8 w-8 p-0 bg-green-600 hover:bg-green-700 text-white" 
                                title="Approve"
                                onClick={() => handleAction(v.user.id, "APPROVE")}
                                disabled={!!processingId}
                             >
                                {processingId === v.user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                             </Button>
                             <Button 
                                variant="destructive" 
                                className="h-8 w-8 p-0 bg-red-600 hover:bg-red-700 text-white" 
                                title="Reject"
                                onClick={() => handleAction(v.user.id, "REJECT")}
                                disabled={!!processingId}
                             >
                                <X className="h-4 w-4" />
                             </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
