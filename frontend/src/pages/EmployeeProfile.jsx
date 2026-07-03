import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import LoadingSpinner from "../components/LoadingSpinner";
import { getMyProfile } from "../api/employees";

export default function EmployeeProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyProfile()
      .then(setProfile)
      .catch(() => setError("Could not load your profile."));
  }, []);

  if (!profile && !error) {
    return (
      <Layout>
        <LoadingSpinner label="Loading profile…" />
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="mb-6 text-2xl font-semibold">My Profile</h1>

      {error && <p className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{error}</p>}

      {profile && (
        <div className="max-w-lg rounded-xl2 border border-mist bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lagoon/10 font-display text-xl font-semibold text-lagoon">
              {profile.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <p className="font-display text-lg font-semibold">{profile.name}</p>
              <p className="text-sm capitalize text-slate/60">{profile.role}</p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate/50">Email</dt>
              <dd className="font-medium">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-slate/50">Department</dt>
              <dd className="font-medium">{profile.department}</dd>
            </div>
            <div>
              <dt className="text-slate/50">Annual Leave Balance</dt>
              <dd className="font-medium">{profile.leave_balance} days</dd>
            </div>
            <div>
              <dt className="text-slate/50">Member Since</dt>
              <dd className="font-medium">{new Date(profile.created_at).toLocaleDateString()}</dd>
            </div>
          </dl>
        </div>
      )}
    </Layout>
  );
}
