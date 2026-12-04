"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";
import { updateProfile, uploadProfileImage } from "@/lib/profile-api";

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "U";
}

function getRoleLabel(role?: string) {
  if (role === "admin") return "Admin";
  if (role === "technician") return "Technician";
  return "Customer";
}

export default function UpdateProfilePage() {
  const user = useDashboardUser();
  const router = useRouter();
  const { refetch } = useSession();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [area, setArea] = useState(user.area ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const finalName = name.trim();
    if (!finalName) {
      toast.add({ title: "Name is required", description: "Enter your name before saving.", type: "error" });
      return;
    }

    setIsSaving(true);
    try {
      const profileImage = selectedImage ? await uploadProfileImage(selectedImage) : image;
      const updatedProfile = await updateProfile({
        email: user.email,
        name: finalName,
        phone: phone.trim(),
        area: area.trim(),
        bio: bio.trim(),
        image: profileImage,
      });

      setName(updatedProfile.name);
      setPhone(updatedProfile.phone ?? "");
      setArea(updatedProfile.area ?? "");
      setBio(updatedProfile.bio ?? "");
      setImage(updatedProfile.image ?? "");
      setSelectedImage(null);
      await refetch();
      router.refresh();
      toast.add({ title: "Profile updated", description: "Your profile details have been saved.", type: "success" });
    } catch (error) {
      toast.add({ title: "Unable to update profile", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Account settings</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Update Profile</h1>
          <p className="mt-2 text-slate-600">Keep your contact details and profile photo up to date.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-col items-start gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <Avatar size="lg" className="size-16">
              <AvatarImage src={image || undefined} alt={name || "Profile photo"} />
              <AvatarFallback>{getInitial(name)}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <label htmlFor="profile-image" className="block text-sm font-semibold text-slate-800">Profile Photo</label>
              <Input
                id="profile-image"
                type="file"
                accept="image/*"
                className="max-w-sm"
                onChange={(event) => setSelectedImage(event.currentTarget.files?.[0] ?? null)}
              />
              <p className="text-xs text-slate-500">Choose an image file to upload through ImgBB.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label htmlFor="profile-name" className="text-sm font-medium text-slate-700">Name
              <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5" required />
            </label>
            <label htmlFor="profile-email" className="text-sm font-medium text-slate-700">Email
              <Input id="profile-email" value={user.email} className="mt-1.5" readOnly />
            </label>
            <label htmlFor="profile-role" className="text-sm font-medium text-slate-700">Role
              <Input id="profile-role" value={getRoleLabel(user.role)} className="mt-1.5" readOnly />
            </label>
            <label htmlFor="profile-phone" className="text-sm font-medium text-slate-700">Phone
              <Input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1.5" />
            </label>
            <label htmlFor="profile-area" className="text-sm font-medium text-slate-700 sm:col-span-2">Area
              <Input id="profile-area" value={area} onChange={(event) => setArea(event.target.value)} className="mt-1.5" placeholder="e.g. Mirpur, Dhaka" />
            </label>
            <label htmlFor="profile-bio" className="text-sm font-medium text-slate-700 sm:col-span-2">Bio
              <Textarea id="profile-bio" value={bio} onChange={(event) => setBio(event.target.value)} className="mt-1.5 min-h-28" />
            </label>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <Button type="submit" disabled={isSaving} className="min-w-36 bg-teal-800 hover:bg-teal-700">
              {isSaving ? "Saving profile..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
