import { BarChart3, BookOpen, ClipboardPaste, Copy, Eye, EyeOff, GraduationCap, Keyboard, LogOut, Menu, Palette, Share2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { roomThemes, useLoungeStore, type RoomTheme } from "@/stores/lounge-store";
import { usePoemStore } from "@/stores/poem-store";
import { useRoomTheme } from "@/components/room-theme-picker";
import { toast } from "sonner";

interface RoomMenuProps {
  isOwner: boolean;
  viewAsGuest: boolean;
  className: string;
  onShare: () => void;
  onLibrary?: () => void;
  onStudy: () => void;
  onInsights: () => void;
  onToggleGuestView: () => void;
  onCopyAll: () => void;
  onPaste: () => void;
  onLeave: () => void;
}

const content = "z-[70] w-56 border-amber-300/25 bg-stone-950/95 text-amber-100";
const item = "gap-2 focus:bg-white/10 focus:text-amber-50";

// Everything that isn't writing lives here, so the room stays uncluttered
export const RoomMenu = ({ isOwner, viewAsGuest, className, onShare, onLibrary, onStudy, onInsights, onToggleGuestView, onCopyAll, onPaste, onLeave }: RoomMenuProps) => {
  const { setRoomTheme, typewriterSounds, setTypewriterSounds } = useLoungeStore();
  const saveRoomTheme = usePoemStore((s) => s.saveRoomTheme);
  const theme = useRoomTheme();
  const owner = isOwner && !viewAsGuest;
  // The owner's pick is saved to his shelf and follows him everywhere; a guest's stays on their device
  const pickTheme = (t: RoomTheme) => {
    if (owner) {
      saveRoomTheme(t);
      toast.success(`Saved. Your room will open in ${roomThemes.find((x) => x.id === t)?.label ?? t} on every device.`);
    } else if (!viewAsGuest) {
      setRoomTheme(t);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={className}>
          <Menu size={12} aria-hidden="true" /> Menu
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={content}>
        <DropdownMenuItem className={item} onSelect={onStudy}>
          <GraduationCap size={14} aria-hidden="true" /> The study
        </DropdownMenuItem>
        {owner && (
          <>
            {onLibrary && (
              <DropdownMenuItem className={item} onSelect={onLibrary}>
                <BookOpen size={14} aria-hidden="true" /> The library
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className={item} onSelect={onShare}>
              <Share2 size={14} aria-hidden="true" /> Share with a friend
            </DropdownMenuItem>
            <DropdownMenuItem className={item} onSelect={onInsights}>
              <BarChart3 size={14} aria-hidden="true" /> Insights
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-amber-100/10" />
          </>
        )}
        {isOwner && (
          <DropdownMenuItem className={item} onSelect={onToggleGuestView}>
            {viewAsGuest ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
            {viewAsGuest ? "Back to admin view" : "View as guest"}
          </DropdownMenuItem>
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={item}>
            <Palette size={14} aria-hidden="true" /> Theme
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className={content}>
            {viewAsGuest && <p className="px-2 py-1 text-[11px] text-amber-100/50">Guests start in Gatsby green and can pick their own.</p>}
            <DropdownMenuRadioGroup value={theme} onValueChange={(v) => pickTheme(v as RoomTheme)}>
              {roomThemes.map((t) => (
                <DropdownMenuRadioItem key={t.id} value={t.id} className={item}>
                  {t.label}
                  {t.id === "emerald" && <span className="ml-auto text-[10px] text-amber-100/40">guests' default</span>}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {owner && (
          <>
            <DropdownMenuCheckboxItem className={item} checked={typewriterSounds} onCheckedChange={(v) => setTypewriterSounds(v === true)}>
              <Keyboard size={14} aria-hidden="true" /> Typewriter sounds
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator className="bg-amber-100/10" />
            <DropdownMenuItem className={item} onSelect={onCopyAll}>
              <Copy size={14} aria-hidden="true" /> Copy all my poems
            </DropdownMenuItem>
            <DropdownMenuItem className={item} onSelect={onPaste}>
              <ClipboardPaste size={14} aria-hidden="true" /> Paste poems
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator className="bg-amber-100/10" />
        <DropdownMenuItem className={item} onSelect={onLeave}>
          <LogOut size={14} aria-hidden="true" /> Leave
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
