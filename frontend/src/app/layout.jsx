
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ReduxProvider from "@/redux/Provider";
import AuthInitializer from "@/components/auth/AuthInitializer";

export const metadata = {
  title: "Shohayok | Together, We Make Change",
  description:
    "Discover community events, charity work and donation opportunities with Shohayok.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>
          <AuthInitializer />
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </ReduxProvider>
      </body>
    </html>
  );
}
