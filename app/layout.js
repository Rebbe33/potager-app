import './globals.css';

export const metadata = {
  title: 'Potager',
  description: 'Entretien du potager au jour le jour',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2f6f3e',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
