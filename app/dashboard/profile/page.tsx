
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiFileText,
  FiImage,
  FiShield,
  FiSave,
  FiArrowLeft,
} from "react-icons/fi";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  accountType?: string | null;
};

type ProfileFormProps = {
  user: ProfileUser;
  roleLabel: string;
  refreshSession: () => Promise<unknown>;
};

function ProfileForm({
  user,
  roleLabel,
  refreshSession,
}: ProfileFormProps) {
  const router = useRouter();

  // Initialize name and image directly from the session.
  const [name, setName] = useState(user.name || "");
  const [imageUrl, setImageUrl] = useState(user.image || "");

  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [bio, setBio] = useState("");

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Fetch additional profile information from MongoDB.
  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load profile."
          );
        }

        if (!cancelled) {
          setPhone(data.phone || "");
          setArea(data.area || "");
          setBio(data.bio || "");
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to load profile."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  // Validate ImgBB image URL.
  const validateImageUrl = (value: string) => {
    if (!value.trim()) return true;

    try {
      const url = new URL(value.trim());
      return url.protocol === "https:";
    } catch {
      return false;
    }
  };

  // Save profile information.
  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    if (name.trim().length > 80) {
      toast.error("Name must be 80 characters or less.");
      return;
    }

    if (!validateImageUrl(imageUrl)) {
      toast.error("Please enter a valid HTTPS image URL.");
      return;
    }

    setSaving(true);

    try {
      // Step 1: Update Better Auth user information.
      const { error: updateError } =
        await authClient.updateUser({
          name: name.trim(),
          image: imageUrl.trim(),
        });

      if (updateError) {
        throw new Error(
          updateError.message || "Failed to update account."
        );
      }

      // Step 2: Update the existing users collection.
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          image: imageUrl.trim(),
          phone,
          area,
          bio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save profile."
        );
      }

      // Step 3: Refresh session and dashboard.
      await refreshSession();
      router.refresh();

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Page Heading */}
      <div>
        <Link
          href="/dashboard"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#806047] hover:text-[#302820]"
        >
          <FiArrowLeft />
          Back to Dashboard
        </Link>

        <h1 className="text-2xl font-bold text-[#302820] md:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-[#806047]">
          Manage your personal information and profile photo.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Photo */}
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-6">
          <h2 className="font-bold text-[#302820]">
            Profile Photo
          </h2>

          <p className="mt-1 text-sm text-[#806047]">
            Paste the direct image link copied from ImgBB.
          </p>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#FFF3CC] bg-[#FFF8EC]">
              {imageUrl.trim() && !imageError ? (
                <img
                  key={imageUrl}
                  src={imageUrl}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                  onError={() => setImageError(true)}
                  onLoad={() => setImageError(false)}
                />
              ) : (
                <FiUser className="text-5xl text-[#98745B]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <label
                htmlFor="imageUrl"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiImage className="text-[#98745B]" />
                ImgBB Image URL
              </label>

              <input
                id="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(event) => {
                  setImageUrl(event.target.value);
                  setImageError(false);
                }}
                placeholder="https://i.ibb.co/..."
                className="input w-full border-[#E9DDCC] bg-[#FFFCF6] text-[#302820] focus:border-[#FFC928] focus:outline-none"
              />

              <p className="mt-2 text-xs text-[#98745B]">
                Example: https://i.ibb.co/your-image.jpg
              </p>

              {imageError && imageUrl.trim() && (
                <p className="mt-2 text-xs text-red-600">
                  Unable to display this image. Check that you
                  pasted the direct image URL.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-6">
          <h2 className="font-bold text-[#302820]">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-[#806047]">
            Update your account details and contact information.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiUser className="text-[#98745B]" />
                Full Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
                maxLength={80}
                required
                className="input w-full border-[#E9DDCC] bg-[#FFFCF6] text-[#302820] focus:border-[#FFC928] focus:outline-none"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiMail className="text-[#98745B]" />
                Email Address
                <span className="text-xs font-normal text-[#98745B]">
                  (Read only)
                </span>
              </label>

              <input
                id="email"
                type="email"
                value={user.email}
                readOnly
                className="input w-full cursor-not-allowed border-[#E9DDCC] bg-[#F5F1EB] text-[#806047]"
              />
            </div>

            {/* Role */}
            <div>
              <label
                htmlFor="role"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiShield className="text-[#98745B]" />
                Account Role
                <span className="text-xs font-normal text-[#98745B]">
                  (Read only)
                </span>
              </label>

              <input
                id="role"
                type="text"
                value={roleLabel}
                readOnly
                className="input w-full cursor-not-allowed border-[#E9DDCC] bg-[#F5F1EB] text-[#806047]"
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiPhone className="text-[#98745B]" />
                Phone Number
              </label>

              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Enter your phone number"
                maxLength={30}
                className="input w-full border-[#E9DDCC] bg-[#FFFCF6] text-[#302820] focus:border-[#FFC928] focus:outline-none"
              />
            </div>

            {/* Area */}
            <div className="md:col-span-2">
              <label
                htmlFor="area"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiMapPin className="text-[#98745B]" />
                Area / Location
              </label>

              <input
                id="area"
                type="text"
                value={area}
                onChange={(event) => setArea(event.target.value)}
                placeholder="e.g. Mirpur, Dhaka"
                maxLength={100}
                className="input w-full border-[#E9DDCC] bg-[#FFFCF6] text-[#302820] focus:border-[#FFC928] focus:outline-none"
              />
            </div>

            {/* Bio */}
            <div className="md:col-span-2">
              <label
                htmlFor="bio"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#302820]"
              >
                <FiFileText className="text-[#98745B]" />
                Bio
              </label>

              <textarea
                id="bio"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Write a little about yourself..."
                rows={4}
                maxLength={500}
                className="textarea w-full border-[#E9DDCC] bg-[#FFFCF6] text-[#302820] focus:border-[#FFC928] focus:outline-none"
              />

              <p className="mt-1 text-right text-xs text-[#98745B]">
                {bio.length}/500 characters
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="btn border border-[#E9DDCC] bg-white text-[#806047] hover:bg-[#FFF8EC]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="btn flex items-center gap-2 border-none bg-[#FFC928] px-7 text-[#302820] hover:bg-[#f0b900] disabled:opacity-60"
          >
            {saving ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Saving...
              </>
            ) : (
              <>
                <FiSave />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const {
    data: session,
    isPending,
    refetch,
  } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <FiShield className="mb-4 text-5xl text-[#98745B]" />

        <h2 className="text-xl font-bold text-[#302820]">
          Please Sign In
        </h2>

        <p className="mt-2 text-sm text-[#806047]">
          Sign in to manage your profile.
        </p>

        <Link
          href="/sign-in"
          className="btn mt-5 border-none bg-[#FFC928] text-[#302820]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const user = session.user as ProfileUser;

  const roleLabel =
    user.role === "admin"
      ? "Admin"
      : user.accountType === "technician"
        ? "Technician"
        : "Customer";

  return (
    <ProfileForm
      key={user.id}
      user={user}
      roleLabel={roleLabel}
      refreshSession={() => refetch()}
    />
  );
}
