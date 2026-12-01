import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Grid3x3,
  Rows3,
  LayoutList,
  ListOrdered,
  PanelTop,
  Image as ImageIcon,
  Link2,
  MonitorPlay,
  Type as TypeIcon,
  Video as VideoIcon,
} from "lucide-react";
import {
  type Block,
  type BlockType,
  BLOCK_TYPE_LABELS,
  createBlock,
} from "@/components/case-study/blocks/blockTypes";
import { BlockRenderer } from "@/components/case-study/blocks/BlockRenderer";
import { cn } from "@/lib/utils";

type PaletteColor = "lavender" | "mint" | "peach" | "sky" | "pink" | "yellow";

// Keep this list intentionally small - Section Header, Callout, Numbered
// Cards, and Insight Cards still render fine (existing projects that already
// use them keep working via BlockRenderer/blockTypes), they're just not
// offered for new blocks here to keep the picker focused.
const BLOCK_PICKER: Array<{ type: BlockType; icon: React.ReactNode; color: PaletteColor }> = [
  // Page-template blocks first: these build the numbered case-study layout.
  { type: "case_abstract", icon: <Rows3 size={20} />, color: "lavender" },
  { type: "case_section", icon: <LayoutList size={20} />, color: "peach" },
  { type: "case_steps", icon: <ListOrdered size={20} />, color: "mint" },
  { type: "case_screens", icon: <PanelTop size={20} />, color: "sky" },
  { type: "image", icon: <ImageIcon size={20} />, color: "lavender" },
  { type: "text", icon: <TypeIcon size={20} />, color: "sky" },
  { type: "photo_grid", icon: <Grid3x3 size={20} />, color: "mint" },
  { type: "video", icon: <VideoIcon size={20} />, color: "pink" },
  { type: "embed", icon: <Link2 size={20} />, color: "peach" },
  { type: "prototype", icon: <MonitorPlay size={20} />, color: "yellow" },
];

function AddBlockTile({
  icon,
  label,
  color,
  size = "sm",
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  color: PaletteColor;
  size?: "sm" | "lg";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-xl p-3 text-center transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full text-foreground",
          size === "lg" ? "h-14 w-14" : "h-11 w-11",
        )}
        style={{ backgroundColor: `var(--palette-${color})` }}
      >
        {icon}
      </span>
      <span className={cn("font-medium text-foreground", size === "lg" ? "text-sm" : "text-xs")}>
        {label}
      </span>
    </button>
  );
}

function SortableBlock({
  block,
  onChange,
  onUpload,
  onDelete,
}: {
  block: Block;
  onChange: (content: Record<string, unknown>) => void;
  onUpload: (file: File, onUrl: (url: string) => void) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(isDragging && "z-10 opacity-70")}
    >
      <BlockRenderer
        block={block}
        editable
        onChange={onChange}
        onUpload={onUpload}
        onDelete={onDelete}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

export function BlockCanvasEditor({
  blocks,
  onChange,
  onUpload,
}: {
  blocks: Block[];
  onChange: (blocks: Block[]) => void;
  onUpload: (file: File, onUrl: (url: string) => void) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function addBlock(type: BlockType) {
    onChange([...blocks, createBlock(type)]);
  }

  function updateBlock(index: number, content: Record<string, unknown>) {
    const next = [...blocks];
    next[index] = { ...next[index], content };
    onChange(next);
  }

  function deleteBlock(index: number) {
    onChange(blocks.filter((_, i) => i !== index));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onChange(arrayMove(blocks, oldIndex, newIndex));
  }

  return (
    <div className="space-y-5">
      {blocks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-12 text-center">
          <p className="text-base font-medium text-foreground">Start building your project:</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Start with Section blocks (Overview, The problem...) and add Steps and Screens where
            they fit.
          </p>
          <div className="mx-auto mt-6 grid max-w-xl grid-cols-3 gap-1 sm:grid-cols-6">
            {BLOCK_PICKER.map((b) => (
              <AddBlockTile
                key={b.type}
                icon={b.icon}
                label={BLOCK_TYPE_LABELS[b.type]}
                color={b.color}
                size="lg"
                onClick={() => addBlock(b.type)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-muted/20 p-3">
          <p className="mb-1 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Add content
          </p>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
            {BLOCK_PICKER.map((b) => (
              <AddBlockTile
                key={b.type}
                icon={b.icon}
                label={BLOCK_TYPE_LABELS[b.type]}
                color={b.color}
                onClick={() => addBlock(b.type)}
              />
            ))}
          </div>
        </div>
      )}

      {blocks.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {blocks.map((block, index) => (
                <SortableBlock
                  key={block.id}
                  block={block}
                  onChange={(content) => updateBlock(index, content)}
                  onUpload={onUpload}
                  onDelete={() => deleteBlock(index)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
