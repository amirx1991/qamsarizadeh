import { AssistancePortal } from "@/components/AssistancePortal";
import { KNOWLEDGE_ARTICLES } from "@/lib/kb";

export default function HomePage() {
  return <AssistancePortal articles={KNOWLEDGE_ARTICLES} />;
}
