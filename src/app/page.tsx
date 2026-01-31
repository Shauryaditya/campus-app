"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, MessageSquare, Heart, GraduationCap, Filter, Plus, LogOut, Shield, Paperclip, FileText, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { UploadButton } from "@/lib/uploadthing";

// --- Types ---
interface Attachment {
  id: string; // or any temp id
  url: string;
  type: "IMAGE" | "PDF";
}

interface Post {
  id: string;
  content: string;
  category: string;
  attachments?: Attachment[]; 
  // Legacy support if needed, but we moving to relation
  createdAt: string;
  author: {
    id: string;
    name: string;
  };
  school: {
    name: string;
  };
  _count: {
    likes: number;
    comments: number;
  };
}

// --- Components ---
const CATEGORIES = ["ALL", "GENERAL", "JOBS", "HOUSING", "RIDES", "TUTORING", "SOCIAL", "SHOPPING"];

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters
  const [activeFilter, setActiveFilter] = useState<"all" | "my-school">("all");
  const [activeCategory, setActiveCategory] = useState("ALL");

  // New Post State
  const [isCreating, setIsCreating] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("GENERAL");
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Auth Check
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.append("filter", activeFilter);
      params.append("category", activeCategory);
      
      const response = await axios.get(`/api/posts?${params.toString()}`);
      setPosts(response.data);
    } catch (error) {
      toast.error("Failed to load feed");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchPosts();
    }
  }, [status, activeFilter, activeCategory]);

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && attachments.length === 0) return;
    
    try {
      setIsCreating(true);
      await axios.post("/api/posts", {
        content: newPostContent,
        category: newPostCategory,
        attachments: attachments.map(a => ({ url: a.url, type: a.type })),
      });
      
      toast.success("Post created!");
      setNewPostContent("");
      setNewPostCategory("GENERAL");
      setAttachments([]);
      fetchPosts(); // Refresh feed
    } catch (error) {
      toast.error("Failed to create post");
    } finally {
      setIsCreating(false);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  if (status === "loading") {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-4 gap-6 p-6">
        
        {/* LEFT SIDEBAR - FILTERS */}
        <div className="hidden md:block col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-4 sticky top-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4" /> Filters
            </h3>
            
            <div className="space-y-2 mb-6">
              <button
                onClick={() => setActiveFilter("all")}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeFilter === "all" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}
              >
                All Schools
              </button>
              <button
                 onClick={() => setActiveFilter("my-school")}
                 className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeFilter === "my-school" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}
              >
                My School
              </button>
            </div>

            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Categories</h4>
             <div className="space-y-1">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors ${activeCategory === cat ? "bg-gray-100 text-gray-900 font-medium" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}
                >
                  {cat === "ALL" ? "All Categories" : cat.charAt(0) + cat.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MAIN FEED */}
        <div className="col-span-1 md:col-span-2 space-y-6">
          
          {/* Create Post Widget */}
          <div className="bg-white rounded-xl shadow-sm p-4">
             <div className="flex gap-4">
                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold shrink-0">
                  {session.user?.name?.charAt(0) || "U"}
                </div>
                <div className="flex-1 space-y-3">
                  <textarea
                    placeholder="What are you looking for?"
                    className="w-full resize-none border-none bg-transparent p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 text-base"
                    rows={2}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                  />

                  {/* Attachment Preview */}
                  {attachments.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-2">
                        {attachments.map((att, idx) => (
                           <div key={idx} className="relative group aspect-square bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-center overflow-hidden">
                                {att.type === "IMAGE" ? (
                                     <img src={att.url} alt="Attachment" className="h-full w-full object-cover" />
                                ) : (
                                     <div className="flex flex-col items-center">
                                        <FileText className="h-6 w-6 text-red-500" />
                                        <span className="text-[10px] text-gray-500 mt-1 truncate max-w-[80px]">PDF</span>
                                     </div>
                                )}
                                <button 
                                  onClick={() => removeAttachment(idx)}
                                  className="absolute top-1 right-1 bg-white/80 hover:bg-red-50 text-gray-500 hover:text-red-500 rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                   <X className="h-3 w-3" />
                                </button>
                           </div>
                        ))}
                    </div>
                  )}
                  
                  {newPostContent || attachments.length > 0 ? (
                     <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-2">
                        <div className="flex items-center gap-2">
                            <select 
                              className="text-xs border-none bg-gray-50 rounded-full px-3 py-1 text-gray-600 focus:ring-0 cursor-pointer hover:bg-gray-100"
                              value={newPostCategory}
                              onChange={(e) => setNewPostCategory(e.target.value)}
                            >
                              {CATEGORIES.filter(c => c !== "ALL").map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                            
                            <div className="relative">
                               <UploadButton
                                 endpoint="postAttachment"
                                 onClientUploadComplete={(res) => {
                                   if (res) {
                                      const newAttachments: Attachment[] = res.map(file => ({
                                         id: Math.random().toString(), // temp id
                                         url: file.url,
                                         type: file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "IMAGE"
                                      }));
                                      setAttachments(prev => [...prev, ...newAttachments]);
                                      toast.success("File(s) attached");
                                   }
                                 }}
                                 onUploadError={(error: Error) => {
                                   toast.error(`Error: ${error.message}`);
                                 }}
                                 appearance={{
                                    button: "bg-gray-100 text-gray-500 hover:bg-gray-200 px-3 py-1 rounded-full h-8 text-xs font-medium w-auto",
                                    allowedContent: "hidden"
                                 }}
                                 content={{
                                    button: ({ ready }) => ready ? <div className="flex items-center gap-1"><Paperclip className="h-3 w-3" /> Attach</div> : "..."
                                 }}
                               />
                            </div>
                        </div>

                        <button 
                          onClick={handleCreatePost}
                          disabled={isCreating}
                          className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                          {isCreating ? "Posting..." : "Post"}
                        </button>
                     </div>
                  ) : null}
                </div>
             </div>
          </div>

          {/* Posts List */}
          <div className="space-y-4">
            {isLoading ? (
               <div className="text-center py-10">
                 <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-300" />
               </div>
            ) : posts.length === 0 ? (
               <div className="text-center py-10 bg-white rounded-xl shadow-sm">
                  <p className="text-gray-500">No posts found. Be the first to post!</p>
               </div>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-semibold text-sm">
                        {post.author.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                           <h4 className="font-semibold text-gray-900 text-sm">{post.author.name}</h4>
                           <span className="text-xs text-gray-500">• {formatDistanceToNow(new Date(post.createdAt))} ago</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                           <GraduationCap className="h-3 w-3" />
                           {post.school.name}
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-medium border border-gray-200 uppercase tracking-wide">
                      {post.category}
                    </span>
                  </div>

                  {/* Content */}
                  <p className="text-gray-800 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
                    {post.content}
                  </p>

                  {/* Attachment Display Grid */}
                  {post.attachments && post.attachments.length > 0 && (
                     <div className="mb-4 space-y-2">
                        {/* Image Grid */}
                        <div className={`grid gap-1 rounded-lg overflow-hidden border border-gray-100
                            ${post.attachments.filter(a => a.type === "IMAGE").length === 1 ? "grid-cols-1" : 
                              post.attachments.filter(a => a.type === "IMAGE").length === 2 ? "grid-cols-2" : 
                              "grid-cols-2"}`}>
                            {post.attachments.filter(a => a.type === "IMAGE").map((att, i) => (
                                <img 
                                    key={i} 
                                    src={att.url} 
                                    alt="Post attachment" 
                                    className={`object-cover w-full h-full ${post.attachments?.filter(a => a.type === "IMAGE").length === 1 ? "max-h-96" : "aspect-square"}`}
                                />
                            ))}
                        </div>

                        {/* PDF List */}
                        {post.attachments.filter(a => a.type === "PDF").map((att, i) => (
                           <a 
                             key={i}
                             href={att.url} 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="flex items-center gap-3 p-3 bg-red-50 border border-red-100 rounded-lg hover:bg-red-100 transition-colors group"
                           >
                              <div className="h-10 w-10 bg-white rounded-md flex items-center justify-center flex-shrink-0 text-red-500 shadow-sm">
                                 <FileText className="h-6 w-6" />
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-sm font-medium text-gray-900 group-hover:text-red-700 truncate">
                                    View PDF Attachment
                                 </p>
                              </div>
                           </a>
                        ))}
                     </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-6 border-t border-gray-50 pt-3">
                    <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors group">
                       <Heart className="h-4 w-4 group-hover:scale-110 transition-transform" />
                       <span className="text-xs font-medium">{post._count.likes}</span>
                    </button>
                    <button className="flex items-center gap-2 text-gray-500 hover:text-blue-500 transition-colors group">
                       <MessageSquare className="h-4 w-4 group-hover:scale-110 transition-transform" />
                       <span className="text-xs font-medium">{post._count.comments} Comments</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR - INFO */}
        <div className="hidden md:block col-span-1">
           <div className="bg-white rounded-xl shadow-sm p-4 sticky top-6 text-sm text-gray-500">
              <p>Welcome to Campus App! Connect with students from your school and others.</p>
              
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                <div className="flex justify-between items-center">
                   <span className="font-semibold text-gray-900">My Status</span>
                   <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">
                      {session.user.role === "ADMIN" ? "Admin" : "Student"}
                   </span>
                </div>
                
                {session.user.role === "ADMIN" && (
                  <button
                    onClick={() => router.push("/admin")}
                    className="flex items-center gap-2 text-gray-900 hover:text-blue-600 transition-colors w-full p-2 rounded-md hover:bg-gray-50 text-left font-medium"
                  >
                    <Shield className="h-4 w-4" />
                    Admin Dashboard
                  </button>
                )}

                <button
                  onClick={() => signOut()}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700 transition-colors w-full p-2 rounded-md hover:bg-red-50 text-left font-medium"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
           </div>
        </div>
      
      </div>
    </div>
  );
}
