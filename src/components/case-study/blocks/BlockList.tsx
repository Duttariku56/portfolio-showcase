import { motion, useReducedMotion } from "framer-motion";
import { TEMPLATE_BLOCK_TYPES, type Block } from "@/components/case-study/blocks/blockTypes";
import { BlockRenderer } from "@/components/case-study/blocks/BlockRenderer";
import { DURATION, EASE_OUT_QUIET } from "@/lib/motion";

/** Read-only rendering of a project's blocks — used on the public case study
 *  page. Renders with the exact same markup as the editor canvas (BlockRenderer
 *  with editable=false), so there is no separate "preview" representation.
 *  Each block fades up into view as the visitor scrolls to it. */
export function BlockList({ blocks }: { blocks: Block[] }) {
  const shouldReduceMotion = useReducedMotion();
  if (blocks.length === 0) return null;
  // Template blocks are numbered (01), (02)... in the order they appear.
  let templateCount = 0;
  const numbers = blocks.map((b) =>
    TEMPLATE_BLOCK_TYPES.includes(b.type) ? ++templateCount : undefined,
  );
  return (
    <div className="space-y-8">
      {blocks.map((block, i) => (
        <motion.div
          key={block.id}
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: shouldReduceMotion ? DURATION.xs : DURATION.lg,
            ease: EASE_OUT_QUIET,
          }}
        >
          <BlockRenderer block={block} sectionNumber={numbers[i]} />
        </motion.div>
      ))}
    </div>
  );
}
