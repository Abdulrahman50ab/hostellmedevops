import Link from "next/link";
import { MapPinIcon, StarIcon } from "@/components/icons";
import { amenityKey, amenityList, genderClass, genderLabel, type HostelCardData } from "@/lib/listingView";

export function HostelCard({ hostel, layout = "vertical" }: { hostel: HostelCardData; layout?: "vertical" | "horizontal" }) {
  const amenities = amenityList(hostel.amenities);
  const gender = genderLabel(hostel.gender_policy);
  const rating = Number(hostel.rating || 0);
  const reviews = Number(hostel.review_count || 0);
  const horizontal = layout === "horizontal";
  const location = hostel.address || `${hostel.area}, Lahore`;

  return (
    <Link href={`/hostel/${hostel.id}`}>
      <div className={`card-elevated bg-white rounded-xl overflow-hidden group hover:shadow-lg transition-shadow duration-300 ${horizontal ? "h-fit flex" : ""}`}>
        <div className={`relative overflow-hidden ${horizontal ? "w-40 md:w-48 self-stretch flex-shrink-0" : "h-48"}`}>
          <img
            src="/hero-hostel.jpg"
            alt={hostel.title}
            className="block w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {horizontal ? null : (
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md flex items-center space-x-1">
              <StarIcon className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="text-sm font-medium">{reviews > 0 ? rating.toFixed(1) : "No ratings yet"}</span>
            </div>
          )}
          {hostel.featured ? (
            <div className="absolute top-3 left-3">
              <span className="featured-badge relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-sm font-medium whitespace-nowrap bg-orange-100 text-orange-700 ring-1 ring-orange-300">
                Featured
              </span>
            </div>
          ) : (
            <div className="absolute top-3 left-3">
              <span className="premium-badge relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-sm font-medium whitespace-nowrap bg-purple-100 text-purple-800 ring-1 ring-purple-300">
                Premium
              </span>
            </div>
          )}
        </div>
        <div className={`p-4 md:p-6 ${horizontal ? "flex-1 min-w-0 flex flex-col justify-between" : ""}`}>
          <div className={horizontal ? "flex-1" : ""}>
            {horizontal ? (
              <div className="static pb-2 top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md flex items-center space-x-1">
                <StarIcon className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm font-medium">{reviews > 0 ? rating.toFixed(1) : "No ratings yet"}</span>
              </div>
            ) : null}
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">{hostel.title}</h3>
              <span className={`px-2 py-1 rounded-md text-xs font-medium capitalize ${genderClass(hostel.gender_policy)}`}>{gender}</span>
            </div>
            <div className="flex items-center text-gray-600 mb-2 min-w-0">
              <MapPinIcon className="w-4 h-4 mr-1" />
              <span className="text-sm truncate">{location}</span>
            </div>
            <div className="text-xs text-gray-500 mb-1 capitalize">Type: {hostel.category}</div>
            {horizontal ? null : (
              <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[2.5rem] overflow-hidden">{hostel.description}</p>
            )}
            {horizontal ? null : (
              <div className="flex items-center gap-3 mb-4 md:hidden">
                {amenities.slice(0, 2).map((item) => (
                  <div key={item} className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <span className="capitalize">{amenityKey(item)}</span>
                  </div>
                ))}
                {amenities.length > 2 ? <span className="text-xs text-gray-500">{amenities.length - 2}+</span> : null}
                {amenities.length < 1 ? <span className="text-xs text-gray-500">No amenities</span> : null}
              </div>
            )}
            <div className="hidden md:flex md:flex-wrap items-center gap-3 mb-4">
              {amenities.slice(0, 3).map((item) => (
                <div key={item} className="inline-flex items-center gap-1 text-xs text-gray-500">
                  <span className="capitalize">{amenityKey(item)}</span>
                </div>
              ))}
              {amenities.length > 3 ? <span className="text-xs text-gray-500">+{amenities.length - 3} more</span> : null}
              {amenities.length < 1 ? <span className="text-xs text-gray-500">No amenities mentioned</span> : null}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline space-x-1">
                <span className="text-xl font-bold text-primary">Rs {Number(hostel.rent).toLocaleString()}</span>
                <span className="text-sm text-gray-500">/month</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
