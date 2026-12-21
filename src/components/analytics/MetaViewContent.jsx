import { useEffect, useRef } from "react";
import { trackMetaEvent } from "@/lib/metaEvents";

/**
 * Fires Meta's ViewContent once when the page's main content first renders.
 * The ref guard keeps a re-render from firing it a second time.
 */
export default function MetaViewContent({ contentName, contentCategory }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackMetaEvent("ViewContent", {
      content_name: contentName,
      content_category: contentCategory,
    });
  }, [contentName, contentCategory]);

  return null;
}