"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, User, Mail, School, BookOpen, Edit2, Save, X, Plus } from "lucide-react";
import { UploadButton } from "@/lib/uploadthing";
import { toast } from "sonner";
import axios from "axios";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  school: { name: string };
  bio: string | null;
  skills: string[];
  image: string | null;
  _count: { posts: number };
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Form State
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchProfile();
    }
  }, [status, router]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/profile");
      setProfile(res.data);
      setBio(res.data.bio || "");
      setSkills(res.data.skills || []);
    } catch (error) {
      toast.error("Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await axios.patch("/api/profile", {
        bio,
        skills,
      });
      toast.success("Profile updated");
      setIsEditing(false);
      fetchProfile(); // Refresh
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleImageUpload = async (url: string) => {
    try {
      await axios.patch("/api/profile", { image: url });
      toast.success("Profile picture updated");
      fetchProfile();
    } catch (error) {
      toast.error("Failed to update profile picture");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
          <div className="relative h-32 bg-gradient-to-r from-blue-600 to-indigo-600">
             {/* Edit Button (Top Right) */}
             {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm transition-colors flex items-center gap-2"
                >
                  <Edit2 className="h-4 w-4" /> Edit Profile
                </button>
             ) : (
                <div className="absolute top-4 right-4 flex gap-2">
                   <button 
                      onClick={() => {
                        setIsEditing(false);
                        // Reset fields
                        setBio(profile.bio || "");
                        setSkills(profile.skills || []);
                      }}
                      className="bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm transition-colors flex items-center gap-2"
                    >
                      <X className="h-4 w-4" /> Cancel
                    </button>
                    <button 
                      onClick={handleUpdateProfile}
                      className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-full text-sm font-medium shadow-sm transition-colors flex items-center gap-2 border border-transparent"
                    >
                      <Save className="h-4 w-4" /> Save Changes
                    </button>
                </div>
             )}
          </div>
          
          <div className="px-8 pb-8">
            <div className="relative flex items-end -mt-12 mb-6">
              <div className="relative group">
                <div className="h-24 w-24 rounded-full bg-white p-1 shadow-md">
                   {profile.image ? (
                     <img 
                       src={profile.image} 
                       alt={profile.name} 
                       className="h-full w-full rounded-full object-cover" 
                     />
                   ) : (
                     <div className="h-full w-full rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold">
                       {profile.name.charAt(0)}
                     </div>
                   )}
                </div>
                
                {/* Upload Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 right-0">
                       <UploadButton
                          endpoint="profilePicture"
                          onClientUploadComplete={(res) => {
                             if (res?.[0]) {
                                handleImageUpload(res[0].url);
                             }
                          }}
                          onUploadError={(error: Error) => {
                             toast.error(`Upload error: ${error.message}`);
                          }}
                          appearance={{
                             button: "rounded-full w-8 h-8 p-0 bg-blue-600 text-white hover:bg-blue-700",
                             allowedContent: "hidden"
                          }}
                          content={{
                             button: ({ ready }) => ready ? <Edit2 className="h-3 w-3" /> : "..."
                          }}
                       />
                    </div>
                </div>
              </div>

              <div className="ml-6 mb-1">
                 <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                 <p className="text-gray-500 text-sm flex items-center gap-2">
                    {profile.role === "ADMIN" ? "Administrator" : "Student"} at {profile.school.name}
                 </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Left Column: Info */}
              <div className="space-y-6">
                 <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Contact</h3>
                    <div className="flex items-center gap-2 text-gray-700">
                       <Mail className="h-4 w-4 text-gray-400" />
                       <span className="text-sm">{profile.email}</span>
                    </div>
                 </div>

                 <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">School</h3>
                    <div className="flex items-center gap-2 text-gray-700">
                       <School className="h-4 w-4 text-gray-400" />
                       <span className="text-sm">{profile.school.name}</span>
                    </div>
                 </div>

                 <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Contributions</h3>
                    <div className="flex items-center gap-2 text-gray-700">
                       <BookOpen className="h-4 w-4 text-gray-400" />
                       <span className="text-sm">{profile._count.posts} Posts</span>
                    </div>
                 </div>
              </div>

              {/* Middle/Right Column: Bio & Skills */}
              <div className="md:col-span-2 space-y-8">
                
                {/* About Section */}
                <div>
                   <h3 className="text-lg font-semibold text-gray-900 mb-3">About Me</h3>
                   {isEditing ? (
                      <textarea
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                        rows={4}
                        placeholder="Tell us about yourself..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      />
                   ) : (
                      <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                        {profile.bio || "No bio added yet."}
                      </p>
                   )}
                </div>

                {/* Skills Section */}
                <div>
                   <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills</h3>
                   
                   <div className="flex flex-wrap gap-2">
                      {isEditing ? (
                         <>
                           {skills.map((skill, idx) => (
                             <div key={idx} className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-100">
                                <span>{skill}</span>
                                <button onClick={() => removeSkill(skill)} className="hover:text-red-500">
                                   <X className="h-3 w-3" />
                                </button>
                             </div>
                           ))}
                           
                           {/* Add New Skill Input */}
                           <div className="flex items-center gap-2 relative">
                              <input 
                                type="text"
                                className="rounded-full border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm py-1 px-3 w-32"
                                placeholder="Add skill..."
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleAddSkill();
                                  }
                                }}
                              />
                              <button 
                                onClick={handleAddSkill}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full p-1"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                           </div>
                         </>
                      ) : (
                         skills.length > 0 ? (
                           skills.map((skill, idx) => (
                             <span key={idx} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                               {skill}
                             </span>
                           ))
                         ) : (
                           <span className="text-gray-400 italic text-sm">No skills added yet.</span>
                         )
                      )}
                   </div>
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
