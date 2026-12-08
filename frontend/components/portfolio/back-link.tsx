import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";

/**
 * The case study's way back to the case studies: the one arrow on the site
 * (asked for). It always links to this story's card on the home page, never a
 * history step, so the image shrinks back into its own card.
 */
export function BackLink({
  storyId,
  label,
}: {
  storyId: string;
  label: string;
}) {
  return (
    <Link
      href={{ pathname: "/", hash: `case-${storyId}` }}
      className="back-link"
    >
      <ArrowLeft aria-hidden="true" className="back-link-icon" />
      {label}
    </Link>
  );
}
