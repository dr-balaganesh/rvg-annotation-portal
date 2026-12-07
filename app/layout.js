import "./styles.css";
export const metadata = {
  title: "RVG Annotation Portal",
  description: "Secure paired PRE-OP / POST-OP RVG research annotation"
};
export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}