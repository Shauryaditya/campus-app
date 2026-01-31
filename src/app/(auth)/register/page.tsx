"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";

import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { UploadButton } from "@/lib/uploadthing";

// Temporary minimal UI components (replace with your design system components if available)
const Input = ({ ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50"
    {...props}
  />
);

const Label = ({ children, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block" {...props}>
    {children}
  </label>
);

const Button = ({ children, className, disabled, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-blue-600 text-white hover:bg-blue-700 h-10 px-4 py-2 w-full ${className}`}
    disabled={disabled}
    {...props}
  >
    {children}
  </button>
);

interface School {
  id: string;
  name: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [schools, setSchools] = useState<School[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSchoolsLoading, setIsSchoolsLoading] = useState(true);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      year: 1,
      studentIdNumber: "",
      studentIdFrontUrl: "",
    },
  });

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await axios.get("/api/schools");
        setSchools(response.data);
      } catch (error) {
        toast.error("Failed to load schools");
      } finally {
        setIsSchoolsLoading(false);
      }
    };

    fetchSchools();
  }, []);

  const onSubmit = async (data: RegisterInput) => {
    try {
      setIsLoading(true);
      await axios.post("/api/auth/register", data);
      toast.success("Registration successful! Please login.");
      router.push("/login?registered=true");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join your campus community today
          </p>
        </div>

        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                {...form.register("name")}
                disabled={isLoading}
              />
              {form.formState.errors.name && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="john@school.edu"
                {...form.register("email")}
                disabled={isLoading}
              />
              {form.formState.errors.email && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...form.register("password")}
                disabled={isLoading}
              />
              {form.formState.errors.password && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="school">School</Label>
                <select
                  id="school"
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isLoading || isSchoolsLoading}
                  {...form.register("schoolId")}
                >
                  <option value="">Select School</option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
                {form.formState.errors.schoolId && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.schoolId.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="year">Year</Label>
                <select
                    id="year"
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={isLoading}
                    {...form.register("year", { valueAsNumber: true })}
                >
                    {[1, 2, 3, 4, 5].map((year) => (
                        <option key={year} value={year}>
                            Year {year}
                        </option>
                    ))}
                </select>
                {form.formState.errors.year && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.year.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
                <h3 className="font-medium text-gray-900">Student Verification</h3>
                
                <div>
                    <Label htmlFor="studentIdNumber">Student ID Number</Label>
                    <Input
                        id="studentIdNumber"
                        placeholder="e.g. 2023001"
                        {...form.register("studentIdNumber")}
                        disabled={isLoading}
                    />
                    {form.formState.errors.studentIdNumber && (
                        <p className="text-sm text-red-500 mt-1">{form.formState.errors.studentIdNumber.message}</p>
                    )}
                </div>

                <div>
                    <Label>Student ID Card (Front)</Label>
                    <div className="mt-2 flex items-center justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                        {form.watch("studentIdFrontUrl") ? (
                            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-gray-100">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img 
                                    src={form.watch("studentIdFrontUrl")} 
                                    alt="Student ID Preview" 
                                    className="object-contain w-full h-full"
                                />
                                <button
                                    type="button"
                                    onClick={() => form.setValue("studentIdFrontUrl", "")}
                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full text-xs"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                           <div className="w-full">
                                <UploadButton
                                    endpoint="studentIdUploader"
                                    onClientUploadComplete={(res) => {
                                        if (res?.[0]) {
                                            form.setValue("studentIdFrontUrl", res[0].url);
                                            toast.success("Image uploaded successfully");
                                        }
                                    }}
                                    onUploadError={(error: Error) => {
                                        toast.error(`Error uploading: ${error.message}`);
                                    }}
                                    appearance={{
                                        button: "bg-blue-600 ut-uploading:cursor-not-allowed text-sm px-4 shrink-0",
                                        allowedContent: "text-gray-500 text-xs"
                                    }}
                                />
                           </div>
                        )}
                    </div>
                    {form.formState.errors.studentIdFrontUrl && (
                        <p className="text-sm text-red-500 mt-1">{form.formState.errors.studentIdFrontUrl.message}</p>
                    )}
                </div>
            </div>
          </div>

          <Button disabled={isLoading} type="submit">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
          </Button>
        </form>

        <div className="text-center text-sm">
          <span className="text-gray-500">Already have an account? </span>
          <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-500">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
