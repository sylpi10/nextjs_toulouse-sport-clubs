import "./global.scss";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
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
