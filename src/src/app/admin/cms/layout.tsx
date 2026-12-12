// The root layout already renders nuvui's <Toaster />, so this layout only passes through.
export default function CmsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
