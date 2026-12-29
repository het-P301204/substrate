/** React Bits draws its icons with Hugeicons. This app has Lucide already, so the few names it needs are answered with those. See the aliases in vite.config.ts and tsconfig.json. */
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, FileText, type LucideIcon } from 'lucide-react'

export type IconSvgElement = LucideIcon
export const HugeiconsIcon = ({ icon: Icon, size = 16, strokeWidth = 1.75, className }: { icon: IconSvgElement; size?: number; strokeWidth?: number; className?: string }) => <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden />

export const ArrowDown01Icon = ChevronDown, ArrowLeft01Icon = ArrowLeft, ArrowRight01Icon = ArrowRight, ArrowUpRight01Icon = ArrowUpRight, Tick02Icon = Check
// Only the example rows of AnimatedList use these. The app always passes its own rows.
export const CodeIcon = FileText, FigmaIcon = FileText, File01Icon = FileText, FileZipIcon = FileText, Folder01Icon = FileText, Image01Icon = FileText, MusicNote01Icon = FileText, Note01Icon = FileText, Pdf01Icon = FileText, Presentation01Icon = FileText, Table01Icon = FileText, Video01Icon = FileText
