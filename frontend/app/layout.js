import './globals.css';

export const metadata = {
  title: 'ChatSaaS — AI Chatbot Platform',
  description: 'Create, train, and embed AI chatbots for your business in minutes.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
