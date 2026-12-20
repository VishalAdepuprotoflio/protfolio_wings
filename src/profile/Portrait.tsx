import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { useProfileImage } from "./useProfileImage";

type Props = { className?: string; priority?: boolean; caption?: boolean };

/** The portrait, wherever it appears. Without a photo it shows a neutral monogram plate. */
export function Portrait({ className, priority = false, caption = true }: Props) {
  const { src, treatment } = useProfileImage();
  return (
    <figure className={cn("group relative overflow-hidden border border-rule bg-surface", className)}>
      {src ? (
        <img
          src={src}
          alt={`Portrait of ${profile.name}`}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className={cn(
            "h-full w-full object-cover transition-[transform,filter] duration-700 ease-out group-hover:scale-[1.04]",
            treatment === "mono" && "portrait-mono group-hover:contrast-125",
          )}
        />
      ) : (
        <div className="hairline-grid flex h-full w-full items-center justify-center" aria-label={`${profile.name} monogram`}>
          <span className="font-serif text-[clamp(4rem,14vw,11rem)] italic leading-none text-foreground/90">
            {profile.initials}
          </span>
        </div>
      )}
      {caption && (
        <figcaption className="label-mono absolute inset-x-0 bottom-0 flex justify-between gap-2 bg-background/80 px-3 py-2 text-muted-foreground backdrop-blur-sm">
          <span className="truncate">{profile.name}</span>
          <span className="shrink-0">HYD · IN</span>
        </figcaption>
      )}
    </figure>
  );
}
