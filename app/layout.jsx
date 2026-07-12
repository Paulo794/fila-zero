export const metadata = {
  title: "Fila Zero - Supermercado Pompeia",
  description: "Sistema de fila virtual com Next.js, SQLite e tempo real.",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#00477f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Fila Zero" />
        <link rel="apple-touch-icon" href="/assets/icon-192.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/styles.css" />
        <script src="/offline-sync.js"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/sw.js').then(function(registration) {
                  console.log('ServiceWorker registrado com sucesso no escopo: ', registration.scope);
                }).catch(function(error) {
                  console.log('Falha ao registrar o ServiceWorker: ', error);
                });
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var path = window.location.pathname;
                var script = document.createElement('script');
                if (path.startsWith('/admin')) script.src = '/admin.js';
                else if (path.startsWith('/attendant')) script.src = '/attendant.js';
                else if (path.startsWith('/login')) script.src = '/login.js';
                else script.src = '/app.js';
                document.head.appendChild(script);
              })();
            `
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

