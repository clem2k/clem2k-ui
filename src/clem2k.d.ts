import type * as React from 'react';
type Node = React.ReactNode;
/** ReactNode minus `{}` so a function child can be typed contextually */
type Renderable = React.ReactElement | string | number | null | undefined | ReadonlyArray<React.ReactNode>;
export type IconName = 'menu'|'terminal'|'code'|'file'|'folder'|'search'|'home'|'settings'|'user'|'bot'|'server'|'network'|'chip'|'lock'|'power'|'download'|'play'|'branch'|'trash'|'check'|'close'|'info'|'warning'|'error'|'rain'|'tie';
export type Tone = 'ok'|'warn'|'info'|'err';
export interface IconProps { name: IconName; /** snapped to 12, 24, 36, 48 */ size?: number; label?: string; color?: string; className?: string }
export interface GlassProps extends React.HTMLAttributes<HTMLElement> { as?: string; shape?: 'xl'|'lg'|'pill' }
/** Built on react-aria Button: usable as a trigger for Menu, Dialog and Tooltip. onClick is mapped to onPress. */
export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> { variant?: 'primary'|'secondary'|'ghost'|'danger'|'glass'; size?: 'sm'|'lg'; icon?: IconName; onClick?(e: unknown): void; onPress?(e: unknown): void }
export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> { icon: IconName; label: string; variant?: 'ghost'|'secondary'|'primary'|'glass'; size?: 'sm'; count?: number; onClick?(e: unknown): void; onPress?(e: unknown): void }
export type Option = string | { value: string; label: Node };
export interface SegmentedControlProps { options: Option[]; value?: string; defaultValue?: string; onChange?(v: string): void; label?: string }
export interface SwitchProps { label?: Node; checked?: boolean; defaultChecked?: boolean; onChange?(v: boolean): void; disabled?: boolean }
/** Native constraints (required, type, pattern, min/max…) are checked on blur and submit, with French messages. */
export type ValidityKey = 'valueMissing'|'typeMismatch'|'tooShort'|'tooLong'|'rangeUnderflow'|'rangeOverflow'|'stepMismatch'|'patternMismatch'|'badInput';
export interface FieldProps { label?: Node; help?: Node; /** forced error message (wins over native validation) */ error?: string; messages?: Partial<Record<ValidityKey, string>> }
export interface TextFieldProps extends FieldProps, React.InputHTMLAttributes<HTMLInputElement> { prompt?: boolean }
export interface TextAreaProps extends FieldProps, React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export interface SelectProps extends FieldProps, React.SelectHTMLAttributes<HTMLSelectElement> { options: Option[] }
export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: Node }
export interface RadioGroupProps { label?: Node; options: Option[]; value?: string; defaultValue?: string; onChange?(v: string): void }
export interface SliderProps { label?: Node; min?: number; max?: number; step?: number; value?: number; defaultValue?: number; onChange?(v: number): void; format?(v: number): Node }
export interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { onGlass?: boolean; label?: string }
/** Below 720px the links collapse into a menu button. */
export interface NavBarProps { label?: string; brand?: Node; logo?: string; homeHref?: string; links?: { label: Node; href: string; current?: boolean }[]; actions?: Node }
/** Arrow keys / Home / End move between tabs. */
export interface TabsProps { label?: string; tabs: { id: string; label: Node; content?: Node }[]; value?: string; defaultValue?: string; onChange?(id: string): void }
export interface BreadcrumbsProps { items: { label: Node; href?: string }[] }
export interface PaginationProps { pages: number; page?: number; defaultPage?: number; onChange?(p: number): void }
export interface FooterProps { brand?: Node; tagline?: Node; legal?: Node; columns?: { title: string; links: { label: string; href?: string }[] }[] }
export interface WindowProps { title: string; sidebar?: Node; toolbar?: Node; statusbar?: Node; titlebarStart?: Node; titlebarEnd?: Node; children?: Node; style?: React.CSSProperties; onMinimize?(): void; onMaximize?(): void; onClose?(): void }
export interface ToolbarProps { label?: string; children?: Node }
export interface SidebarItem { label: string; icon?: IconName; href?: string; current?: boolean; count?: number; onClick?(): void }
export interface SidebarProps { label?: string; sections: { title?: string; items: SidebarItem[] }[]; floating?: boolean }
export interface StatusBarProps { left?: Node[]; right?: Node[]; online?: boolean }
export interface DockProps { label?: string; items: ({ label: string; icon: IconName; current?: boolean; onClick?(): void } | '-')[] }
export interface CommandItem { label: string; icon?: IconName; hint?: string; /** extra words matched by the (accent-insensitive) filter */ keywords?: string }
/** Combobox + listbox. Pass `open` to render it as a modal (focus trap, Esc → onClose, focus restored). */
export interface CommandPaletteProps { items: CommandItem[]; onSelect?(item: CommandItem): void; placeholder?: string; autoFocus?: boolean; open?: boolean; onClose?(): void }
/** Arrow keys, Home/End, type-ahead. With `trigger` (a clem2k Button/IconButton) it opens in a positioned popover and returns focus on close. */
export interface MenuProps { label?: string; trigger?: React.ReactElement; placement?: string; onAction?(id: string): void; items: ({ id?: string; label: string; icon?: IconName; shortcut?: string; danger?: boolean; disabled?: boolean; href?: string; onClick?(): void } | '-')[] }
export interface CardProps { /** heading level of the title (default 3) */ level?: 2|3|4; title?: Node; meta?: Node; children?: Node; actions?: Node; href?: string }
export interface BadgeProps { tone?: 'neutral'|Tone|'bot'; solid?: boolean; icon?: IconName; children?: Node }
export interface AvatarProps { src?: string; name?: string; size?: number; online?: boolean; bot?: boolean }
/** Long-form text: prose font, 68ch, mono headings/code. */
export interface ProseProps { as?: string; lead?: Node; lang?: string; className?: string; children?: Node }
export interface KbdProps { children?: Node }
export interface TableColumn<R = any> { key: string; label: Node; numeric?: boolean; render?(row: R): Node }
export interface TableProps<R = any> { columns: TableColumn<R>[]; rows: R[]; selected?: string|number; caption?: Node }
export interface CodeBlockProps { code: string; title?: string; lang?: string; lineNumbers?: boolean; copy?: boolean }
export interface TerminalProps { label?: string; lines: (string | { prompt?: string; tone?: Tone|'mut'; text: Node })[]; prompt?: string; cursor?: boolean }
export interface HeroProps { title: Node; eyebrow?: Node; text?: Node; actions?: Node; aside?: Node }
export interface EmptyStateProps { title: Node; text?: Node; icon?: IconName; action?: Node }
export interface AlertProps { tone?: Tone; title?: Node; children?: Node }
export interface ToastProps { tone?: Tone; children?: Node; action?: Node; onClose?(): void }
export interface ToastOptions { tone?: Tone; action?: Node; /** ms, default 5000; errors default to Infinity */ duration?: number }
export interface ToastApi { show(message: Node, options?: ToastOptions): string; close(id: string): void }
export interface ToastProviderProps { children?: Node; label?: string; /** visible at once, default 3 */ max?: number }
export declare function useToast(): ToastApi;
export declare function toast(message: Node, options?: ToastOptions): string;
export interface ProgressProps { value?: number; label?: string }
export interface SpinnerProps { label?: Node }
export interface SkeletonProps { width?: number|string; height?: number|string; circle?: boolean }
/** Shows on hover (after `delay` ms) and on keyboard focus. Children: a clem2k Button/IconButton or another react-aria trigger. */
export interface TooltipProps { content: Node; children: React.ReactElement; open?: boolean; delay?: number; placement?: 'top'|'bottom'|'start'|'end'|'left'|'right' }
/** Modal: focus trapped, restored on close, Esc / outside click close it unless dismissable=false. Controlled (open/onClose) or with `trigger`. */
export interface DialogProps { sheet?: boolean; open?: boolean; onClose?(): void; trigger?: React.ReactElement; title?: string; label?: string; role?: 'dialog'|'alertdialog'; dismissable?: boolean; children?: Renderable | ((close: () => void) => Node); actions?: Renderable | ((close: () => void) => Node) }
type C<P> = (props: P) => React.ReactElement | null;

