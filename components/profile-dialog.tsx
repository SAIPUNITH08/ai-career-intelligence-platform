"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Dialog } from "@/components/ui/dialog";

const PHONE_PATTERN = /^[0-9+\-\s()]{7,15}$/;

export function ProfileDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSuccess(false);
    setLoading(true);
    supabase.auth.getUser().then(({ data }) => {
      const meta = data.user?.user_metadata || {};
      setFirstName(meta.first_name || "");
      setLastName(meta.last_name || "");
      setMobileNumber(meta.mobile_number || "");
      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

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
    <Dialog open={open} onClose={onClose} align="left">
      <h2 className="text-lg font-extrabold text-gray-900 mb-5">Edit Profile</h2>

      {loading ? (
        <div className="text-sm text-gray-400 text-center py-8">Loading...</div>
      ) : (
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">First Name</label>
              <input
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-200"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Last Name</label>
              <input
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-200"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Mobile Number</label>
            <input
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-200"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="+91 98765 43210"
              type="tel"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
          )}
          {success && (
            <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              ✅ Profile updated.
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border-[1.5px] border-gray-200 text-gray-700 text-sm font-semibold hover:border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-lg bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
