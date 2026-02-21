import "./globals.css";
import { Providers } from "./providers";

export const metadata = {
  title: "Muhasebecin Cloud Accounting",
  description: "Kurumsal seviye bulut muhasebe ve finans yönetimi"
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

