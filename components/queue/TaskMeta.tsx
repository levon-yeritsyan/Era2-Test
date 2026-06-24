type TaskMetaProps = {
  model: string;
  meta: string;
};

/**
 * Task meta row: an orange model badge followed by secondary meta text.
 *
 * @param model - Generation model name.
 * @param meta - Secondary meta string (time / price / position).
 */
export default function TaskMeta({ model, meta }: TaskMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span className="flex items-center gap-1.5 font-mono text-era-accent-2">
        <span className="h-1.5 w-1.5 rounded-full bg-era-accent" />
        {model}
      </span>
      <span className="text-era-fg-mute">{meta}</span>
    </div>
  );
}
