"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Users } from "lucide-react";
import { format } from "date-fns";

// --- Types ---
interface User {
  id: string;
  name: string;
  email: string;
  year: number;
  createdAt: string;
  school: {
    name: string;
  };
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/admin/users");
      setUsers(response.data);
    } catch (error) {
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Verified Students</h1>
            <p className="text-sm text-gray-500">List of all active and verified students.</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border shadow-sm text-sm font-medium text-gray-700">
             <Users className="h-4 w-4 text-blue-600" />
             {users.length} Total Students
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm text-left">
              <thead className="[&_tr]:border-b bg-gray-50/50">
                <tr className="border-b transition-colors">
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">Student Name</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">Email</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">School</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500">Year</th>
                  <th className="h-12 px-4 align-middle font-medium text-gray-500 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {isLoading ? (
                  <tr><td colSpan={5} className="h-24 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400"/></td></tr>
                ) : users.length === 0 ? (
                   <tr><td colSpan={5} className="h-24 text-center text-gray-500">No verified students found.</td></tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="border-b transition-colors hover:bg-gray-50/50">
                      <td className="p-4 align-middle font-medium text-gray-900">{user.name}</td>
                      <td className="p-4 align-middle text-gray-500">{user.email}</td>
                      <td className="p-4 align-middle">
                         <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-gray-900">
                            {user.school.name}
                         </span>
                      </td>
                      <td className="p-4 align-middle text-gray-500">Year {user.year}</td>
                      <td className="p-4 align-middle text-right text-gray-500">
                        {format(new Date(user.createdAt), "MMM d, yyyy")}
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
