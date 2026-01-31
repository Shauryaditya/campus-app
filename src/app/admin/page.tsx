import { prisma } from "@/lib/prisma";
import { GraduationCap, Users } from "lucide-react";

async function getStats() {
  const schoolCount = await prisma.school.count();
  const userCount = await prisma.user.count();

  return { schoolCount, userCount };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-2">Overview of your campus application.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Stat Card: Schools */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Schools</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.schoolCount}</h3>
            </div>
          </div>
        </div>

        {/* Stat Card: Users */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-green-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <h3 className="text-2xl font-bold text-gray-900">{stats.userCount}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
