import { SealLoader } from "@/components/app/seal-loader";

// Auth pages have no content shape to skeleton — show the branded seal loader
// inside the persistent split-panel layout.
export default function AuthLoading() {
  return <SealLoader label="Preparing your archive" className="min-h-[50vh]" />;
}
