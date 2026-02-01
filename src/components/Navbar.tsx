import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GraduationCap, LogIn, Menu, User } from "lucide-react";

export async function Navbar() {
  const session = await getServerSession(authOptions);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900 tracking-tight">
                CampusApp
              </span>
            </Link>
            
            {/* Desktop Navigation Links */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              <Link
                href="/"
                className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Home
              </Link>
              {/* Add more links here as needed, e.g. Courses, Community */}
            </div>
          </div>

          {/* Right Side: Auth & User Menu */}
          <div className="flex items-center gap-4">
            {session?.user ? (
              <Link href="/profile" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-medium text-gray-900">
                    {session.user.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {session.user.role === "ADMIN" ? "Administrator" : "Student"}
                  </span>
                </div>
                <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold border border-blue-200 overflow-hidden">
                   {/* We might need to fetch the image from the session if we add it there, or just rely on the profile page to update it. 
                       For now, use the initial or placeholder. Ideally session update would be good but requires re-login or session update trigger. */}
                  {session.user.name?.charAt(0) || <User className="h-5 w-5" />}
                </div>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-full text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            )}
            
            {/* Mobile menu button placeholder - can be made interactive with client component later */}
            <button className="sm:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
