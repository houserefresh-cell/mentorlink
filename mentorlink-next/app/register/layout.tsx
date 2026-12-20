import "./registration-design.css";
import PublicHeader from "../_components/PublicHeader";

export default function RegisterLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <><PublicHeader /><div data-ml-registration="">{children}</div></>;
}
