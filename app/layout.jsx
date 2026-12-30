import "@fontsource-variable/archivo/standard.css";
import "@fontsource-variable/inter-tight";
import "@fontsource/noto-sans-kr/700.css";
import "./[[...path]]/style.css";
import site from "../site.json";

export default function Layout({ children }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      style={Object.fromEntries(
        Object.entries(site.colors).map(([k, v]) => ["--" + k, v]),
      )}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              const root = document.documentElement;
              try {
                root.dataset.theme = localStorage.getItem("theme") || "dark";
                if (sessionStorage.getItem("introSeen")) root.dataset.internal = "";
              } catch {}
              if (document.referrer.startsWith(location.origin + "/") &&
                  performance.getEntriesByType("navigation")[0]?.type !== "reload")
                root.dataset.internal = "";
            `,
          }}
        />
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
