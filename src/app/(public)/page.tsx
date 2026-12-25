import Portfolio from "@/components/portfolio/Portfolio";
import { initial } from "@/features/preview/data";
const { title, description } = initial.settings[0];
export const metadata = { title, description, robots: { index: false } };
export default function Page() {
  return <Portfolio />;
}