// Named exports of the ES module (import { Button } from "clem2k-ui")
export declare const Icon: C<IconProps> & { names: IconName[] };
export declare const Glass: C<GlassProps>;
export declare const Button: C<ButtonProps>;
export declare const IconButton: C<IconButtonProps>;
export declare const SegmentedControl: C<SegmentedControlProps>;
export declare const Switch: C<SwitchProps>;
export declare const TextField: C<TextFieldProps>;
export declare const TextArea: C<TextAreaProps>;
export declare const Select: C<SelectProps>;
export declare const Checkbox: C<CheckboxProps>;
export declare const RadioGroup: C<RadioGroupProps>;
export declare const Slider: C<SliderProps>;
export declare const SearchField: C<SearchFieldProps>;
export declare const NavBar: C<NavBarProps>;
export declare const Tabs: C<TabsProps>;
export declare const Breadcrumbs: C<BreadcrumbsProps>;
export declare const Pagination: C<PaginationProps>;
export declare const Footer: C<FooterProps>;
export declare const Window: C<WindowProps>;
export declare const Toolbar: C<ToolbarProps> & { Separator: C<{}> };
export declare const Sidebar: C<SidebarProps>;
export declare const StatusBar: C<StatusBarProps>;
export declare const Dock: C<DockProps>;
export declare const CommandPalette: C<CommandPaletteProps>;
export declare const Menu: C<MenuProps>;
export declare const Card: C<CardProps>;
export declare const Badge: C<BadgeProps>;
export declare const Avatar: C<AvatarProps>;
export declare const Prose: C<ProseProps>;
export declare const Kbd: C<KbdProps>;
export declare const Table: C<TableProps>;
export declare const CodeBlock: C<CodeBlockProps>;
export declare const Terminal: C<TerminalProps>;
export declare const Hero: C<HeroProps>;
export declare const EmptyState: C<EmptyStateProps>;
export declare const Alert: C<AlertProps>;
export declare const Toast: C<ToastProps>;
export declare const ToastProvider: C<ToastProviderProps>;
export declare const Progress: C<ProgressProps>;
export declare const Spinner: C<SpinnerProps>;
export declare const Skeleton: C<SkeletonProps>;
export declare const Tooltip: C<TooltipProps>;
export declare const Dialog: C<DialogProps>;
/** Phone: bottom tab bar, 3 to 5 destinations (docs/mobile.md). */
export interface TabBarItem { label: string; icon: IconName; href?: string; onClick?(e: unknown): void; current?: boolean; count?: number }
export interface TabBarProps { items: TabBarItem[]; label?: string; fixed?: boolean; className?: string }
export interface ChipProps { children?: Renderable; selected?: boolean; defaultSelected?: boolean; onChange?(selected: boolean): void; icon?: IconName; disabled?: boolean; className?: string }
export interface ListItem { id?: string | number; title: Renderable; text?: Renderable; icon?: IconName; meta?: Renderable; href?: string; onClick?(e: unknown): void; selected?: boolean; chevron?: boolean }
export interface ListProps { items: ListItem[]; label?: string; className?: string }
export interface FabProps { label: string; icon?: IconName; extended?: boolean; fixed?: boolean; disabled?: boolean; onClick?(e: unknown): void; onPress?(e: unknown): void; className?: string }
export declare const TabBar: C<TabBarProps>;
export declare const Chip: C<ChipProps>;
export declare const List: C<ListProps>;
export declare const Fab: C<FabProps>;
/** A Dialog rising from the bottom edge (same props). */
export declare const Sheet: C<DialogProps>;
declare global { interface Window { clem2k: {
  Icon: C<IconProps> & { names: IconName[] }; Glass: C<GlassProps>; Button: C<ButtonProps>; IconButton: C<IconButtonProps>;
  SegmentedControl: C<SegmentedControlProps>; Switch: C<SwitchProps>; TextField: C<TextFieldProps>; TextArea: C<TextAreaProps>;
  Select: C<SelectProps>; Checkbox: C<CheckboxProps>; RadioGroup: C<RadioGroupProps>; Slider: C<SliderProps>; SearchField: C<SearchFieldProps>;
  NavBar: C<NavBarProps>; Tabs: C<TabsProps>; Breadcrumbs: C<BreadcrumbsProps>; Pagination: C<PaginationProps>; Footer: C<FooterProps>;
  Window: C<WindowProps>; Toolbar: C<ToolbarProps> & { Separator: C<{}> }; Sidebar: C<SidebarProps>; StatusBar: C<StatusBarProps>;
  Dock: C<DockProps>; CommandPalette: C<CommandPaletteProps>; Menu: C<MenuProps>; Card: C<CardProps>; Badge: C<BadgeProps>;
  Avatar: C<AvatarProps>; Prose: C<ProseProps>; Kbd: C<KbdProps>; Table: C<TableProps>; CodeBlock: C<CodeBlockProps>; Terminal: C<TerminalProps>;
  Hero: C<HeroProps>; EmptyState: C<EmptyStateProps>; Alert: C<AlertProps>; Toast: C<ToastProps>; ToastProvider: C<ToastProviderProps>; useToast: typeof useToast; toast: typeof toast; Progress: C<ProgressProps>;
  Spinner: C<SpinnerProps>; Skeleton: C<SkeletonProps>; Tooltip: C<TooltipProps>; Dialog: C<DialogProps>;
  TabBar: C<TabBarProps>; Chip: C<ChipProps>; List: C<ListProps>; Fab: C<FabProps>; Sheet: C<DialogProps>;
} } }
