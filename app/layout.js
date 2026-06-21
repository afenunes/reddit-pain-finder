import "./globals.css";

export const metadata = {
  title: "Reddit Pain Finder",
  description: "Find posts mentioning specific keywords across subreddits.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
