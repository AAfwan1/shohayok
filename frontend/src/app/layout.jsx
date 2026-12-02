
import "./globals.css";
import ReduxProvider from "@/redux/Provider";
import AuthInitializer from "@/components/auth/AuthInitializer";
import ConditionalSiteLayout from "@/components/ConditionalSiteLayout";
import { Suspense } from "react";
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
          <Suspense fallback={null}>
          <ConditionalSiteLayout>
            {children}
          </ConditionalSiteLayout>
          </Suspense>
        </ReduxProvider>
      </body>
    </html>
  );
}
