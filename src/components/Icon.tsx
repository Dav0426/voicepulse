import {
  MessagesSquare, Smile, AlertTriangle, ListChecks, Star, ClipboardList, Mail, MessageCircle,
  ReceiptText, Clock, Wrench, Smartphone, MessageSquareWarning,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  MessagesSquare, Smile, AlertTriangle, ListChecks, Star, ClipboardList, Mail, MessageCircle,
  ReceiptText, Clock, Wrench, Smartphone, MessageSquareWarning,
};
export function Icon({ name, className }: { name: string; className?: string }) {
  const C = MAP[name] || MessageCircle;
  return <C className={className} />;
}
