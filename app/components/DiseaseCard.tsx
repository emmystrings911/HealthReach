import Link from "next/link";

interface Props {
  name: string;
  slug: string;
  overview: string;
}

export default function DiseaseCard({
  name,
  slug,
  overview,
}: Props) {
  return (
    <Link href={`/diseases/${slug}`}>
      <div
        className="
        rounded-xl
        bg-white
        p-5
        shadow-sm
        transition
        hover:-translate-y-1
        hover:shadow-lg
        cursor-pointer
        "
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {name}
          </h2>

          <span
            className="
            rounded-full
            bg-blue-100
            px-3
            py-1
            text-xs
            font-medium
            text-blue-700
            "
          >
            Disease
          </span>
        </div>

        <p className="mt-3 text-sm text-gray-600">
          {overview.length > 140
            ? `${overview.substring(0, 140)}...`
            : overview}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            Learn symptoms, treatment and prevention
          </span>

          <span
            className="
            rounded-lg
            bg-blue-600
            px-3
            py-2
            text-sm
            text-white
            "
          >
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
}