
import { FiClock, FiMapPin } from "react-icons/fi";

export default function ProfileDetails({ profile }) {
  const bio = profile.bio || profile.aboutYou || "";

  const joinedDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <section className="mt-6 px-4 sm:px-8">
      {bio && (
        <p className="max-w-2xl whitespace-pre-line text-sm leading-7 text-gray-600">
          {bio}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
        {profile.location && (
          <span className="flex items-center gap-2">
            <FiMapPin size={15} />
            {profile.location}
          </span>
        )}

        {joinedDate && (
          <span className="flex items-center gap-2">
            <FiClock size={15} />
            Joined {joinedDate}
          </span>
        )}
      </div>
    </section>
  );
}
