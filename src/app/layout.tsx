import "./global.scss";
import SportsBackdrop from "./components/SportsBackdrop";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <SportsBackdrop />
        {children}
        <footer className="site-footer">
          <p>
            Réalisé par{" "}
            <a
              href="https://sylvainpillet.com/developpeur-web-toulouse"
              target="_blank"
              rel="noopener"
            >
              Sylvain Pillet – Développeur web à Toulouse
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
