"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const PHONE_PATTERN = /^[0-9+\-\s()]{7,15}$/;

export default function ProfilePage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const meta = data.user?.user_metadata || {};
      setEmail(data.user?.email || "");
      setFirstName(meta.first_name || "");
      setLastName(meta.last_name || "");
      setMobileNumber(meta.mobile_number || "");
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedPhone = mobileNumber.trim();

    if (!trimmedFirst) return setError("First name is required.");
    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      return setError("Enter a valid mobile number.");
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({
      data: {
        first_name: trimmedFirst,
        last_name: trimmedLast,
        mobile_number: trimmedPhone,
        // keep display_name in sync for any older code paths that still read it
        display_name: [trimmedFirst, trimmedLast].filter(Boolean).join(" "),
      },
    });
    setSaving(false);

    if (error) return setError(error.message);
    setSuccess(true);
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-50">👤 Edit Profile</h1>
      <p className="text-gray-500 mt-1">Update your name and contact details.</p>

      <Card className="mt-6 max-w-xl">
        {loading ? (
          <div className="text-sm text-gray-400 text-center py-10">Loading...</div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input value={email} disabled className="opacity-60 cursor-not-allowed" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" />
              </div>
              <div>
                <Label>Last Name</Label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" />
              </div>
            </div>

            <div>
              <Label>Mobile Number</Label>
              <Input
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+91 98765 43210"
                type="tel"
              />
            </div>

            {error && (
              <div className="text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">
                {error}
              </div>
            )}
            {success && (
              <div className="text-sm rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-2">
                ✅ Profile updated.
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <Button type="button" variant="secondary" onClick={() => router.push("/home")}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}